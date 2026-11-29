export function decodeText(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (data[0] === 255 && data[1] === 254) return { text: new TextDecoder('utf-16le').decode(data), encoding: 'UTF-16 LE' };
  if (data[0] === 254 && data[1] === 255) return { text: new TextDecoder('utf-16be').decode(data), encoding: 'UTF-16 BE' };
  let controls = 0;
  for (const byte of data) {
    if (byte === 0) return null;
    if (byte < 32 && byte !== 9 && byte !== 10 && byte !== 13 && byte !== 12) controls++;
  }
  if (controls > Math.max(2, data.length * .01)) return null;
  try { return { text: new TextDecoder('utf-8', { fatal: true }).decode(data), encoding: 'UTF-8' }; }
  catch { return { text: new TextDecoder('windows-1252').decode(data), encoding: 'Windows-1252 (fallback)' }; }
}
