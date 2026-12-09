import type { DiagnosticMetric } from '@/types/diagnostics';
import { sha256Hex } from '@/utils/hash';

export async function runCanvasFingerprint(): Promise<DiagnosticMetric[]> {
  if (typeof document === 'undefined') {
    return [
      {
        id: 'canvas-support',
        label: 'Canvas 2D API',
        value: 'Unavailable',
        classification: 'unavailable',
        availability: 'unavailable',
        explanation: 'Document object is not available.',
      },
    ];
  }

  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 80;

  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }

  if (!ctx) {
    return [
      {
        id: 'canvas-support',
        label: 'Canvas 2D API',
        value: 'Unsupported or Blocked',
        classification: 'unsupported',
        availability: 'unsupported',
        explanation: 'Could not acquire a 2D rendering context.',
      },
    ];
  }

  try {
    // Deterministic pattern: background, gradient, shapes, text
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.5, '#10b981');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    ctx.fillRect(10, 10, 260, 24);

    ctx.beginPath();
    ctx.arc(45, 55, 16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 29, 72, 0.75)';
    ctx.fill();

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('Fingerprint-Spoof-Tester 123', 75, 58);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const hash = await sha256Hex(new Uint8Array(imageData.data.buffer));
    let previewDataUrl: string | null = null;
    try {
      previewDataUrl = canvas.toDataURL('image/png');
    } catch {
      previewDataUrl = null;
    }

    return [
      {
        id: 'canvas-support',
        label: 'Canvas 2D API',
        value: 'Supported',
        classification: 'actual',
        availability: 'detected',
        explanation: '2D canvas rendering and ImageData extraction succeeded locally.',
      },
      {
        id: 'canvas-hash',
        label: 'Canvas Output SHA-256',
        value: hash ?? 'Web Crypto unavailable',
        classification: hash ? 'actual' : 'unavailable',
        availability: hash ? 'detected' : 'unavailable',
        explanation:
          'SHA-256 digest of deterministic 2D text, shape, and gradient pixels. Note: Privacy browsers may inject subtle noise, changing this hash per session.',
        rawDetails: {
          dimensions: `${canvas.width}×${canvas.height}`,
          pixelBytes: imageData.data.byteLength,
          previewAvailable: Boolean(previewDataUrl),
        },
      },
    ];
  } catch (err) {
    return [
      {
        id: 'canvas-error',
        label: 'Canvas 2D Fingerprinting',
        value: 'Blocked',
        classification: 'unavailable',
        availability: 'blocked',
        explanation:
          err instanceof Error
            ? `Canvas readback was blocked: ${err.message}`
            : 'Canvas ImageData extraction was blocked by browser privacy protections.',
      },
    ];
  }
}
