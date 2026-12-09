import { detectBrowserAndCapabilities } from '@/detection/capabilities';
import { detectCpuAndDevice } from '@/detection/cpuDevice';
import { detectGpuAndWebGL } from '@/detection/gpu';
import { detectWebGPU } from '@/detection/webgpu';
import type { DiagnosticMetric, SectionId, SectionRunState } from '@/types/diagnostics';
import type { PrivacyAnalysisReport, PrivacyFinding } from '@/types/privacy';

function isReducedUserAgent(ua: string): boolean {
  // Chromium UA reduction freezes minor/build/patch tokens to .0.0.0 and OS versions to generic tokens
  return /Chrome\/\d+\.0\.0\.0/.test(ua) || /Windows NT 10\.0; Win64; x64/.test(ua);
}

export function analyzePrivacyFromMetrics(
  sections?: Partial<Record<SectionId, SectionRunState>>
): PrivacyAnalysisReport {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  const ua = nav?.userAgent ?? '';

  const cpuMetrics = sections?.['cpu-hardware']?.metrics ?? [];
  const gpuMetrics = sections?.gpu?.metrics ?? sections?.webgl?.metrics ?? detectGpuAndWebGL();
  const canvasMetrics = sections?.canvas?.metrics ?? [];
  const browserMetrics = sections?.['browser-info']?.metrics ?? detectBrowserAndCapabilities();

  const findings: PrivacyFinding[] = [];

  // 1. Global Privacy Control (GPC)
  const gpc = nav && 'globalPrivacyControl' in nav
    ? (nav as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
    : undefined;
  findings.push({
    id: 'gpc-signal',
    title: 'Global Privacy Control (GPC)',
    classification: gpc === true ? 'directly-detected' : gpc === false ? 'not-detectable' : 'not-supported',
    signal: gpc === true ? 'Enabled (navigator.globalPrivacyControl = true)' : gpc === false ? 'Disabled (false)' : 'Property not exposed',
    explanation:
      gpc === true
        ? 'Your browser explicitly broadcasts the Global Privacy Control opt-out signal to websites.'
        : 'The browser either does not expose navigator.globalPrivacyControl or has it turned off.',
    limitation: 'GPC is a legal/policy opt-out signal; websites must choose to honor it.',
  });

  // 2. Do Not Track (DNT)
  const dnt = nav?.doNotTrack ?? null;
  findings.push({
    id: 'dnt-signal',
    title: 'Do Not Track (DNT)',
    classification: dnt === '1' ? 'directly-detected' : 'not-detectable',
    signal: dnt === '1' ? 'Enabled ("1")' : dnt ? `Value: "${dnt}"` : 'Unset / null',
    explanation:
      dnt === '1'
        ? 'The legacy Do Not Track header/property is enabled.'
        : 'Do Not Track is unset or ignored by modern browsers.',
    limitation: 'Most websites ignore DNT, and having a non-default DNT setting can slightly increase uniqueness.',
  });

  // 3. Reduced User-Agent
  const uaReduced = ua ? isReducedUserAgent(ua) : false;
  findings.push({
    id: 'reduced-ua',
    title: 'User-Agent Reduction / Freezing',
    classification: uaReduced ? 'possible' : 'not-detectable',
    signal: uaReduced ? 'Reduced / generic UA tokens observed' : 'Full or custom UA string',
    explanation:
      uaReduced
        ? 'The User-Agent string contains frozen version/OS tokens (common in Chromium UA reduction or spoofing).'
        : 'User-Agent tokens appear non-reduced or custom.',
    limitation: 'Cannot distinguish built-in browser UA reduction from an extension spoofing a reduced string.',
  });

  // 4. WebGL Renderer Masking
  const rendererMetric = gpuMetrics.find((m) => m.id === 'gpu-renderer');
  const rendererVal = String(rendererMetric?.value ?? '');
  const webglUnavailable = gpuMetrics.some((m) => m.id === 'webgl-availability' && m.availability === 'unavailable');
  const webglMasked = rendererMetric?.classification === 'estimate' || /masked|swiftshader|llvmpipe|generic/i.test(rendererVal);

  findings.push({
    id: 'webgl-masking',
    title: 'WebGL Renderer Masking / Restriction',
    classification: webglUnavailable
      ? 'inferred'
      : webglMasked
        ? 'possible'
        : 'not-detectable',
    signal: webglUnavailable
      ? 'WebGL context unavailable'
      : rendererVal || 'Unmasked renderer exposed',
    explanation: webglUnavailable
      ? 'WebGL context creation failed or was blocked, preventing GPU renderer extraction.'
      : webglMasked
        ? 'WebGL renderer appears generic, software-emulated, or masked by privacy protections.'
        : 'WebGL exposes detailed graphics renderer information.',
    limitation: 'A single unavailable WebGL API does not prove tracking protection is active; hardware or driver blocklists can also disable WebGL.',
  });

  // 5. Canvas Access Restriction
  const canvasBlocked = canvasMetrics.some((m) => m.availability === 'blocked');
  const canvasUnsupported = canvasMetrics.some((m) => m.availability === 'unsupported');
  findings.push({
    id: 'canvas-restriction',
    title: 'Canvas 2D Readback Protection',
    classification: canvasBlocked
      ? 'directly-detected'
      : canvasUnsupported
        ? 'not-supported'
        : 'not-detectable',
    signal: canvasBlocked
      ? 'Canvas readback blocked'
      : canvasMetrics.length === 0
        ? 'Run Canvas test to evaluate'
        : 'Canvas readback permitted',
    explanation: canvasBlocked
      ? 'Browser or extension blocked Canvas ImageData extraction.'
      : 'Canvas 2D readback succeeded; anti-fingerprinting noise (e.g., Brave/Firefox RFP) cannot be confirmed from a single scan without comparing across sessions.',
    limitation: 'Subtle pixel randomization requires comparing two separate snapshots to detect.',
  });

  // 6. Storage & Cookie Restrictions
  const storageMetric = browserMetrics.find((m) => m.id === 'storage-apis');
  const storageBlocked = storageMetric?.availability === 'blocked';
  const cookiesEnabled = nav?.cookieEnabled ?? false;
  findings.push({
    id: 'storage-cookies',
    title: 'Storage & Cookie Restrictions',
    classification: storageBlocked || !cookiesEnabled ? 'inferred' : 'not-detectable',
    signal: `Cookies: ${cookiesEnabled ? 'Enabled' : 'Disabled'} • Web Storage: ${storageBlocked ? 'Restricted' : 'Accessible'}`,
    explanation:
      'Reports first-party storage and cookie availability. Third-party cookie blocking occurs across cross-site contexts and cannot be definitively verified in a purely local single-origin app.',
    limitation: 'Third-party cookie partitioning/blocking is not directly testable without an external third-party origin.',
  });

  // 7. API Surface Reductions (deviceMemory / userAgentData / hardwareConcurrency)
  const memUnsupported =
    (cpuMetrics.length > 0 && cpuMetrics.some((m) => m.id === 'device-memory' && m.availability === 'unsupported')) ||
    !(nav && 'deviceMemory' in nav);
  findings.push({
    id: 'api-surface',
    title: 'Hardware Hint API Availability',
    classification: memUnsupported ? 'not-supported' : 'not-detectable',
    signal: memUnsupported ? 'navigator.deviceMemory not supported' : 'Hardware hint APIs exposed',
    explanation:
      'Firefox and Safari omit APIs like navigator.deviceMemory and User-Agent Client Hints by design to minimize passive entropy.',
    limitation: 'An unsupported API reflects browser engine design rather than an active blocker extension.',
  });

  // 8. Browser Tracking Protection (Honest Limitation)
  findings.push({
    id: 'tracking-protection',
    title: 'Network-Level Tracking Protection',
    classification: 'not-detectable',
    signal: 'Cannot be verified locally',
    explanation:
      'Because this app makes zero external network requests, network-level ad/tracker blocking cannot and will not be probed.',
    limitation: 'Do not assume tracking protection is off or on based solely on local API checks.',
  });

  const supportedCount = [
    !webglUnavailable,
    !canvasBlocked && !canvasUnsupported,
    Boolean(typeof window !== 'undefined' && ('AudioContext' in window || 'OfflineAudioContext' in window)),
    Boolean(nav && 'gpu' in nav),
  ].filter(Boolean).length;

  return {
    generatedAt: new Date().toISOString(),
    findings,
    supportedTechniquesCount: supportedCount,
    exposedSurfaceSummary: `${supportedCount} of 4 major fingerprinting surfaces (WebGL, Canvas, Audio, WebGPU) expose active APIs in this browser.`,
  };
}

export async function runPrivacyAnalysis(
  existingSections?: Partial<Record<SectionId, SectionRunState>>
): Promise<{ report: PrivacyAnalysisReport; metrics: DiagnosticMetric[] }> {
  // Ensure fresh local checks if not already populated
  const cpu = existingSections?.['cpu-hardware']?.metrics?.length
    ? existingSections['cpu-hardware'].metrics
    : await detectCpuAndDevice();
  const webgpu = existingSections?.webgpu?.metrics?.length
    ? existingSections.webgpu.metrics
    : await detectWebGPU();

  const merged: Partial<Record<SectionId, SectionRunState>> = {
    ...existingSections,
    'cpu-hardware': {
      status: 'completed',
      lastRunAt: new Date().toISOString(),
      metrics: cpu,
    },
    webgpu: {
      status: 'completed',
      lastRunAt: new Date().toISOString(),
      metrics: webgpu,
    },
  };

  const report = analyzePrivacyFromMetrics(merged);

  const metrics: DiagnosticMetric[] = report.findings.map((f) => ({
    id: f.id,
    label: f.title,
    value: f.signal,
    classification:
      f.classification === 'directly-detected'
        ? 'actual'
        : f.classification === 'possible' || f.classification === 'inferred'
          ? 'estimate'
          : f.classification === 'not-supported'
            ? 'unsupported'
            : 'unavailable',
    availability: f.classification === 'not-supported' ? 'unsupported' : 'detected',
    explanation: `${f.explanation} (${f.classification})`,
    compatibility: f.limitation,
  }));

  return { report, metrics };
}
