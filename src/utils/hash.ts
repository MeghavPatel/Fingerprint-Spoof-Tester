/**
 * Canonical JSON serialization with deterministic key ordering
 * and explicit handling of unavailable/undefined values.
 */
export function canonicalSerialize(value: unknown): string {
  if (value === undefined) return '"__undefined__"';
  if (value === null) return 'null';
  if (typeof value === 'number' && Number.isNaN(value)) return '"__NaN__"';
  if (typeof value !== 'object') return JSON.stringify(value);

  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalSerialize(item)).join(',')}]`;
  }

  const record = value as Record<string, unknown>;
  const sortedKeys = Object.keys(record).sort();
  const entries = sortedKeys.map(
    (key) => `${JSON.stringify(key)}:${canonicalSerialize(record[key])}`
  );
  return `{${entries.join(',')}}`;
}

/**
 * Computes a lowercase hex SHA-256 digest using Web Crypto API.
 * Returns null if crypto.subtle is unavailable.
 */
export async function sha256Hex(input: string | Uint8Array): Promise<string | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return null;
  }

  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(digest));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
