import type { DiagnosticMetric } from '@/types/diagnostics';
import { sha256Hex } from '@/utils/hash';

export async function runAudioFingerprint(): Promise<DiagnosticMetric[]> {
  const win = typeof window !== 'undefined' ? (window as Window & {
    AudioContext?: typeof AudioContext;
    OfflineAudioContext?: typeof OfflineAudioContext;
    webkitAudioContext?: typeof AudioContext;
    webkitOfflineAudioContext?: typeof OfflineAudioContext;
  }) : null;

  const AudioCtx = win?.AudioContext ?? win?.webkitAudioContext;
  const OfflineCtx = win?.OfflineAudioContext ?? win?.webkitOfflineAudioContext;

  if (!AudioCtx && !OfflineCtx) {
    return [
      {
        id: 'audio-api',
        label: 'Web Audio API',
        value: 'Unsupported',
        classification: 'unsupported',
        availability: 'unsupported',
        explanation: 'Neither AudioContext nor OfflineAudioContext is available.',
      },
    ];
  }

  const metrics: DiagnosticMetric[] = [
    {
      id: 'audio-api',
      label: 'Web Audio API',
      value: `AudioContext: ${AudioCtx ? 'Yes' : 'No'} • OfflineAudioContext: ${OfflineCtx ? 'Yes' : 'No'}`,
      classification: 'actual',
      availability: 'detected',
      explanation: 'OfflineAudioContext renders audio in memory without playing any audible sound.',
    },
  ];

  if (!OfflineCtx) {
    return metrics;
  }

  try {
    const offline = new OfflineCtx(1, 4410, 44100);
    const oscillator = offline.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(1000, 0);

    const compressor = offline.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-50, 0);
    compressor.knee.setValueAtTime(40, 0);
    compressor.ratio.setValueAtTime(12, 0);

    oscillator.connect(compressor);
    compressor.connect(offline.destination);
    oscillator.start(0);

    const rendered = await offline.startRendering();
    const channelData = rendered.getChannelData(0);
    const bytes = new Uint8Array(channelData.buffer, channelData.byteOffset, channelData.byteLength);
    const hash = await sha256Hex(bytes);

    metrics.push(
      {
        id: 'audio-sample-rate',
        label: 'OfflineAudioContext Sample Rate',
        value: `${rendered.sampleRate} Hz (${offline.destination.maxChannelCount} max channels)`,
        classification: 'actual',
        availability: 'detected',
        explanation: 'Audio processing sample rate and channel capacity.',
      },
      {
        id: 'audio-hash',
        label: 'Audio Output SHA-256',
        value: hash ?? 'Web Crypto unavailable',
        classification: hash ? 'actual' : 'unavailable',
        availability: hash ? 'detected' : 'unavailable',
        explanation:
          'SHA-256 digest of silent OfflineAudioContext oscillator + compressor output.',
      }
    );
  } catch (err) {
    metrics.push({
      id: 'audio-hash',
      label: 'Audio Rendering Test',
      value: 'Blocked or Failed',
      classification: 'unavailable',
      availability: 'blocked',
      explanation: err instanceof Error ? err.message : 'OfflineAudioContext rendering failed.',
    });
  }

  return metrics;
}
