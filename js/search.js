// Cactus local search using the same public Atom entries as the subscription link.
(() => {
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-result');
  const empty = document.getElementById('search-empty');
  const list = document.createElement('ul');
  list.className = 'search-result-list';
  results.append(list);

  async function loadEntries() {
    const response = await fetch(input.dataset.feed);
    if (!response.ok) throw new Error('Atom feed unavailable');
    const feed = new DOMParser().parseFromString(await response.text(), 'application/xml');
    if (!feed.querySelector('feed') || feed.querySelector('parsererror')) {
      throw new Error('Invalid Atom feed');
    }
    return Array.from(feed.querySelectorAll('entry'), entry => {
      const content = document.createElement('template');
      content.innerHTML = entry.querySelector('content, summary')?.textContent || '';
      content.content.querySelectorAll('script, style, .gutter').forEach(el => el.remove());
      const url = new URL(entry.querySelector('link[href]').getAttribute('href'), location.href);
      return {
        title: entry.querySelector('title').textContent.trim(),
        body: content.content.textContent.replace(/\s+/g, ' ').trim(),
        path: url.pathname
      };
    });
  }

  loadEntries().then(posts => {
    function showMatches() {
      list.replaceChildren();
      const query = input.value.trim().toLowerCase();
      const terms = query.split(/\s+/);
      if (query) {
        for (const {title, body, path} of posts) {
          const text = (title + ' ' + body).toLowerCase();
          if (!terms.every(term => text.includes(term))) continue;
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.className = 'search-result-title';
          link.href = path;
          link.textContent = title;
          const snippet = document.createElement('p');
          snippet.className = 'search-result';
          const start = Math.max(0, body.toLowerCase().indexOf(terms[0]) - 24);
          snippet.textContent = (start ? '…' : '') + body.slice(start, start + 140)
            + (body.length > start + 140 ? '…' : '');
          item.append(link, snippet);
          list.append(item);
        }
      }
      empty.hidden = !query || !!list.childElementCount;
    }
    input.addEventListener('input', showMatches);
    showMatches();
  }).catch(() => { document.getElementById('search-error').hidden = false; });
})();
