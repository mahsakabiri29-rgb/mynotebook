// The same reviewed source supplies both the article and its project notes.
export const projects = ['alphabet', 'abrz', 'failsafe'];

export function collectNotes(posts, project) {
  const notes = new Map();
  for (const post of posts) {
    if (post.data.draft) continue;
    for (const note of post.data.projectNotes ?? []) {
      if (note.project !== project) continue;
      const citation = (note.reference ? post.data.references?.[note.reference - 1] : post.data.paper)?.trim();
      if (project === post.collection || !citation || !note.locator?.trim() || !note.point?.trim()) {
        throw Error('Check project, citation and locator in ' + post.id);
      }
      const doi = citation.match(/(?:doi:\s*|doi\.org\/)(10\.\d{4,9}\/[^\s]+)/i)?.[1]?.replace(/[.,;]+$/, '');
      const key = [(doi || citation).toLowerCase(), note.point].join(' ').normalize('NFKC').replace(/\s+/gu,' ').trim();
      if (!notes.has(key)) notes.set(key, { post, ...note, citation, doi });
    }
  }
  return [...notes.values()].sort((a,b) => b.post.data.pubDate - a.post.data.pubDate);
}

// Topic words suggest where to look. They never justify publishing a link.
export function reviewProjects(text, collection) {
  const hints = {
    alphabet: /adhesiv|self[ -]?etch|dentin sealing|10[- ]?MDP|باندینگ|ادهزیو|اچ انتخابی/i,
    abrz: /\bABRZ\b|acid[ -]?base resistant|super dentin|10[- ]?MDP|مقاوم به اسید|اسید و باز/i,
    failsafe: /fail[ -]?safe|repairab|fracture|survival|longevity|شکست|ترمیم‌پذیر|بقای ترمیم/i
  };
  return projects.filter(id => id !== collection).map(project => ({
    project, keywordMatch: hints[project].test(text), decision: 'pending'
  }));
}
