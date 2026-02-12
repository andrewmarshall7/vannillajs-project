// Minimal markdown renderer for headings, lists, code blocks, links, images, bold/italic
window.mdRenderer = (function(){
  function escapeHtml(s){
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function render(md){
    const lines = md.replace(/\r\n/g,'\n').split('\n');
    let html = '';
    let inCode = false;
    let codeLang = '';
    let inList = false;

    for (let i=0;i<lines.length;i++){
      let line = lines[i];
      if (line.startsWith('```')){
        if (!inCode){ inCode = true; codeLang = line.slice(3).trim(); html += '<pre><code>'; }
        else { inCode = false; html += '</code></pre>'; }
        continue;
      }
      if (inCode){ html += escapeHtml(line) + '\n'; continue; }

      // headings
      const h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) { if (inList){ html += '</ul>'; inList=false; } html += `<h${h[1].length}>${parseInline(h[2])}</h${h[1].length}>`; continue; }

      // lists
      const li = line.match(/^\s*[-*+]\s+(.*)$/);
      if (li){ if (!inList){ inList = true; html += '<ul>'; } html += `<li>${parseInline(li[1])}</li>`; continue; }
      if (inList){ html += '</ul>'; inList=false; }

      if (line.trim() === '') { html += '<p></p>'; continue; }

      html += `<p>${parseInline(line)}</p>`;
    }
    if (inList) html += '</ul>';
    return html;
  }

  function parseInline(text){
    // images ![alt](url)
    text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">');
    // links [text](url)
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    // bold **text**
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // italic *text*
    text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // inline code
    text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
    return text;
  }

  return { render };
})();
