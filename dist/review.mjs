function lines(text) { return text === '' ? [] : text.split(/\r\n|\n|\r/); }
export function textDiff(before, after, ignoreSpacing = false) {
  const a = lines(before), b = lines(after);
  const normalize = line => ignoreSpacing ? line.replace(/[\t ]+/g, ' ').trim() : line;
  const aa = a.map(normalize), bb = b.map(normalize);
  let start = 0, endA = a.length, endB = b.length;
  while (start < endA && start < endB && aa[start] === bb[start]) start++;
  while (endA > start && endB > start && aa[endA - 1] === bb[endB - 1]) { endA--; endB--; }
  const ops = [];
  for (let i = 0; i < start; i++) ops.push({ type: 'equal', a: i + 1, b: i + 1, left: a[i], right: b[i] });
  const n = endA - start, m = endB - start;
  let coarse = false;
  if (n * m > 1500000) {
    // Bounded fallback keeps very large rewrites responsive and never invents matches.
    coarse = true;
    for (let i = start; i < endA; i++) ops.push({ type: 'delete', a: i + 1, left: a[i] });
    for (let j = start; j < endB; j++) ops.push({ type: 'insert', b: j + 1, right: b[j] });
  } else {
    const width = m + 1, table = new Uint32Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      table[i * width + j] = aa[start + i] === bb[start + j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && aa[start + i] === bb[start + j]) {
        ops.push({ type: 'equal', a: start + i + 1, b: start + j + 1, left: a[start + i], right: b[start + j] }); i++; j++;
      } else if (i < n && (j === m || table[(i + 1) * width + j] >= table[i * width + j + 1])) {
        ops.push({ type: 'delete', a: start + i + 1, left: a[start + i] }); i++;
      } else { ops.push({ type: 'insert', b: start + j + 1, right: b[start + j] }); j++; }
    }
  }
  for (let i = endA, j = endB; i < a.length; i++, j++) ops.push({ type: 'equal', a: i + 1, b: j + 1, left: a[i], right: b[j] });
  return { ops, coarse, removed: ops.filter(x => x.type === 'delete').length, added: ops.filter(x => x.type === 'insert').length };
}
