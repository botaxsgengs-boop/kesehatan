/* Simple client-side store (local demo)
   - Product list, render, cart (localStorage), checkout via WhatsApp
   - Integrates with Gamify and Auth (if present)
*/
(function(){
  'use strict';
  const CART_KEY = 'gh_cart_v1';
  const WA_NUMBER = '6287856618418';

  const PRODUCTS = [
    { id:'p1', title:'Suplemen Vitamin D 1000 IU', price:85000, image:'images/product-1.jpg', stock:120, tags:['Suplemen','Vitamin'] },
    { id:'p2', title:'Masker Medis 50pcs', price:65000, image:'images/product-2.jpg', stock:60, tags:['Higiene'] },
    { id:'p3', title:'Thermometer Digital', price:145000, image:'images/product-3.jpg', stock:20, tags:['Alat Kesehatan'] },
    { id:'p4', title:'Suplemen Omega-3', price:125000, image:'images/product-4.jpg', stock:40, tags:['Suplemen','Jantung'] }
  ];

  // DOM
  const elProducts = document.getElementById('products');
  const elCartCount = document.getElementById('cart-count');
  const cartFloat = document.getElementById('cart-float');
  const cartModal = document.getElementById('cart-modal');
  const cartClose = document.getElementById('cart-close');
  const cartItemsEl = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const cartClearBtn = document.getElementById('cart-clear');
  const cartCheckout = document.getElementById('cart-checkout');

  const productModal = document.getElementById('product-modal');
  const pmBody = document.getElementById('pm-body');
  const pmTitle = document.getElementById('pm-title');
  const pmAdd = document.getElementById('pm-add');
  const pmWhatsApp = document.getElementById('pm-whatsapp');
  const pmClose = document.getElementById('pm-close');

  function fmtIDR(n){ return new Intl.NumberFormat('id-ID', { style:'currency', currency:'IDR' }).format(n); }
  function loadCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }catch(e){ return []; } }
  function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartUI(); }
  function findProduct(id){ return PRODUCTS.find(p => p.id === id); }

  // render products
  function renderProducts(){
    if(!elProducts) return;
    elProducts.innerHTML = '';
    PRODUCTS.forEach(p => {
      const card = document.createElement('article'); card.className='product-card';
      card.innerHTML = `
        <img src="${p.image}" alt="${p.title}" loading="lazy"/>
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h3 style="margin:0 0 6px 0">${p.title}</h3>
            <div class="muted small">${p.stock} stok tersedia</div>
            <div class="product-tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
          </div>
          <div class="price">${fmtIDR(p.price)}</div>
        </div>
        <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:12px;">
          <button class="btn btn-outline btn--detail" data-id="${p.id}">Detail</button>
          <button class="btn btn-primary btn--add" data-id="${p.id}">Tambahkan</button>
        </div>
      `;
      elProducts.appendChild(card);
    });
  }

  // cart operations
  function getCartTotal(cart){
    return cart.reduce((s, it) => s + (it.qty * (findProduct(it.id)?.price || 0)), 0);
  }
  function updateCartUI(){
    const cart = loadCart();
    if(elCartCount) elCartCount.textContent = cart.reduce((s, it) => s + it.qty, 0);
    renderCartItems();
  }
  function renderCartItems(){
    const cart = loadCart();
    cartItemsEl.innerHTML = '';
    if(cart.length === 0){
      cartItemsEl.innerHTML = '<li class="muted">Keranjang kosong</li>';
      cartTotalEl.textContent = fmtIDR(0);
      return;
    }
    cart.forEach(it => {
      const p = findProduct(it.id);
      const li = document.createElement('li');
      li.innerHTML = `
        <img class="cart-thumb" src="${p.image}" alt="${p.title}"/>
        <div style="flex:1">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${p.title}</strong>
            <span class="muted">${fmtIDR(p.price)}</span>
          </div>
          <div style="display:flex; gap:8px; align-items:center; margin-top:6px;">
            <label class="muted">Jumlah:</label>
            <input type="number" min="1" value="${it.qty}" data-id="${it.id}" class="cart-qty" style="width:72px; padding:6px; border-radius:8px; border:1px solid rgba(0,0,0,0.06)"/>
            <button data-id="${it.id}" class="btn btn-outline btn--remove">Hapus</button>
          </div>
        </div>
      `;
      cartItemsEl.appendChild(li);
    });
    cartTotalEl.textContent = fmtIDR(getCartTotal(cart));
  }

  function addToCart(id, qty = 1){
    const p = findProduct(id); if(!p) return;
    const cart = loadCart();
    const existing = cart.find(i => i.id === id);
    if(existing){ existing.qty += qty; } else { cart.push({ id, qty }); }
    saveCart(cart);
    toast('Produk ditambahkan ke keranjang');
  }

  function removeFromCart(id){
    let cart = loadCart();
    cart = cart.filter(i => i.id !== id);
    saveCart(cart);
  }

  // checkout via WhatsApp: require login
  function checkoutViaWhatsApp(){
    const sess = window.Auth?.session?.();
    if(!sess){ toast('Silakan masuk untuk checkout'); window.Auth?.openModal?.(); return; }

    const cart = loadCart();
    if(cart.length === 0){ toast('Keranjang kosong'); return; }
    const lines = [
      `Halo GOHEALTHY, saya ingin memesan:`,
      `Pelanggan: ${sess.username}`,
      `Tanggal: ${new Date().toLocaleString()}`,
      `---`
    ];
    cart.forEach(it => {
      const p = findProduct(it.id);
      lines.push(`${p.title} × ${it.qty} = ${fmtIDR(p.price * it.qty)}`);
    });
    const total = getCartTotal(cart);
    lines.push('---');
    lines.push(`Total: ${fmtIDR(total)}`);
    lines.push('');
    lines.push('Mohon konfirmasi ketersediaan & cara pembayaran. Terima kasih!');
    const msg = encodeURIComponent(lines.join('\n'));
    const url = `https://wa.me/${WA_NUMBER}?text=${msg}`;

    // award points based on total (e.g., 1 point per 10k)
    const pts = Math.max(0, Math.floor(total / 10000));
    window.Gamify?.awardPoints?.(pts, 'Pembelian: checkout');

    // clear cart after checkout save & open WA
    localStorage.removeItem(CART_KEY);
    updateCartUI();
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // small toast utility
  function toast(msg, ms=1400){
    const t = document.getElementById('gh-toast');
    if(!t) return;
    t.textContent = msg; t.style.display='flex';
    setTimeout(()=>{ t.style.display='none'; t.textContent=''; }, ms);
  }

  // product details modal
  let currentProduct = null;
  function openProductModal(id){
    const p = findProduct(id);
    if(!p) return;
    currentProduct = p;
    pmTitle.textContent = p.title;
    pmBody.innerHTML = `
      <img src="${p.image}" alt="${p.title}" style="width:100%; height:220px; object-fit:cover; border-radius:8px; margin-bottom:8px"/>
      <div class="muted">${p.stock} stok tersedia</div>
      <p style="margin-top:8px">${p.tags.join(' • ')}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px;">
        <div class="price">${fmtIDR(p.price)}</div>
        <div class="muted">ID: ${p.id}</div>
      </div>
      <label style="display:block; margin-top:10px;">Jumlah</label>
      <input id="pm-qty" type="number" value="1" min="1" style="width:80px; padding:6px; border-radius:8px; border:1px solid rgba(0,0,0,0.06)"/>
    `;
    productModal.setAttribute('aria-hidden','false'); productModal.style.display = 'flex';
  }

  function closeProductModal(){ productModal.setAttribute('aria-hidden','true'); productModal.style.display = 'none'; currentProduct = null; }

  // wires
  function bind(){
    // product detail & add buttons
    elProducts.addEventListener('click', (e) => {
      const d = e.target.closest('[data-id]');
      if(!d) return;
      // if it's a detail or add button
      if(e.target.classList.contains('btn--detail')) openProductModal(d.dataset.id);
      if(e.target.classList.contains('btn--add')) addToCart(d.dataset.id, 1);
    });

    // cart icon
    cartFloat.addEventListener('click', ()=>{ cartModal.setAttribute('aria-hidden','false'); cartModal.style.display='flex'; });

    cartClose.addEventListener('click', ()=>{ cartModal.setAttribute('aria-hidden','true'); cartModal.style.display='none'; });

    // cart item changes
    cartItemsEl.addEventListener('input', (e) => {
      const input = e.target.closest('.cart-qty');
      if(!input) return;
      const id = input.dataset.id; let qty = Math.max(1, Number(input.value || 1));
      const cart = loadCart(); const it = cart.find(c => c.id === id); if(it){ it.qty = qty; saveCart(cart); }
    });

    cartItemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn--remove'); if(!btn) return;
      removeFromCart(btn.dataset.id);
    });

    cartClearBtn.addEventListener('click', () => { if(confirm('Kosongkan keranjang?')){ localStorage.removeItem(CART_KEY); updateCartUI(); } });

    cartCheckout.addEventListener('click', checkoutViaWhatsApp);

    // product modal actions
    pmClose.addEventListener('click', closeProductModal);
    pmAdd.addEventListener('click', () => {
      const qty = Number(document.getElementById('pm-qty')?.value || 1);
      addToCart(currentProduct.id, qty);
      closeProductModal();
    });
    pmWhatsApp.addEventListener('click', () => {
      // open wa message for single product
      const qty = Number(document.getElementById('pm-qty')?.value || 1);
      const sess = window.Auth?.session?.();
      if(!sess){ toast('Silakan masuk untuk pesanan cepat'); window.Auth?.openModal?.(); return; }
      const lines = [
        `Halo GOHEALTHY, saya pesan:`,
        `Produk: ${currentProduct.title} x${qty}`,
        `Harga satuan: ${fmtIDR(currentProduct.price)}`,
        `Subtotal: ${fmtIDR(currentProduct.price * qty)}`,
        `Pesanan oleh: ${sess.username}`,
      ];
      const msg = encodeURIComponent(lines.join('\n'));
      window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
    });

    // close modals on outside click
    [productModal, cartModal].forEach(m => m.addEventListener('click', (ev) => { if(ev.target === m){ m.setAttribute('aria-hidden','true'); m.style.display='none'; } }));

    // keyboard: Esc close
    document.addEventListener('keydown', (e) => { if(e.key === 'Escape'){ [productModal, cartModal].forEach(m => { if(m && m.getAttribute('aria-hidden') === 'false'){ m.setAttribute('aria-hidden','true'); m.style.display='none'; }}); }});
  }

  // init
  function init(){
    renderProducts();
    updateCartUI();
    bind();
  }

  document.addEventListener('DOMContentLoaded', init);
})();