import { detectGpuAndWebGL } from '@/detection/gpu';
import type { DiagnosticMetric } from '@/types/diagnostics';
import { sha256Hex } from '@/utils/hash';

export async function runWebGLFingerprint(): Promise<DiagnosticMetric[]> {
  const baseMetrics = detectGpuAndWebGL();

  if (typeof document === 'undefined') {
    return baseMetrics;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;

  let gl: WebGLRenderingContext | null = null;
  try {
    gl =
      (canvas.getContext('webgl2') as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return baseMetrics;
    }

    const vsSource = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
    const fsSource = 'precision mediump float; void main(){ gl_FragColor = vec4(0.2, 0.6, 0.9, 1.0); }';

    const vs = gl.createShader(gl.VERTEX_SHADER);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    if (!vs || !fs) return baseMetrics;

    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);

    const program = gl.createProgram();
    if (!program) return baseMetrics;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.8, -0.8, 0.8, -0.8, 0, 0.8]), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gl.clearColor(0.05, 0.1, 0.15, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

    const hash = await sha256Hex(pixels);

    return [
      ...baseMetrics,
      {
        id: 'webgl-render-hash',
        label: 'WebGL Render SHA-256',
        value: hash ?? 'Web Crypto unavailable',
        classification: hash ? 'actual' : 'unavailable',
        availability: hash ? 'detected' : 'unavailable',
        explanation:
          'SHA-256 hash of a deterministic WebGL shader triangle render. This reflects GPU/driver rasterization behavior and is not a unique hardware identifier.',
      },
    ];
  } catch (err) {
    return [
      ...baseMetrics,
      {
        id: 'webgl-render-hash',
        label: 'WebGL Render Test',
        value: 'Blocked or Failed',
        classification: 'unavailable',
        availability: 'blocked',
        explanation: err instanceof Error ? err.message : 'WebGL rendering test failed.',
      },
    ];
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore cleanup errors
    }
  }
}
