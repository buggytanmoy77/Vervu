export interface ExecutionResponse {
  stdout: string;
  stderr: string;
  compileError?: string;
  exitCode: number;
  durationMs: number;
  language: string;
  version?: string;
}

export const SUPPORTED_LANGUAGES_INFO: Record<
  string,
  { label: string; pistonLang: string; version: string; starterCode: string }
> = {
  cpp: {
    label: 'C++ 20 (GCC)',
    pistonLang: 'cpp',
    version: '10.2.0',
    starterCode: `#include <iostream>

int main() {
    std::cout << "Hello World from C++!" << std::endl;
    return 0;
}
`
  },
  python: {
    label: 'Python 3',
    pistonLang: 'python',
    version: '3.10.0',
    starterCode: `print("Hello World from Python!")
`
  },
  javascript: {
    label: 'JavaScript (Node.js)',
    pistonLang: 'javascript',
    version: '18.15.0',
    starterCode: `console.log("Hello World from JavaScript!");
`
  },
  typescript: {
    label: 'TypeScript',
    pistonLang: 'typescript',
    version: '5.0.3',
    starterCode: `const greeting: string = "Hello World from TypeScript!";
console.log(greeting);
`
  },
  java: {
    label: 'Java 15 (OpenJDK)',
    pistonLang: 'java',
    version: '15.0.2',
    starterCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World from Java!");
    }
}
`
  },
  go: {
    label: 'Go 1.16',
    pistonLang: 'go',
    version: '1.16.2',
    starterCode: `package main

import "fmt"

func main() {
    fmt.Println("Hello World from Go!")
}
`
  }
};

/**
 * Execute code using free cloud sandbox engines (Zero card details / Zero sign-up)
 */
export async function runCodeWithPiston(
  lang: string,
  sourceCode: string
): Promise<ExecutionResponse> {
  const startTime = Date.now();
  const langConfig = SUPPORTED_LANGUAGES_INFO[lang] || {
    label: lang,
    pistonLang: lang,
    version: '*',
    starterCode: ''
  };

  const payload = {
    language: lang,
    code: sourceCode,
    files: [{ content: sourceCode }]
  };

  let rawData: any = null;

  // 1. Try local server proxy endpoint first
  try {
    const proxyRes = await fetch('/api/execute-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      if (
        data &&
        (data.stdout !== undefined ||
          data.compileError !== undefined ||
          data.stderr !== undefined)
      ) {
        rawData = data;
      }
    }
  } catch {}

  // 2. Direct browser fallback for C++ via Wandbox (via CORS proxy)
  if (!rawData && lang === 'cpp') {
    try {
      const corsUrl =
        'https://corsproxy.io/?' +
        encodeURIComponent('https://wandbox.org/api/compile.json');
      const wbRes = await fetch(corsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          compiler: 'gcc-head',
          code: sourceCode
        })
      });
      if (wbRes.ok) {
        const wbData = await wbRes.json();
        rawData = {
          stdout: wbData.program_output || '',
          stderr: wbData.program_error || '',
          compileError: wbData.compiler_error || undefined,
          exitCode: parseInt(wbData.status, 10) || 0
        };
      }
    } catch {}
  }

  // 3. Direct browser fallback via Paiza.io (supports all languages: cpp, python, js, ts, java, go)
  if (!rawData) {
    try {
      const paizaMap: Record<string, string> = {
        cpp: 'cpp',
        python: 'python3',
        javascript: 'javascript',
        typescript: 'typescript',
        java: 'java',
        go: 'go'
      };
      const pLang = paizaMap[lang] || lang;
      const corsCreateUrl =
        'https://corsproxy.io/?' +
        encodeURIComponent('https://api.paiza.io/runners/create');

      const createRes = await fetch(corsCreateUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source_code: sourceCode,
          language: pLang,
          api_key: 'guest'
        })
      });

      if (createRes.ok) {
        const createData = await createRes.json();
        const sessionId = createData.id;

        if (sessionId) {
          // Poll for completion (up to 8 seconds)
          for (let i = 0; i < 16; i++) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const detailUrl =
              'https://corsproxy.io/?' +
              encodeURIComponent(
                `https://api.paiza.io/runners/get_details?id=${sessionId}&api_key=guest`
              );
            const dRes = await fetch(detailUrl);
            if (dRes.ok) {
              const d = await dRes.json();
              if (d.status === 'completed') {
                rawData = {
                  stdout: d.stdout || d.build_stdout || '',
                  stderr: d.stderr || '',
                  compileError:
                    d.build_stderr ||
                    (d.build_exit_code && d.build_exit_code !== 0
                      ? 'Compilation failed'
                      : undefined),
                  exitCode: d.exit_code ?? d.build_exit_code ?? 0
                };
                break;
              }
            }
          }
        }
      }
    } catch {}
  }

  const durationMs = Date.now() - startTime;

  if (!rawData) {
    return {
      stdout: '',
      stderr:
        'Execution failed: No response from free code execution engine. Please check internet connection.',
      exitCode: 1,
      durationMs,
      language: langConfig.label
    };
  }

  return {
    stdout: rawData.stdout || '',
    stderr: rawData.stderr || '',
    compileError: rawData.compileError,
    exitCode: rawData.exitCode ?? 0,
    durationMs,
    language: langConfig.label
  };
}

/**
 * Format raw execution response into realistic terminal output
 */
export function formatTerminalOutput(res: ExecutionResponse): string {
  const parts: string[] = [];

  if (res.compileError) {
    parts.push(`[Compilation Failed] (${res.language})`);
    parts.push('----------------------------------------');
    parts.push(res.compileError.trim());
    parts.push('----------------------------------------');
    parts.push(`Process exited with compiler error code ${res.exitCode} (${res.durationMs}ms)`);
    return parts.join('\n');
  }

  if (res.stdout) {
    parts.push(res.stdout.trimEnd());
  }

  if (res.stderr) {
    if (parts.length > 0) parts.push('');
    parts.push(`[Runtime Error]:\n${res.stderr.trimEnd()}`);
  }

  if (!res.stdout && !res.stderr) {
    parts.push('(Program executed successfully and produced no output)');
  }

  parts.push('');
  parts.push(`----------------------------------------`);
  parts.push(`[Done] Process exited with code ${res.exitCode} in ${res.durationMs}ms`);

  return parts.join('\n');
}
