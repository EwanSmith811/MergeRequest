export function extractPartialJsonString(source: string, field: string) {
  const marker = `"${field}"`;
  const fieldIndex = source.indexOf(marker);
  if (fieldIndex < 0) return '';
  let index = fieldIndex + marker.length;
  while (/\s/.test(source[index] ?? '')) index += 1;
  if (source[index] !== ':') return '';
  index += 1;
  while (/\s/.test(source[index] ?? '')) index += 1;
  if (source[index] !== '"') return '';
  index += 1;

  let result = '';
  while (index < source.length) {
    const character = source[index];
    if (character === '"') break;
    if (character !== '\\') {
      result += character;
      index += 1;
      continue;
    }

    const escape = source[index + 1];
    if (!escape) break;
    const simpleEscapes: Record<string, string> = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
    if (escape === 'u') {
      const code = source.slice(index + 2, index + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(code)) break;
      result += String.fromCharCode(Number.parseInt(code, 16));
      index += 6;
      continue;
    }
    if (!(escape in simpleEscapes)) break;
    result += simpleEscapes[escape];
    index += 2;
  }
  return result;
}
