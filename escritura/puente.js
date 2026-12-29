// Finds the correction inside whatever was copied from the chat with Claude.
globalThis.extraeJSON = function (texto) {
  const t = String(texto ?? ''), vale = r => r && typeof r === 'object' && !Array.isArray(r) && Array.isArray(r.errores) ? r : null;
  const lee = s => { try { return vale(JSON.parse(s)); } catch { return null; } };
  const sinComas = s => {  // drops ", }" and ", ]" outside of quotes
    let out = '', dentro = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (dentro) { out += c; if (c === '\\') out += s[++i] ?? ''; else if (c === '"') dentro = false; continue; }
      if (c === '"') dentro = true;
      if (c === ',' && /^\s*[}\]]/.test(s.slice(i + 1, i + 200))) continue;
      out += c;
    }
    return out;
  };
  const fin = t.lastIndexOf('}');
  for (let i = t.indexOf('{'); i >= 0 && i < fin; i = t.indexOf('{', i + 1)) {
    const s = t.slice(i, fin + 1), r = lee(s) ?? lee(sinComas(s));
    if (r) return r;
    if (i > 400) break;
  }
  return null;
};
