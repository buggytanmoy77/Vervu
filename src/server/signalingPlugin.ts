import { Plugin } from 'vite';
import { WebSocketServer, WebSocket } from 'ws';

interface ClientMeta {
  ws: WebSocket;
  userId: string;
  userName: string;
  userRole: string;
  color: string;
  roomId: string;
}

export function signalingPlugin(): Plugin {
  const attachServer = (httpServer: any, middlewares: any) => {
    if (!httpServer) return;

    const wss = new WebSocketServer({ noServer: true });
    const rooms = new Map<string, Map<string, ClientMeta>>();
    const disconnectGraceTimers = new Map<string, NodeJS.Timeout>();

    // Code Execution Proxy (Free Cloud Sandbox - Zero credit card / Zero signup)
    middlewares.use('/api/execute-code', (req: any, res: any) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          return res.end('Method Not Allowed');
        }

        let body = '';
        req.on('data', (chunk: any) => {
          body += chunk;
        });

        req.on('end', async () => {
          try {
            const parsed = JSON.parse(body || '{}');
            const language = parsed.language || 'cpp';
            const code = parsed.code || (parsed.files && parsed.files[0] ? parsed.files[0].content : '');

            // 1. Try Wandbox for C++ (Fast direct GCC compiler output)
            if (language === 'cpp') {
              try {
                const wbRes = await fetch('https://wandbox.org/api/compile.json', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    compiler: 'gcc-head',
                    code: code
                  })
                });
                if (wbRes.ok) {
                  const wData: any = await wbRes.json();
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(
                    JSON.stringify({
                      stdout: wData.program_output || '',
                      stderr: wData.program_error || '',
                      compileError: wData.compiler_error || undefined,
                      exitCode: parseInt(wData.status, 10) || 0
                    })
                  );
                }
              } catch {}
            }

            // 2. Try Paiza.io (Free public tier with api_key="guest" for all languages)
            const paizaMap: Record<string, string> = {
              cpp: 'cpp',
              python: 'python3',
              javascript: 'javascript',
              typescript: 'typescript',
              java: 'java',
              go: 'go'
            };
            const pLang = paizaMap[language] || language;

            const createRes = await fetch('https://api.paiza.io/runners/create', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                source_code: code,
                language: pLang,
                api_key: 'guest'
              })
            });

            if (createRes.ok) {
              const createData: any = await createRes.json();
              const sessionId = createData.id;

              if (sessionId) {
                // Poll for completion (up to 8 seconds)
                let details: any = null;
                for (let i = 0; i < 16; i++) {
                  await new Promise((resolve) => setTimeout(resolve, 500));
                  const dRes = await fetch(
                    `https://api.paiza.io/runners/get_details?id=${sessionId}&api_key=guest`
                  );
                  if (dRes.ok) {
                    const d: any = await dRes.json();
                    if (d.status === 'completed') {
                      details = d;
                      break;
                    }
                  }
                }

                if (details) {
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(
                    JSON.stringify({
                      stdout: details.stdout || details.build_stdout || '',
                      stderr: details.stderr || '',
                      compileError:
                        details.build_stderr ||
                        (details.build_exit_code && details.build_exit_code !== 0
                          ? 'Compilation failed'
                          : undefined),
                      exitCode: details.exit_code ?? details.build_exit_code ?? 0
                    })
                  );
                }
              }
            }

            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Execution engines did not respond' }));
          } catch (e: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: e?.message || 'Server error' }));
          }
        });
      });

      httpServer.on('upgrade', (request: any, socket: any, head: any) => {
        try {
          const host = request.headers.host || 'localhost';
          const url = new URL(request.url || '', `http://${host}`);
          if (url.pathname === '/ws' || url.pathname === '/ws/') {
            wss.handleUpgrade(request, socket, head, (ws) => {
              wss.emit('connection', ws, request);
            });
          }
        } catch (e) {
          console.error('[WS Server Upgrade Error]', e);
        }
      });

      // Keepalive heartbeat every 15 seconds to prevent tunnel & proxy timeouts
      const heartbeatInterval = setInterval(() => {
        wss.clients.forEach((client: any) => {
          if (client.readyState === WebSocket.OPEN) {
            try {
              client.ping();
              client.send(JSON.stringify({ type: 'SERVER_HEARTBEAT' }));
            } catch {}
          }
        });
      }, 15000);

      wss.on('close', () => {
        clearInterval(heartbeatInterval);
      });

      wss.on('connection', (ws) => {
        let currentRoomId = '';
        let currentUserId = '';

        const immediateCleanUp = () => {
          if (!currentRoomId || !currentUserId) return;
          const roomIdToClean = currentRoomId;
          const userIdToClean = currentUserId;
          const timerKey = `${roomIdToClean}_${userIdToClean}`;

          if (disconnectGraceTimers.has(timerKey)) {
            clearTimeout(disconnectGraceTimers.get(timerKey)!);
            disconnectGraceTimers.delete(timerKey);
          }

          const room = rooms.get(roomIdToClean);
          if (room) {
            const user = room.get(userIdToClean);
            room.delete(userIdToClean);
            console.log(`[WS Server] User "${user?.userName || userIdToClean}" left room "${roomIdToClean}". (Remaining: ${room.size})`);

            if (room.size === 0) {
              rooms.delete(roomIdToClean);
            } else {
              const leaveMsg = JSON.stringify({
                type: 'PEER_LEFT',
                userId: userIdToClean
              });
              room.forEach((client) => {
                if (client.ws.readyState === WebSocket.OPEN) {
                  client.ws.send(leaveMsg);
                }
              });
            }
          }
          currentRoomId = '';
          currentUserId = '';
        };

        const scheduleCleanUp = () => {
          if (!currentRoomId || !currentUserId) return;
          const roomIdToClean = currentRoomId;
          const userIdToClean = currentUserId;
          const timerKey = `${roomIdToClean}_${userIdToClean}`;

          if (disconnectGraceTimers.has(timerKey)) {
            clearTimeout(disconnectGraceTimers.get(timerKey)!);
          }

          console.log(`[WS Server] Connection dropped for user "${userIdToClean}". Starting 6s reconnection grace period...`);

          const timer = setTimeout(() => {
            disconnectGraceTimers.delete(timerKey);
            const room = rooms.get(roomIdToClean);
            if (room) {
              const user = room.get(userIdToClean);
              room.delete(userIdToClean);
              console.log(`[WS Server] Grace period expired. User "${user?.userName || userIdToClean}" left room "${roomIdToClean}". (Remaining: ${room.size})`);

              if (room.size === 0) {
                rooms.delete(roomIdToClean);
              } else {
                const leaveMsg = JSON.stringify({
                  type: 'PEER_LEFT',
                  userId: userIdToClean
                });
                room.forEach((client) => {
                  if (client.ws.readyState === WebSocket.OPEN) {
                    client.ws.send(leaveMsg);
                  }
                });
              }
            }
          }, 6000);

          disconnectGraceTimers.set(timerKey, timer);
        };

        ws.on('message', (raw) => {
          try {
            const msg = JSON.parse(raw.toString());
            if (!msg || !msg.type) return;

            switch (msg.type) {
              case 'CLIENT_HEARTBEAT':
              case 'PONG': {
                // Heartbeat response to keep tunnel active
                break;
              }

              case 'LEAVE_ROOM': {
                immediateCleanUp();
                break;
              }

              case 'JOIN_ROOM': {
                const { roomId, userId, userName, userRole, color } = msg;
                if (!roomId || !userId) return;

                const normRoom = roomId.trim().toLowerCase();
                currentRoomId = normRoom;
                currentUserId = userId;

                const timerKey = `${normRoom}_${userId}`;
                const wasReconnecting = disconnectGraceTimers.has(timerKey);
                if (wasReconnecting) {
                  clearTimeout(disconnectGraceTimers.get(timerKey)!);
                  disconnectGraceTimers.delete(timerKey);
                  console.log(`[WS Server] User "${userName || userId}" reconnected within grace period for room "${normRoom}".`);
                }

                if (!rooms.has(normRoom)) {
                  rooms.set(normRoom, new Map());
                }

                const room = rooms.get(normRoom)!;
                const wasAlreadyInRoom = room.has(userId);

                // Existing peers before adding/updating this one
                const existingPeers = Array.from(room.values())
                  .filter((c) => c.userId !== userId)
                  .map((c) => ({
                    userId: c.userId,
                    userName: c.userName,
                    userRole: c.userRole,
                    color: c.color
                  }));

                // Register / update client
                room.set(userId, {
                  ws,
                  userId,
                  userName,
                  userRole,
                  color,
                  roomId: normRoom
                });

                console.log(`[WS Server] "${userName}" (${userRole}) active in room "${normRoom}". (Room size: ${room.size})`);

                // Send existing peers to newcomer / reconnected client
                ws.send(JSON.stringify({
                  type: 'ROOM_JOINED',
                  roomId: normRoom,
                  peers: existingPeers
                }));

                // Only broadcast newcomer to existing peers if this is a fresh join
                if (!wasAlreadyInRoom) {
                  const joinNotification = JSON.stringify({
                    type: 'PEER_JOINED',
                    peer: {
                      userId,
                      userName,
                      userRole,
                      color
                    }
                  });

                  room.forEach((client, id) => {
                    if (id !== userId && client.ws.readyState === WebSocket.OPEN) {
                      client.ws.send(joinNotification);
                    }
                  });
                }
                break;
              }

              case 'SIGNAL': {
                // Direct WebRTC signaling relay to targetId
                const { targetId, data } = msg;
                if (!currentRoomId || !targetId) return;

                const room = rooms.get(currentRoomId);
                const target = room?.get(targetId);

                if (target && target.ws.readyState === WebSocket.OPEN) {
                  target.ws.send(JSON.stringify({
                    type: 'SIGNAL',
                    fromId: currentUserId,
                    data
                  }));
                }
                break;
              }

              case 'BROADCAST': {
                // Broadcast event to all other peers in the room
                const { event, payload } = msg;
                if (!currentRoomId) return;

                const room = rooms.get(currentRoomId);
                if (!room) return;

                const broadcastMsg = JSON.stringify({
                  type: 'BROADCAST',
                  fromId: currentUserId,
                  event,
                  payload
                });

                room.forEach((client, id) => {
                  if (id !== currentUserId && client.ws.readyState === WebSocket.OPEN) {
                    client.ws.send(broadcastMsg);
                  }
                });
                break;
              }

              default:
                break;
            }
          } catch (err) {
            console.error('[WS Server Message Error]', err);
          }
        });

        ws.on('close', scheduleCleanUp);
        ws.on('error', scheduleCleanUp);
      });

      console.log('[WS Server] Vervu Realtime Collaboration Server ready on /ws');
  };

  return {
    name: 'vervu-signaling-server',
    configureServer(server) {
      attachServer(server.httpServer, server.middlewares);
    },
    configurePreviewServer(server) {
      attachServer(server.httpServer, server.middlewares);
    }
  };
}
