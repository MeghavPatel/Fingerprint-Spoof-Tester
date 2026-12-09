import type { DiagnosticMetric } from '@/types/diagnostics';

function createWebGLContext(version: 1 | 2): WebGLRenderingContext | WebGL2RenderingContext | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  try {
    if (version === 2) {
      return canvas.getContext('webgl2') as WebGL2RenderingContext | null;
    }
    return (
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    );
  } catch {
    return null;
  }
}

function releaseWebGLContext(gl: WebGLRenderingContext | WebGL2RenderingContext | null): void {
  if (!gl) return;
  try {
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
  } catch {
    // Ignore cleanup errors
  }
}

export function detectGpuAndWebGL(): DiagnosticMetric[] {
  const gl2 = createWebGLContext(2);
  const gl1 = gl2 ? null : createWebGLContext(1);
  const gl = gl2 ?? gl1;

  try {
    if (!gl) {
      return [
        {
          id: 'webgl-availability',
          label: 'WebGL Availability',
          value: 'Unavailable',
          classification: 'unavailable',
          availability: 'unavailable',
          explanation:
            'Neither WebGL 2 nor WebGL 1 context could be created. Hardware acceleration may be disabled or blocked.',
          compatibility: 'All modern browsers',
        },
      ];
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const vendor = debugInfo
      ? (gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) as string | null)
      : (gl.getParameter(gl.VENDOR) as string | null);
    const renderer = debugInfo
      ? (gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) as string | null)
      : (gl.getParameter(gl.RENDERER) as string | null);

    const isMasked = !debugInfo || !renderer || /swiftshader|llvmpipe|mesa|masked/i.test(renderer);
    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const maxViewportDims = gl.getParameter(gl.MAX_VIEWPORT_DIMS) as Int32Array | number[];
    const maxRenderbufferSize = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number;
    const maxTextureUnits = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) as number;
    const maxVertexAttribs = gl.getParameter(gl.MAX_VERTEX_ATTRIBS) as number;
    const extensions = gl.getSupportedExtensions() ?? [];

    const fragHighFloat = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const vertHighFloat = gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT);

    return [
      {
        id: 'webgl-availability',
        label: 'WebGL Availability',
        value: gl2 ? 'WebGL 2 & WebGL 1' : 'WebGL 1 only',
        classification: 'actual',
        availability: 'detected',
        explanation: 'Indicates whether WebGL 1/2 rendering contexts can be initialized.',
        compatibility: 'All modern browsers',
      },
      {
        id: 'gpu-vendor',
        label: 'GPU Vendor',
        value: vendor ?? 'Unavailable',
        classification: debugInfo && vendor ? 'actual' : 'unavailable',
        availability: vendor ? 'detected' : 'unavailable',
        explanation: debugInfo
          ? 'Extracted via WEBGL_debug_renderer_info.'
          : 'WEBGL_debug_renderer_info is unavailable; showing generic gl.VENDOR.',
        compatibility: 'Depends on browser privacy settings',
      },
      {
        id: 'gpu-renderer',
        label: 'GPU Renderer',
        value: renderer ?? 'Unavailable',
        classification: isMasked ? 'estimate' : 'actual',
        availability: renderer ? 'detected' : 'unavailable',
        explanation: isMasked
          ? 'Renderer string appears masked, generic, or software-emulated.'
          : 'Unmasked GPU renderer string exposed by WebGL.',
        compatibility: 'Often masked by Firefox RFP, Safari, or privacy extensions',
      },
      {
        id: 'webgl-limits',
        label: 'WebGL Limits',
        value: `Max Texture: ${maxTextureSize}px • Viewport: ${maxViewportDims?.[0] ?? '?'}×${maxViewportDims?.[1] ?? '?'}`,
        classification: 'actual',
        availability: 'detected',
        explanation: 'GPU hardware limits queried from the active WebGL context.',
        rawDetails: {
          maxTextureSize,
          maxViewportDims: maxViewportDims ? Array.from(maxViewportDims) : null,
          maxRenderbufferSize,
          maxTextureUnits,
          maxVertexAttribs,
          shaderPrecision: {
            fragmentHighFloat: fragHighFloat
              ? { rangeMin: fragHighFloat.rangeMin, rangeMax: fragHighFloat.rangeMax, precision: fragHighFloat.precision }
              : null,
            vertexHighFloat: vertHighFloat
              ? { rangeMin: vertHighFloat.rangeMin, rangeMax: vertHighFloat.rangeMax, precision: vertHighFloat.precision }
              : null,
          },
        },
      },
      {
        id: 'webgl-extensions',
        label: 'WebGL Extensions',
        value: `${extensions.length} supported`,
        classification: 'actual',
        availability: 'detected',
        explanation: 'List of WebGL extensions supported by the graphics driver.',
        rawDetails: { extensions },
      },
    ];
  } finally {
    releaseWebGLContext(gl);
  }
}
