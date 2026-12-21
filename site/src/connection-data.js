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

const connectionLevels = ['초등', '중학', '고등'];

function connectionSchool(code) {
  return connectionLevels[code[0] === '9' ? 1 : code[0] === '1' ? 2 : 0];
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

// Scan forward links so the comparison spans all schools, even when the graph
// is filtered to one. The index already excludes any hidden classroom examples.
function peersFor(code, requested, standards, relationMap) {
  const skills = [...relationMap[code].keys()].filter(id => !id.includes('.'));
  const counts = Object.fromEntries(skills.map(id => [id, 0]));
  const focus = skills.includes(requested) ? requested : '';
  const groups = connectionLevels.map(() => []);
  let total = 0;
  for (const candidate of Object.keys(standards)) {
    if (candidate === code) continue;
    const shared = skills.filter(id => relationMap[candidate].has(id));
    if (!shared.length) continue;
    // A multi-skill match counts once in the list, once under each filter.
    total++;
    for (const id of shared) counts[id]++;
    if (focus && !shared.includes(focus)) continue;
    const level = connectionLevels.indexOf(connectionSchool(candidate));
    groups[level].push({code: candidate, shared});
  }
  // Keep curriculum order within each grade, then show common before elective courses.
  for (const group of groups) group.sort((a, b) => parseInt(a.code, 10) - parseInt(b.code, 10));
  const sizes = groups.map(rows => rows.length);
  return {code, skills, focus, counts, total, groups, sizes, shown: sizes.reduce((a, b) => a + b, 0)};
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {createConnectionData, createConnectionIndex, connectionSchool, peersFor};
}
