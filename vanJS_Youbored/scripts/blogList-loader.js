// Load and render blog list & trending section. Listens for initial load and 'content:loaded' events.
(function(){
  async function renderLists(){
    try{
      const res = await fetch('/pages/blogs/index.json', {cache: 'no-store'});
      if (!res.ok) throw new Error('index not found');
      const list = await res.json();

      // render trending (top 3)
      const trendingEl = document.getElementById('trending-posts');
      if (trendingEl){
        trendingEl.innerHTML = '';
        const top = list.slice(0,3);
        top.forEach(p=>{
          const a = document.createElement('a');
          a.href = `posts/${p.slug}`;
          a.textContent = p.title;
          const wrap = document.createElement('div');
          wrap.className = 'blog-list-item trending-item';
          wrap.appendChild(a);
          trendingEl.appendChild(wrap);
        });
      }

      const container = document.getElementById('posts');
      if (container){
        container.innerHTML = '';
        list.forEach(p=>{
          const el = document.createElement('div');
          el.className = 'blog-list-item';
          const a = document.createElement('a');
          a.href = `posts/${p.slug}`;
          a.textContent = p.title;
          el.appendChild(a);
          container.appendChild(el);
        });
      }

      // if URL has hash '#trending', scroll to trending
      if (location.hash === '#trending'){
        const t = document.getElementById('trending');
        if (t) t.scrollIntoView({behavior:'smooth'});
      }
    }catch(e){
      console.error('blogList-loader error', e);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderLists();
  });
  document.addEventListener('content:loaded', () => {
    renderLists();
  });
})();
