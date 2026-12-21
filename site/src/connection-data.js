// Reuse the reader's existing passages, judgments and links. The map treats these references as read-only.
function createConnectionData(atlas) {
  const s = Object.fromEntries(atlas.standards.map(
    ({code, grade, domain, page, name, statement, review, parts}) =>
      [code, {grade, domain, page, name, statement, review, parts}]
  ));
  const f = Object.fromEntries(Object.entries(atlas.skills).map(
    ([id, {title, name, definition, icon, related, decisions}]) =>
      [id, {title, name, definition, icon, related, decisions}]
  ));
  return {s, f, cat: atlas.categories};
}

function connectionSchool(code) {
  return code[0] === '9' ? '중학' : code[0] === '1' ? '고등' : '초등';
}

function connectionTargets([, id, , numbers]) {
  return id ? [id, ...numbers.map(n => id + '.' + n)] : [];
}

// Retain the evidence for each edge, including repeated mentions. School
// filters narrow the reverse lookup, while any standard can still be opened.
function createConnectionIndex(standards, ids, eligible, allowed) {
  const links = Object.fromEntries(ids.map(id => [id, new Map()]));
  for (const [code, standard] of Object.entries(standards)) {
    for (const part of standard.parts) {
      if (!allowed(part)) continue;
      for (const target of connectionTargets(part)) {
        if (!links[code].has(target)) links[code].set(target, []);
        links[code].get(target).push(part);
      }
    }
    if (eligible(code)) {
      for (const [target, parts] of links[code]) links[target].set(code, parts);
    }
  }
  return links;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {createConnectionData, createConnectionIndex, connectionSchool};
}
