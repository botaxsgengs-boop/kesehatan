/* filepath: c:\Users\LENOVO\OneDrive\Desktop\uprak\informasi.js */
/* Interaksi: pencarian, filter kategori, read-more modal, load more */

document.addEventListener('DOMContentLoaded', () => {
  const search = document.getElementById('info-search');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const articles = () => Array.from(document.querySelectorAll('.article-list .info-card'));
  const modal = document.querySelector('.ip-modal');
  const modalDialog = modal && modal.querySelector('.dialog');

  function normalize(str){ return (str||'').toLowerCase(); }

  function applyFilter(q = '', category = 'all'){
    const qn = normalize(q);
    articles().forEach(a => {
      const title = normalize(a.querySelector('h3')?.textContent);
      const body = normalize(a.querySelector('p')?.textContent);
      const cat = a.dataset.category || 'all';
      const matchQuery = !qn || title.includes(qn) || body.includes(qn);
      const matchCat = (category === 'all') || (cat === category);
      a.style.display = (matchQuery && matchCat) ? '' : 'none';
    });
  }

  if(search){
    search.addEventListener('input', () => {
      const active = filterBtns.find(b => b.classList.contains('active'));
      const category = active ? active.dataset.category : 'all';
      applyFilter(search.value, category);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed','false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed','true');
      const category = btn.dataset.category || 'all';
      applyFilter(search?.value || '', category);
    });
  });

  // delegation for read-more buttons
  document.addEventListener('click', (e) => {
    const rm = e.target.closest('.read-more');
    if(!rm) return;
    const article = rm.closest('.info-card');
    if(!article || !modal || !modalDialog) return;

    modalDialog.innerHTML = '';
    // try to use hidden .full-content if present
    const full = article.querySelector('.full-content');
    if(full){
      // clone node to preserve markup
      const clonedFull = full.cloneNode(true);
      clonedFull.removeAttribute('hidden');
      modalDialog.appendChild(clonedFull);
    } else {
      const title = article.querySelector('h3')?.textContent || '';
      const body = article.querySelector('p')?.textContent || '';
      const meta = article.querySelector('.info-meta')?.textContent || '';
      const h = document.createElement('h3'); h.textContent = title;
      const m = document.createElement('div'); m.className = 'info-meta'; m.textContent = meta;
      const p = document.createElement('p'); p.textContent = body;
      modalDialog.appendChild(h); modalDialog.appendChild(m); modalDialog.appendChild(p);
    }

    const close = document.createElement('button');
    close.className = 'close-btn';
    close.textContent = 'Tutup';
    close.addEventListener('click', () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden','true');
    });
    modalDialog.appendChild(close);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    // focus management
    close.focus();
  });

  if(modal){
    modal.addEventListener('click', (e) => {
      if(e.target === modal){
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden','true');
      }
    });
    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape'){
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden','true');
      }
    });
  }

  // load more demo (keeps same structure)
  const loadMore = document.getElementById('load-more');
  const list = document.querySelector('.article-list');
  if(loadMore && list){
    loadMore.addEventListener('click', () => {
      const items = [
        {title:'Update Protokol Kunjungan', cat:'kebijakan', meta:'10 Apr 2025', text:'Perubahan protokol kunjungan rawat inap untuk keselamatan pasien.'},
        {title:'Tips Hidup Sehat Saat Puasa', cat:'tips', meta:'12 Apr 2025', text:'Saran nutrisi dan hidrasi agar tetap sehat selama berpuasa.'}
      ];
      items.forEach(it => {
        const a = document.createElement('article');
        a.className = 'info-card';
        a.dataset.category = it.cat;
        a.innerHTML = `<h3>${it.title}</h3>
                       <p>${it.text}</p>
                       <div class="info-meta">Dipublikasikan: ${it.meta} • Kategori: ${it.cat}</div>
                       <div class="card-actions"><button class="read-more">Baca selengkapnya →</button></div>
                       <div class="full-content" hidden><h4>${it.title}</h4><p>${it.text}</p></div>`;
        list.appendChild(a);
      });
      // reapply filters to include new items
      const active = filterBtns.find(b => b.classList.contains('active'));
      const category = active ? active.dataset.category : 'all';
      applyFilter(search?.value || '', category);
    });
  }
});