// Simple client-side router for the static pages folder
(() => {
  const routeMap = {
    'home': 'index.html',
    'about': 'about.html',
    'account': 'account.html',
    'blogList': 'blogList.html',
    'trending': 'blogList.html#trending',
    'board': 'board.html',
    'reportAnIssue': 'report.html',
    'suggestions': 'suggestions.html'
  };

  function fetchPage(href) {
    return fetch(href, {cache: 'no-store'}).then(r => {
      if (!r.ok) throw new Error('Failed to load ' + href);
      return r.text();
    });
  }

  function extractBodyFragment(htmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');
    const body = doc.body;
    // collect nodes between header and footer
    const nodes = [];
    for (const node of Array.from(body.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = node.tagName.toLowerCase();
        if (tag === 'header' || tag === 'footer') continue;
      }
      nodes.push(node);
    }
    return {nodes, title: doc.title || ''};
  }

  function replaceContent(nodes) {
    const docBody = document.body;
    // remove all nodes except header and footer
    const toRemove = [];
    for (const node of Array.from(docBody.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = node.tagName.toLowerCase();
        if (tag === 'header' || tag === 'footer') continue;
      }
      toRemove.push(node);
    }
    toRemove.forEach(n => n.remove());
    // append new nodes
    const frag = document.createDocumentFragment();
    nodes.forEach(n => frag.appendChild(n.cloneNode(true)));
    // insert before footer if present
    const footer = document.querySelector('footer');
    if (footer) document.body.insertBefore(frag, footer);
    else document.body.appendChild(frag);
    // notify that new content was inserted
    try {
      const ev = new CustomEvent('content:loaded', { detail: {}});
      document.dispatchEvent(ev);
    } catch (e) {
      // ignore
    }
  }

  async function navigateTo(href, push = true) {
    // support blog routes like "blog/<name>", "blogList/<name>", or "blogList.html/<name>"
    const blogMatch = href.match(/(?:blogList|blog|posts)\/(.+)$/);
    if (blogMatch) {
      const name = blogMatch[1].replace(/\.md$/,'');
      const template = 'blog.html';
      try {
        const tpl = await fetchPage(template);
        const {nodes, title} = extractBodyFragment(tpl);
        replaceContent(nodes);
        if (title) document.title = title;
        // fetch markdown
        const mdPath = `blogs/${name}.md`;
        try {
          const md = await fetchPage(mdPath);
          // ensure renderer is available
          if (window.mdRenderer && document.getElementById('post')) {
            document.getElementById('post').innerHTML = window.mdRenderer.render(md);
          } else if (document.getElementById('post')) {
            document.getElementById('post').textContent = md;
          }
        } catch (merr) {
          console.error('Failed to load markdown', merr);
          if (document.getElementById('post')) document.getElementById('post').innerHTML = '<p>Unable to load post.</p>';
        }
        if (push) history.pushState({href}, '', href);
        return;
      } catch (err) {
        console.error('Router error loading blog template:', err);
        window.location.href = href; // fallback
        return;
      }
    }

    try {
      const text = await fetchPage(href);
      const {nodes, title} = extractBodyFragment(text);
      replaceContent(nodes);
      if (title) document.title = title;
      if (push) history.pushState({href}, '', href);
    } catch (err) {
      console.error('Router error:', err);
      window.location.href = href; // fallback
    }
  }

  function handleClick(e) {
    const el = e.target;
    if (el && el.tagName) {
      // support input buttons with id matching routeMap keys
      if (el.tagName.toLowerCase() === 'input' && el.type === 'button' && el.id) {
        const id = el.id;
        if (routeMap[id]) {
          e.preventDefault();
          navigateTo(routeMap[id]);
        }
      }
      // support anchors
      if (el.tagName.toLowerCase() === 'a' && el.getAttribute('href')) {
        const href = el.getAttribute('href');
        // handle blog links like blog/<name> or blogList/<name>
        if ((/^(?:blogList|blog|posts)\//).test(href) && !href.startsWith('http')) {
          e.preventDefault();
          navigateTo(href);
        }
        // only handle same-folder html links
        else if (href.endsWith('.html') && !href.startsWith('http')) {
          e.preventDefault();
          navigateTo(href);
        }
      }
    }
  }

  function init() {
    document.addEventListener('click', handleClick);
    window.addEventListener('popstate', (ev) => {
      const state = ev.state;
      if (state && state.href) navigateTo(state.href, false);
      else {
        // try load based on current location
        const path = location.pathname.split('/').pop() || 'index.html';
        navigateTo(path, false);
      }
    });
    // initial load: ensure current path content is present
    // detect blog-like direct urls
    const loc = location.pathname;
    const blogLoc = loc.match(/(?:blogList|blog|posts)\/([^\/]+)$/);
    if (blogLoc) {
      const href = `posts/${blogLoc[1]}`;
      history.replaceState({href}, '', href);
    } else {
      const initial = location.pathname.split('/').pop() || 'index.html';
      history.replaceState({href: initial}, '', initial);
    }
  }

  // expose for manual use if needed
  window.simpleRouter = {navigateTo, routeMap};

  document.addEventListener('DOMContentLoaded', init);
})();
