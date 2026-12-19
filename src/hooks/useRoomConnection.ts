import { useState, useEffect, useRef, useCallback } from 'react';
import { RoomParticipant, SharedFile, MeetingChatMessage, RemoteCursor, RemoteCodeCursor } from '../types/meeting';
import { ParticipantRole } from '../types/session';
import { CanvasElement, Point } from '../types/canvas';
import { SUPPORTED_LANGUAGES_INFO } from '../services/codeExecution';

interface UseRoomConnectionProps {
  initialRoomId?: string;
  userName?: string;
  userRole?: ParticipantRole;
}

// Generate animated fallback video stream if hardware camera is busy or unavailable
function createSyntheticVideoStream(userName: string, role: string, color: string): MediaStream {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  let frame = 0;
  let intervalId: any = null;

  const draw = () => {
    if (!ctx) return;
    frame++;

    const grad = ctx.createLinearGradient(0, 0, 640, 360);
    grad.addColorStop(0, '#0b0f19');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 360);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 640; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 360);
      ctx.stroke();
    }
    for (let y = 0; y < 360; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(640, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(320, 140, 52, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((userName.charAt(0) || 'U').toUpperCase(), 320, 140);
    ctx.restore();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(userName, 320, 222);

    ctx.fillStyle = color;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(role.toUpperCase(), 320, 246);

    const numBars = 5;
    for (let i = 0; i < numBars; i++) {
      const h = Math.abs(Math.sin(frame * 0.12 + i * 0.8)) * 16 + 4;
      ctx.fillStyle = color;
      ctx.fillRect(302 + i * 8, 280 - h / 2, 4, h);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('LIVE STREAM', 320, 310);
  };

  draw();

  // Steady 15 FPS timer: remains active even when tab is backgrounded
  intervalId = setInterval(draw, 1000 / 15);

  const stream = canvas.captureStream(15);
  stream.getVideoTracks().forEach((track) => {
    const origStop = track.stop.bind(track);
    track.stop = () => {
      clearInterval(intervalId);
      origStop();
    };
  });

  return stream;
}

function createSilentAudioTrack(): MediaStreamTrack | null {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    const audioCtx = new AudioContextClass();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    gain.gain.value = 0.00001;
    const dest = audioCtx.createMediaStreamDestination();
    osc.connect(gain);
    gain.connect(dest);
    osc.start();
    const track = dest.stream.getAudioTracks()[0];
    if (track) {
      const origStop = track.stop.bind(track);
      track.stop = () => {
        try {
          osc.stop();
          audioCtx.close().catch(() => {});
        } catch {}
        origStop();
      };
      return track;
    }
    return null;
  } catch {
    return null;
  }
}

export function useRoomConnection({
  initialRoomId,
  userName = 'Interviewer',
  userRole = 'interviewer'
}: UseRoomConnectionProps) {
  // Normalize Room ID
  const [roomId, setRoomId] = useState<string>(() => {
    if (initialRoomId) return initialRoomId.trim().toLowerCase();
    const urlParams = new URLSearchParams(window.location.search);
    const fromUrl = urlParams.get('room');
    if (fromUrl) return fromUrl.trim().toLowerCase();
    return `interview-${Math.random().toString(36).substring(2, 8)}`;
  });

  // User State & Color: Interviewer is emerald (#10b981), Candidate is indigo (#6366f1)
  const [userId] = useState<string>(() => `usr-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`);
  const [name, setName] = useState<string>(userName);
  const [role, setRole] = useState<ParticipantRole>(userRole);
  const userColor = role === 'interviewer' ? '#10b981' : '#6366f1';

  // Device & Call States (Both Camera and Microphone are OFF by default; hardware permissions are only requested on user click)
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isVideoOff, setIsVideoOff] = useState<boolean>(true);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [hasMediaPermissions, setHasMediaPermissions] = useState<boolean>(false);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);

  // Media Streams
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);

  // Participants
  const [remoteParticipants, setRemoteParticipants] = useState<RoomParticipant[]>([]);

  const normRoom = roomId.trim().toLowerCase();

  // Realtime Collaborative State (Restored from localStorage on accidental reload)
  const [canvasElements, setCanvasElements] = useState<CanvasElement[]>(() => {
    try {
      const saved = localStorage.getItem(`vervu_canvas_${normRoom}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [remoteCursors, setRemoteCursors] = useState<RemoteCursor[]>([]);
  const [code, setCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`vervu_code_${normRoom}`);
      if (saved !== null && saved !== '') return saved;
    } catch {}
    return SUPPORTED_LANGUAGES_INFO['python']?.starterCode || 'print("Hello World from Python!")\n';
  });
  const [codeLanguage, setCodeLanguage] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`vervu_lang_${normRoom}`);
      if (saved) return saved;
    } catch {}
    return 'python';
  });
  const [remoteCodeCursor, setRemoteCodeCursor] = useState<RemoteCodeCursor | null>(null);

  // Persistence Refs & Handlers
  const canvasElementsRef = useRef(canvasElements);
  useEffect(() => {
    canvasElementsRef.current = canvasElements;
    try {
      if (canvasElements.length > 0) {
        localStorage.setItem(`vervu_canvas_${normRoom}`, JSON.stringify(canvasElements));
      }
    } catch {}
  }, [canvasElements, normRoom]);

  const codeRef = useRef(code);
  useEffect(() => {
    codeRef.current = code;
    try {
      localStorage.setItem(`vervu_code_${normRoom}`, code);
    } catch {}
  }, [code, normRoom]);

  const codeLanguageRef = useRef(codeLanguage);
  useEffect(() => {
    codeLanguageRef.current = codeLanguage;
    try {
      localStorage.setItem(`vervu_lang_${normRoom}`, codeLanguage);
    } catch {}
  }, [codeLanguage, normRoom]);

  // Chat & Files
  const [chatMessages, setChatMessages] = useState<MeetingChatMessage[]>([
    {
      id: 'sys-welcome',
      senderId: 'system',
      senderName: 'Vervu System',
      senderRole: 'interviewer',
      text: 'Interview room ready. Share the candidate link to begin.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSystem: true
    }
  ]);
  const [sharedFiles, setSharedFiles] = useState<SharedFile[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [executionOutput, setExecutionOutput] = useState<string | null>(null);

  // Refs for WebSockets, WebRTC, BroadcastChannel
  const wsRef = useRef<WebSocket | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const pendingCandidatesRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);

  const isCallActiveRef = useRef(isCallActive);
  useEffect(() => {
    isCallActiveRef.current = isCallActive;
  }, [isCallActive]);

  const nameRef = useRef(name);
  useEffect(() => {
    nameRef.current = name;
  }, [name]);

  const roleRef = useRef(role);
  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  const userColorRef = useRef(userColor);
  useEffect(() => {
    userColorRef.current = userColor;
  }, [userColor]);

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  const isScreenSharingRef = useRef(isScreenSharing);
  useEffect(() => {
    isScreenSharingRef.current = isScreenSharing;
  }, [isScreenSharing]);

  const screenStreamRef = useRef(screenStream);
  useEffect(() => {
    screenStreamRef.current = screenStream;
  }, [screenStream]);

  const remoteParticipantsRef = useRef(remoteParticipants);
  useEffect(() => {
    remoteParticipantsRef.current = remoteParticipants;
  }, [remoteParticipants]);

  const remoteStreamsRef = useRef(remoteStreams);
  useEffect(() => {
    remoteStreamsRef.current = remoteStreams;
  }, [remoteStreams]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Sync URL when roomId changes
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('room') !== roomId) {
      url.searchParams.set('room', roomId);
      window.history.replaceState({}, '', url.toString());
    }
  }, [roomId]);

  // Generate silent fallback stream with camera/mic OFF (zero hardware permissions requested)
  const getOrCreateDefaultStream = useCallback((): MediaStream => {
    if (localStreamRef.current) {
      return localStreamRef.current;
    }
    const vTrack = createSyntheticVideoStream(name, role, userColor).getVideoTracks()[0];
    vTrack.enabled = !isVideoOff;
    const aTrack = createSilentAudioTrack();
    if (aTrack) aTrack.enabled = !isMuted;
    const tracks: MediaStreamTrack[] = [vTrack];
    if (aTrack) tracks.push(aTrack);
    const stream = new MediaStream(tracks);
    setLocalStream(stream);
    localStreamRef.current = stream;
    return stream;
  }, [name, role, userColor, isVideoOff, isMuted]);

  // Request Hardware Camera & Mic
  const requestMediaPermissions = useCallback(async (): Promise<MediaStream> => {
    const hasRealMic = localStreamRef.current?.getAudioTracks().some((t) => t.readyState === 'live' && !t.label.includes('Oscillator'));
    const hasRealCam = localStreamRef.current?.getVideoTracks().some((t) => t.readyState === 'live' && !t.label.includes('canvas'));
    if (hasRealMic && hasRealCam) {
      return localStreamRef.current!;
    }

    let stream: MediaStream | null = null;
    let realAudioTrack: MediaStreamTrack | null = localStreamRef.current?.getAudioTracks().find((t) => t.readyState === 'live' && !t.label.includes('Oscillator')) || null;
    let realVideoTrack: MediaStreamTrack | null = localStreamRef.current?.getVideoTracks().find((t) => t.readyState === 'live' && !t.label.includes('canvas')) || null;

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const hw = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          setHasMediaPermissions(true);
          realVideoTrack = hw.getVideoTracks()[0] || null;
          realAudioTrack = hw.getAudioTracks()[0] || null;
        } catch (hwError: unknown) {
          const err = hwError as Error;
          console.warn('[Media] Combined hardware access notice:', err.name, err.message);

          // Try microphone only if combined request failed
          if (!realAudioTrack) {
            try {
              const mic = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
              });
              setHasMediaPermissions(true);
              realAudioTrack = mic.getAudioTracks()[0] || null;
            } catch (micErr) {
              console.warn('[Media] Microphone access denied:', micErr);
              showToast('Microphone access was denied. Please allow it in browser settings.');
            }
          }

          // Try camera only if not yet acquired
          if (!realVideoTrack) {
            try {
              const cam = await navigator.mediaDevices.getUserMedia({ video: true });
              realVideoTrack = cam.getVideoTracks()[0] || null;
            } catch {}
          }
        }
      }
    } catch (e) {
      console.warn('[Media] General hardware error:', e);
    }

    const vTrack = realVideoTrack || createSyntheticVideoStream(name, role, userColor).getVideoTracks()[0];
    const aTrack = realAudioTrack || createSilentAudioTrack();

    // Configure tracks based on user's mute / video settings
    if (aTrack) aTrack.enabled = !isMuted;
    vTrack.enabled = !isVideoOff;

    const tracks: MediaStreamTrack[] = [vTrack];
    if (aTrack) tracks.push(aTrack);
    stream = new MediaStream(tracks);
    setLocalStream(stream);
    localStreamRef.current = stream;

    // Update any active peer connections with real hardware tracks
    peerConnectionsRef.current.forEach((pc) => {
      const aSender = pc.getSenders().find((s) => s.track?.kind === 'audio');
      if (aSender && realAudioTrack) {
        aSender.replaceTrack(realAudioTrack).catch(() => {});
      }
      const vSender = pc.getSenders().find((s) => s.track?.kind === 'video');
      if (vSender && realVideoTrack) {
        vSender.replaceTrack(realVideoTrack).catch(() => {});
      }
    });

    return stream;
  }, [name, role, userColor, isMuted, isVideoOff, showToast]);

  // Transport Helper: Send message over WebSocket (with fallback to BroadcastChannel)
  const sendRoomMessage = useCallback((msg: Record<string, unknown>) => {
    const fullMsg = { ...msg, fromId: userId };
    const raw = JSON.stringify(fullMsg);
    let sent = false;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(raw);
      sent = true;
    }

    // Never duplicate WebRTC SIGNAL messages over BroadcastChannel if WebSocket sent successfully!
    // Duplicating SIGNAL messages causes InvalidStateError when setting remote descriptions twice.
    if (broadcastChannelRef.current) {
      if (msg.type !== 'SIGNAL' || !sent) {
        try {
          broadcastChannelRef.current.postMessage(fullMsg);
        } catch {}
      }
    }

    return sent;
  }, [userId]);

  // WebRTC Setup
  const getOrCreatePeerConnection = useCallback((targetId: string, streamToShare: MediaStream) => {
    let pc = peerConnectionsRef.current.get(targetId);
    if (pc && pc.connectionState !== 'closed' && pc.connectionState !== 'failed') {
      return pc;
    }

    pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ]
    });

    peerConnectionsRef.current.set(targetId, pc);

    streamToShare.getTracks().forEach((track) => {
      pc!.addTrack(track, streamToShare);
    });

    pc.ontrack = (event) => {
      console.log('[WebRTC] Received remote stream track:', event.track.kind, event.track.id, 'from peer:', targetId);
      if (event.streams && event.streams[0]) {
        const stream = event.streams[0];
        setRemoteStream((prev) => (prev && prev.id === stream.id ? prev : stream));
        setRemoteStreams((prev) => ({ ...prev, [targetId]: stream }));
        setRemoteParticipants((prev) =>
          prev.map((p) => (p.id === targetId ? { ...p, stream } : p))
        );

        stream.onaddtrack = () => {
          console.log('[WebRTC] Dynamically added track to remote stream:', event.track.kind, 'for peer:', targetId);
          setRemoteStream((prev) => (prev && prev.id === stream.id ? prev : stream));
          setRemoteStreams((prev) => ({ ...prev, [targetId]: stream }));
          setRemoteParticipants((prev) =>
            prev.map((p) => (p.id === targetId ? { ...p, stream } : p))
          );
        };
      } else if (event.track) {
        setRemoteStream((prev) => {
          if (prev) {
            const hasTrack = prev.getTracks().some((t) => t.id === event.track.id);
            if (!hasTrack) {
              prev.addTrack(event.track);
            }
            return prev;
          }
          return new MediaStream([event.track]);
        });
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        sendRoomMessage({
          type: 'SIGNAL',
          targetId,
          data: { type: 'ice', candidate: event.candidate }
        });
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log(`[WebRTC] Peer ${targetId} ICE state:`, pc?.iceConnectionState);
      if (pc?.iceConnectionState === 'failed') {
        if (typeof pc.restartIce === 'function') {
          console.log(`[WebRTC] Restarting ICE for peer ${targetId}...`);
          pc.restartIce();
        }
      }
    };

    pc.onconnectionstatechange = () => {
      console.log(`[WebRTC] Peer ${targetId} state:`, pc?.connectionState);
      if (pc?.connectionState === 'disconnected') {
        // Disconnected is transient in WebRTC (network jitter/tab backgrounding).
        // Wait 4s: if still disconnected, attempt ICE restart before tearing down
        setTimeout(() => {
          const currentPc = peerConnectionsRef.current.get(targetId);
          if (currentPc && currentPc.connectionState === 'disconnected') {
            if (typeof currentPc.restartIce === 'function') {
              console.log(`[WebRTC] Peer ${targetId} still disconnected, attempting ICE restart...`);
              currentPc.restartIce();
            }
          }
        }, 4000);
      } else if (pc?.connectionState === 'failed') {
        console.warn(`[WebRTC] Peer ${targetId} connection failed.`);
        peerConnectionsRef.current.delete(targetId);
      }
    };

    return pc;
  }, [sendRoomMessage]);

  // Initiate WebRTC Call
  const startWebRTCCall = useCallback(async (targetId: string, streamToShare: MediaStream) => {
    try {
      const pc = getOrCreatePeerConnection(targetId, streamToShare);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      sendRoomMessage({
        type: 'SIGNAL',
        targetId,
        data: { type: 'offer', offer }
      });
    } catch (err) {
      console.error('[WebRTC] Error creating offer:', err);
    }
  }, [getOrCreatePeerConnection, sendRoomMessage]);

  // Handle Incoming Signal
  const handleIncomingSignal = useCallback(async (fromId: string, signalData: { type: string; offer?: RTCSessionDescriptionInit; answer?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit }) => {
    const stream = localStreamRef.current || getOrCreateDefaultStream();

    if (signalData.type === 'offer' && signalData.offer) {
      try {
        const pc = getOrCreatePeerConnection(fromId, stream);
        await pc.setRemoteDescription(new RTCSessionDescription(signalData.offer));

        // Flush any queued ICE candidates that arrived before the remote offer was set
        const pending = pendingCandidatesRef.current.get(fromId) || [];
        for (const cand of pending) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(cand));
          } catch {}
        }
        pendingCandidatesRef.current.delete(fromId);

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        sendRoomMessage({
          type: 'SIGNAL',
          targetId: fromId,
          data: { type: 'answer', answer }
        });
      } catch (err) {
        console.error('[WebRTC] Error handling offer:', err);
      }
    } else if (signalData.type === 'answer' && signalData.answer) {
      try {
        const pc = peerConnectionsRef.current.get(fromId);
        if (pc) {
          if (pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(signalData.answer));

            // Flush any queued ICE candidates
            const pending = pendingCandidatesRef.current.get(fromId) || [];
            for (const cand of pending) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              } catch {}
            }
            pendingCandidatesRef.current.delete(fromId);
          }
        }
      } catch (err) {
        console.error('[WebRTC] Error handling answer:', err);
      }
    } else if (signalData.type === 'ice' && signalData.candidate) {
      try {
        const pc = peerConnectionsRef.current.get(fromId);
        if (pc) {
          if (!pc.remoteDescription) {
            if (!pendingCandidatesRef.current.has(fromId)) {
              pendingCandidatesRef.current.set(fromId, []);
            }
            pendingCandidatesRef.current.get(fromId)!.push(signalData.candidate);
          } else {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(signalData.candidate));
            } catch (e) {
              console.warn('[WebRTC] ICE candidate error:', e);
            }
          }
        }
      } catch (err) {
        console.error('[WebRTC] Error handling ice candidate:', err);
      }
    }
  }, [getOrCreatePeerConnection, getOrCreateDefaultStream, sendRoomMessage]);

  // Real-Time Canvas Broadcasting
  const broadcastCanvasElements = useCallback((elements: CanvasElement[]) => {
    setCanvasElements(elements);
    sendRoomMessage({
      type: 'BROADCAST',
      event: 'CANVAS_DRAW',
      payload: { elements }
    });
  }, [sendRoomMessage]);

  const broadcastCanvasCursor = useCallback((pos: Point) => {
    sendRoomMessage({
      type: 'BROADCAST',
      event: 'CANVAS_CURSOR',
      payload: {
        userId,
        userName: name,
        color: userColor,
        x: pos.x,
        y: pos.y,
        lastUpdated: Date.now()
      }
    });
  }, [sendRoomMessage, userId, name, userColor]);

  // Real-Time Code Editor Broadcasting
  const broadcastCodeChange = useCallback((newCode: string, lang?: string) => {
    setCode(newCode);
    if (lang) setCodeLanguage(lang);
    sendRoomMessage({
      type: 'BROADCAST',
      event: 'CODE_CHANGE',
      payload: { code: newCode, language: lang || codeLanguage }
    });
  }, [sendRoomMessage, codeLanguage]);

  const codeCursorThrottleRef = useRef<number>(0);
  const broadcastCodeCursor = useCallback((lineNumber: number, column: number) => {
    const now = Date.now();
    if (now - codeCursorThrottleRef.current > 25) {
      codeCursorThrottleRef.current = now;
      sendRoomMessage({
        type: 'BROADCAST',
        event: 'CODE_CURSOR',
        payload: {
          userId,
          userName: name,
          color: userColor,
          lineNumber,
          column
        }
      });
    }
  }, [sendRoomMessage, userId, name, userColor]);

  const broadcastExecutionOutput = useCallback((output: string) => {
    setExecutionOutput(output);
    sendRoomMessage({
      type: 'BROADCAST',
      event: 'CODE_OUTPUT',
      payload: { output, executedBy: name }
    });
  }, [sendRoomMessage, name]);

  // Media Controls: Request hardware only when user toggles on
  const toggleMute = useCallback(async () => {
    if (isMuted) {
      // User is enabling microphone (UNMUTE)
      let stream = localStreamRef.current;
      let realAudioTrack = stream?.getAudioTracks().find((t) => t.readyState === 'live' && !t.label.includes('Oscillator'));

      if (!realAudioTrack) {
        try {
          if (navigator.mediaDevices?.getUserMedia) {
            const micStream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
            });
            realAudioTrack = micStream.getAudioTracks()[0];

            if (stream) {
              stream.getAudioTracks().forEach((t) => {
                t.stop();
                stream!.removeTrack(t);
              });
              stream.addTrack(realAudioTrack);
              const newStream = new MediaStream(stream.getTracks());
              setLocalStream(newStream);
              localStreamRef.current = newStream;
              stream = newStream;
            } else {
              const vTrack = createSyntheticVideoStream(name, role, userColor).getVideoTracks()[0];
              stream = new MediaStream([vTrack, realAudioTrack]);
              setLocalStream(stream);
              localStreamRef.current = stream;
            }

            // Update active peer connections
            peerConnectionsRef.current.forEach((pc) => {
              const sender = pc.getSenders().find((s) => s.track?.kind === 'audio');
              if (sender) {
                sender.replaceTrack(realAudioTrack!).catch(() => {});
              } else {
                pc.addTrack(realAudioTrack!, stream!);
              }
            });
          }
        } catch {
          showToast('Microphone access was denied or unavailable');
          return;
        }
      }

      // Ensure track is enabled
      if (realAudioTrack) {
        realAudioTrack.enabled = true;
      }
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((track) => {
          track.enabled = true;
        });
      }
      setIsMuted(false);

      sendRoomMessage({
        type: 'BROADCAST',
        event: 'MEDIA_STATE',
        payload: { userId, isMuted: false, isVideoOff }
      });
    } else {
      // User is muting
      setIsMuted(true);
      if (localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
      sendRoomMessage({
        type: 'BROADCAST',
        event: 'MEDIA_STATE',
        payload: { userId, isMuted: true, isVideoOff }
      });
    }
  }, [isMuted, isVideoOff, userId, name, role, userColor, sendRoomMessage, showToast]);

  const toggleVideo = useCallback(async () => {
    if (isVideoOff) {
      // User is enabling camera
      let stream = localStreamRef.current;
      const hasRealCam =
        stream &&
        stream.getVideoTracks().some((t) => t.label && !t.label.includes('canvas'));
      if (!hasRealCam) {
        try {
          if (navigator.mediaDevices?.getUserMedia) {
            const camStream = await navigator.mediaDevices.getUserMedia({
              video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }
            });
            const realVideoTrack = camStream.getVideoTracks()[0];
            if (stream) {
              stream.getVideoTracks().forEach((t) => {
                t.stop();
                stream!.removeTrack(t);
              });
              stream.addTrack(realVideoTrack);
              const audioTracks = stream.getAudioTracks();
              const newStream = new MediaStream([realVideoTrack, ...audioTracks]);
              setLocalStream(newStream);
              localStreamRef.current = newStream;
              stream = newStream;
            } else {
              const aTrack = createSilentAudioTrack();
              const tracks: MediaStreamTrack[] = [realVideoTrack];
              if (aTrack) tracks.push(aTrack);
              stream = new MediaStream(tracks);
              setLocalStream(stream);
              localStreamRef.current = stream;
            }
            // Update active peer connections
            peerConnectionsRef.current.forEach((pc) => {
              const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
              if (sender) {
                sender.replaceTrack(realVideoTrack).catch(() => {});
              } else {
                pc.addTrack(realVideoTrack, stream!);
              }
            });
          }
        } catch {
          showToast('Camera access was denied or unavailable');
        }
      }
      setIsVideoOff(false);
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((track) => {
          track.enabled = true;
        });
      }
      sendRoomMessage({
        type: 'BROADCAST',
        event: 'MEDIA_STATE',
        payload: { userId, isMuted, isVideoOff: false }
      });
    } else {
      // User is turning camera off
      setIsVideoOff(true);
      if (localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((track) => {
          track.enabled = false;
        });
      }
      sendRoomMessage({
        type: 'BROADCAST',
        event: 'MEDIA_STATE',
        payload: { userId, isMuted, isVideoOff: true }
      });
    }
  }, [isVideoOff, isMuted, userId, sendRoomMessage, showToast]);

  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      if (screenStream) {
        screenStream.getTracks().forEach((t) => t.stop());
        setScreenStream(null);
      }
      setIsScreenSharing(false);

      // Revert WebRTC video sender back to local camera track
      const camTrack = localStreamRef.current?.getVideoTracks().find((t) => t.readyState === 'live');
      if (camTrack) {
        peerConnectionsRef.current.forEach((pc) => {
          const vSender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
          if (vSender) {
            vSender.replaceTrack(camTrack).catch(() => {});
          }
        });
      }

      sendRoomMessage({
        type: 'BROADCAST',
        event: 'SCREEN_STATE',
        payload: { userId, isScreenSharing: false }
      });
    } else {
      // Check if someone else is already presenting (Google Meet single presenter rule)
      const existingPresenter = remoteParticipants.find((p) => p.isScreenSharing);
      if (existingPresenter) {
        const confirmTakeover = window.confirm(
          `"${existingPresenter.name}" is already presenting. Do you want to present instead?`
        );
        if (!confirmTakeover) {
          return;
        }
      }

      try {
        if (navigator.mediaDevices?.getDisplayMedia) {
          const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
          setScreenStream(stream);
          setIsScreenSharing(true);

          const screenTrack = stream.getVideoTracks()[0];
          if (screenTrack) {
            // Swap to screen share track on all active WebRTC peer connections without renegotiation
            peerConnectionsRef.current.forEach((pc) => {
              const vSender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
              if (vSender) {
                vSender.replaceTrack(screenTrack).catch((err) => {
                  console.warn('[WebRTC] Error swapping to screen track:', err);
                });
              }
            });

            screenTrack.onended = () => {
              setScreenStream(null);
              setIsScreenSharing(false);

              const revertCam = localStreamRef.current?.getVideoTracks().find((t) => t.readyState === 'live');
              if (revertCam) {
                peerConnectionsRef.current.forEach((pc) => {
                  const vSender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
                  if (vSender) {
                    vSender.replaceTrack(revertCam).catch(() => {});
                  }
                });
              }

              sendRoomMessage({
                type: 'BROADCAST',
                event: 'SCREEN_STATE',
                payload: { userId, isScreenSharing: false }
              });
            };
          }

          sendRoomMessage({
            type: 'BROADCAST',
            event: 'SCREEN_STATE',
            payload: { userId, isScreenSharing: true }
          });
        }
      } catch (err) {
        console.warn('Screen share canceled:', err);
      }
    }
  }, [isScreenSharing, screenStream, userId, sendRoomMessage]);

  const sendChatMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    const newMsg: MeetingChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      senderId: userId,
      senderName: name,
      senderRole: role,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, newMsg]);
    sendRoomMessage({
      type: 'BROADCAST',
      event: 'CHAT_MESSAGE',
      payload: { message: newMsg }
    });
  }, [userId, name, role, sendRoomMessage]);

  const uploadSharedFile = useCallback((file: File) => {
    if (file.size > 8 * 1024 * 1024) {
      showToast(`File "${file.name}" exceeds 8MB size limit.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const newFile: SharedFile = {
        id: `file-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        uploadedBy: name,
        uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        dataUrl
      };

      setSharedFiles((prev) => [newFile, ...prev]);
      showToast(`Uploaded "${file.name}"`);

      // Defer sending heavy broadcast slightly to keep UI frame rate 60fps
      setTimeout(() => {
        sendRoomMessage({
          type: 'BROADCAST',
          event: 'FILE_UPLOADED',
          payload: { file: newFile }
        });
      }, 50);
    };
    reader.readAsDataURL(file);
  }, [name, showToast, sendRoomMessage]);

  const startWebRTCCallRef = useRef(startWebRTCCall);
  useEffect(() => {
    startWebRTCCallRef.current = startWebRTCCall;
  }, [startWebRTCCall]);

  const handleIncomingSignalRef = useRef(handleIncomingSignal);
  useEffect(() => {
    handleIncomingSignalRef.current = handleIncomingSignal;
  }, [handleIncomingSignal]);

  const showToastRef = useRef(showToast);
  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  const getOrCreateDefaultStreamRef = useRef(getOrCreateDefaultStream);
  useEffect(() => {
    getOrCreateDefaultStreamRef.current = getOrCreateDefaultStream;
  }, [getOrCreateDefaultStream]);

  const requestMediaPermissionsRef = useRef(requestMediaPermissions);
  useEffect(() => {
    requestMediaPermissionsRef.current = requestMediaPermissions;
  }, [requestMediaPermissions]);

  const sendRoomMessageRef = useRef(sendRoomMessage);
  useEffect(() => {
    sendRoomMessageRef.current = sendRoomMessage;
  }, [sendRoomMessage]);

  // Connect to WebSocket Server & BroadcastChannel
  useEffect(() => {
    if (!roomId) return;
    const normRoom = roomId.trim().toLowerCase();
    let isMounted = true;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

    // 1. Setup BroadcastChannel
    const bc = new BroadcastChannel(`vervu_chan_${normRoom}`);
    broadcastChannelRef.current = bc;

    const handleRoomIncoming = async (data: Record<string, unknown>) => {
      if (!data || !data.type) return;

      switch (data.type) {
        case 'ROOM_JOINED': {
          // Received list of peers already in the room
          const peers = (data.peers as Array<{ userId: string; userName: string; userRole: ParticipantRole; color: string }>) || [];
          setRemoteParticipants(
            peers.map((p) => ({
              id: p.userId,
              name: p.userName,
              role: p.userRole,
              isLocal: false,
              isMuted: true,
              isVideoOff: true,
              isScreenSharing: false,
              pingMs: 14,
              avatarColor: p.color
            }))
          );

          // Newcomer initiates WebRTC call to existing peers in the room
          if (peers.length > 0) {
            const stream = localStreamRef.current || getOrCreateDefaultStreamRef.current();
            peers.forEach((p) => {
              startWebRTCCallRef.current(p.userId, stream);
            });
          }

          // Request snapshot catch-up from peers already in the room
          if (peers.length > 0) {
            sendRoomMessageRef.current({
              type: 'BROADCAST',
              event: 'REQUEST_ROOM_SYNC',
              payload: { requesterId: userId }
            });
          }
          break;
        }

        case 'PEER_JOINED': {
          const peer = data.peer as { userId: string; userName: string; userRole: ParticipantRole; color: string };
          if (!peer || peer.userId === userId) return;

          setRemoteParticipants((prev) => {
            const exists = prev.some((p) => p.id === peer.userId);
            if (exists) return prev;
            return [
              ...prev,
              {
                id: peer.userId,
                name: peer.userName,
                role: peer.userRole,
                isLocal: false,
                isMuted: true,
                isVideoOff: true,
                isScreenSharing: false,
                pingMs: 16,
                avatarColor: peer.color
              }
            ];
          });

          showToastRef.current(`${peer.userName} (${peer.userRole}) joined the interview!`);

          // Sync our whiteboard & code snapshot with the joining peer
          if (canvasElementsRef.current.length > 0) {
            sendRoomMessageRef.current({
              type: 'BROADCAST',
              event: 'CANVAS_DRAW',
              payload: { elements: canvasElementsRef.current }
            });
          }
          if (codeRef.current) {
            sendRoomMessageRef.current({
              type: 'BROADCAST',
              event: 'CODE_CHANGE',
              payload: { code: codeRef.current, language: codeLanguageRef.current }
            });
          }

          // Sync our current microphone, video and screen sharing states
          sendRoomMessageRef.current({
            type: 'BROADCAST',
            event: 'MEDIA_STATE',
            payload: { userId, isMuted, isVideoOff }
          });
          if (isScreenSharingRef.current) {
            sendRoomMessageRef.current({
              type: 'BROADCAST',
              event: 'SCREEN_STATE',
              payload: { userId, isScreenSharing: true }
            });
          }

          // Note: The joining peer in ROOM_JOINED initiates the WebRTC offer.
          // This existing peer will answer to prevent race condition offer collisions.
          break;
        }

        case 'SIGNAL': {
          const fromId = data.fromId as string;
          const signalData = data.data as { type: string; offer?: RTCSessionDescriptionInit; answer?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit };
          if (fromId && signalData) {
            handleIncomingSignalRef.current(fromId, signalData);
          }
          break;
        }

        case 'PEER_LEFT': {
          const leftUserId = data.userId as string;
          setRemoteParticipants((prev) => prev.filter((p) => p.id !== leftUserId));
          setRemoteCursors((prev) => prev.filter((c) => c.userId !== leftUserId));
          setRemoteCodeCursor((prev) => (prev?.userId === leftUserId ? null : prev));
          setRemoteStream(null);
          showToastRef.current('Participant left the interview');
          break;
        }

        case 'BROADCAST': {
          const payload = (data.payload || {}) as Record<string, unknown>;
          const fromId = (data.fromId as string) || (payload.userId as string);
          const event = data.event as string;
          if (fromId === userId || payload.userId === userId) return;

          if (event === 'CANVAS_DRAW' && payload.elements) {
            const els = payload.elements as CanvasElement[];
            setCanvasElements(els);
            canvasElementsRef.current = els;
            try {
              localStorage.setItem(`vervu_canvas_${normRoom}`, JSON.stringify(els));
            } catch {}
          } else if (event === 'CANVAS_CURSOR') {
            const cursor = payload as unknown as RemoteCursor;
            if (!cursor || cursor.userId === userId) return;
            setRemoteCursors((prev) => {
              const others = prev.filter((c) => c.userId !== cursor.userId);
              return [...others, cursor];
            });
          } else if (event === 'CODE_CHANGE' && typeof payload.code === 'string') {
            setCode(payload.code);
            codeRef.current = payload.code;
            try {
              localStorage.setItem(`vervu_code_${normRoom}`, payload.code);
            } catch {}
            if (payload.language) {
              setCodeLanguage(payload.language as string);
              codeLanguageRef.current = payload.language as string;
              try {
                localStorage.setItem(`vervu_lang_${normRoom}`, payload.language as string);
              } catch {}
            }
          } else if (event === 'REQUEST_ROOM_SYNC') {
            // Respond with our current state to catch up the other user
            if (canvasElementsRef.current.length > 0) {
              sendRoomMessageRef.current({
                type: 'BROADCAST',
                event: 'CANVAS_DRAW',
                payload: { elements: canvasElementsRef.current }
              });
            }
            if (codeRef.current) {
              sendRoomMessageRef.current({
                type: 'BROADCAST',
                event: 'CODE_CHANGE',
                payload: { code: codeRef.current, language: codeLanguageRef.current }
              });
            }
            sendRoomMessageRef.current({
              type: 'BROADCAST',
              event: 'MEDIA_STATE',
              payload: { userId, isMuted, isVideoOff }
            });
            if (isScreenSharingRef.current) {
              sendRoomMessageRef.current({
                type: 'BROADCAST',
                event: 'SCREEN_STATE',
                payload: { userId, isScreenSharing: true }
              });
            }
          } else if (event === 'CODE_CURSOR') {
            const cursor = payload as unknown as RemoteCodeCursor;
            if (cursor && cursor.userId !== userId) {
              setRemoteCodeCursor(cursor);
            }
          } else if (event === 'CODE_OUTPUT' && typeof payload.output === 'string') {
            setExecutionOutput(payload.output as string);
            const execBy = (payload.executedBy as string) || 'Partner';
            showToastRef.current(`${execBy} ran the code`);
          } else if (event === 'CHAT_MESSAGE' && payload.message) {
            setChatMessages((prev) => [...prev, payload.message as MeetingChatMessage]);
          } else if (event === 'FILE_UPLOADED' && payload.file) {
            setSharedFiles((prev) => [payload.file as SharedFile, ...prev]);
            showToastRef.current(`Shared "${(payload.file as SharedFile).name}"`);
          } else if (event === 'MEDIA_STATE') {
            const m = payload as { userId: string; isMuted: boolean; isVideoOff: boolean };
            setRemoteParticipants((prev) =>
              prev.map((p) =>
                p.id === m.userId ? { ...p, isMuted: m.isMuted, isVideoOff: m.isVideoOff } : p
              )
            );
          } else if (event === 'SCREEN_STATE') {
            const s = payload as { userId: string; isScreenSharing: boolean };
            setRemoteParticipants((prev) =>
              prev.map((p) =>
                p.id === s.userId
                  ? { ...p, isScreenSharing: s.isScreenSharing }
                  : (s.isScreenSharing ? { ...p, isScreenSharing: false } : p)
              )
            );

            // Google Meet single-presenter takeover rule
            if (s.isScreenSharing && s.userId !== userId && isScreenSharingRef.current) {
              if (screenStreamRef.current) {
                screenStreamRef.current.getTracks().forEach((t) => t.stop());
                setScreenStream(null);
              }
              setIsScreenSharing(false);

              // Revert WebRTC sender
              const camTrack = localStreamRef.current?.getVideoTracks().find((t) => t.readyState === 'live');
              if (camTrack) {
                peerConnectionsRef.current.forEach((pc) => {
                  const vSender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');
                  if (vSender) vSender.replaceTrack(camTrack).catch(() => {});
                });
              }

              const otherUser = remoteParticipantsRef.current.find((p) => p.id === s.userId);
              showToastRef.current(`${otherUser?.name || 'A participant'} took over presenting.`);
            }
          }
          break;
        }

        default:
          break;
      }
    };

    // 2. Setup WebSocket Connection with Auto-Reconnect & Keepalive Heartbeat
    const connectWs = () => {
      if (!isMounted) return;
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log(`[WS Client] Connected to signaling server on /ws for room "${normRoom}"`);
          // Re-announce presence if call is active
          if (isCallActiveRef.current) {
            ws.send(
              JSON.stringify({
                type: 'JOIN_ROOM',
                roomId: normRoom,
                userId,
                userName: nameRef.current,
                userRole: roleRef.current,
                color: userColorRef.current
              })
            );
          }
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'SERVER_HEARTBEAT') {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'CLIENT_HEARTBEAT' }));
              }
              return;
            }
            handleRoomIncoming(msg);
          } catch (err) {
            console.error('[WS Client Message Error]', err);
          }
        };

        ws.onerror = (err) => {
          console.warn('[WS Client Error]', err);
        };

        ws.onclose = () => {
          if (isMounted) {
            console.log(`[WS Client] Signaling connection lost for room "${normRoom}". Reconnecting in 1.5s...`);
            reconnectTimer = setTimeout(connectWs, 1500);
          }
        };
      } catch (err) {
        if (isMounted) {
          reconnectTimer = setTimeout(connectWs, 2000);
        }
      }
    };

    connectWs();

    // Client heartbeat every 10s to keep ngrok & tunnels alive
    heartbeatTimer = setInterval(() => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: 'CLIENT_HEARTBEAT' }));
        } catch {}
      }
    }, 10000);

    bc.onmessage = (event) => {
      try {
        const msg = event.data;
        // If WebSocket is actively open, ignore SIGNAL messages from BroadcastChannel to avoid duplicate WebRTC offers/answers/candidates
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && msg?.type === 'SIGNAL') {
          return;
        }
        handleRoomIncoming(msg);
      } catch (err) {
        console.error('[BroadcastChannel Error]', err);
      }
    };

    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      bc.close();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
      peerConnectionsRef.current.forEach((pc) => pc.close());
      peerConnectionsRef.current.clear();
    };
  }, [roomId, userId]);

  // Clean remote cursors that haven't updated in 4s
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setRemoteCursors((prev) => prev.filter((c) => now - c.lastUpdated < 4000));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const enterMeetingCall = useCallback(async () => {
    setIsCallActive(true);
    isCallActiveRef.current = true;

    const stream = localStreamRef.current || getOrCreateDefaultStream();

    // Broadcast that call has started
    sendRoomMessage({
      type: 'JOIN_ROOM',
      roomId: roomId.trim().toLowerCase(),
      userId,
      userName: name,
      userRole: role,
      color: userColor
    });

    return stream;
  }, [sendRoomMessage, roomId, userId, name, role, userColor, getOrCreateDefaultStream]);

  const leaveMeetingCall = useCallback(() => {
    setIsCallActive(false);
    isCallActiveRef.current = false;

    // Stop screen sharing if active
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      setScreenStream(null);
      setIsScreenSharing(false);
    }

    // Stop local camera/mic tracks so recording indicators turn off
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      setLocalStream(null);
      localStreamRef.current = null;
    }

    // Reset participants and remote streams
    setRemoteParticipants([]);
    setRemoteStream(null);
    setRemoteStreams({});
    setRemoteCursors([]);
    setRemoteCodeCursor(null);

    // Close all WebRTC peer connections
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    pendingCandidatesRef.current.clear();

    sendRoomMessage({
      type: 'LEAVE_ROOM',
      roomId: roomId.trim().toLowerCase(),
      userId
    });
  }, [sendRoomMessage, roomId, userId]);

  const getShareableLink = useCallback(() => {
    return `${window.location.origin}/room/${roomId.trim().toLowerCase()}`;
  }, [roomId]);

  const copyRoomLink = useCallback(() => {
    const link = getShareableLink();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = link;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast('Interview link copied! Open in another browser or tab.');
  }, [getShareableLink, showToast]);

  return {
    roomId,
    setRoomId,
    userId,
    name,
    setName,
    role,
    setRole,
    userColor,
    isMuted,
    isVideoOff,
    isScreenSharing,
    hasMediaPermissions,
    isCallActive,
    localStream,
    remoteStream,
    remoteStreams,
    screenStream,
    remoteParticipants,
    canvasElements,
    broadcastCanvasElements,
    remoteCursors,
    broadcastCanvasCursor,
    code,
    broadcastCodeChange,
    codeLanguage,
    remoteCodeCursor,
    broadcastCodeCursor,
    executionOutput,
    broadcastExecutionOutput,
    chatMessages,
    sharedFiles,
    toastMessage,
    requestMediaPermissions,
    enterMeetingCall,
    leaveMeetingCall,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    sendChatMessage,
    uploadSharedFile,
    copyRoomLink,
    getShareableLink,
    showToast
  };
}
