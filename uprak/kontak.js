/* Interaksi Kontak: validasi form, simpan message ke localStorage (demo), basic UX */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#contact-form');
  const LS_MSG = 'gohealthy_messages_v1';
  const mapBtn = document.querySelector('#open-map');
  const toast = document.getElementById('gh-toast');

  // Mobile menu toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if(menuToggle && navMenu){
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
  }

  function saveMessage(data){
    try{
      const arr = JSON.parse(localStorage.getItem(LS_MSG) || '[]');
      arr.unshift(data);
      localStorage.setItem(LS_MSG, JSON.stringify(arr));
    }catch(e){ console.warn(e); }
  }

  function showToast(msg, timeout = 3600){
    if(!toast) return alert(msg);
    toast.textContent = msg;
    toast.hidden = false;
    toast.classList.add('show');
    clearTimeout(toast.__t);
    toast.__t = setTimeout(()=>{ toast.classList.remove('show'); }, timeout);
  }

  if(form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#contact-name').value.trim();
      const email = form.querySelector('#contact-email').value.trim();
      const msg = form.querySelector('#contact-message').value.trim();
      if(!name || !email || !msg){
        return showToast('Mohon isi semua kolom.');
      }
      // naive email check
      if(!/^\S+@\S+\.\S+$/.test(email)){
        return showToast('Masukkan alamat email valid.');
      }
      const data = {name, email, msg, created:new Date().toISOString()};
      // UX: disable submit briefly
      const submitBtn = form.querySelector('.btn-send');
      submitBtn.disabled = true;
      saveMessage(data);
      form.reset();
      showToast('Pesan terkirim (demo). Terima kasih.');
      setTimeout(()=>{ submitBtn.disabled = false; }, 800);
    });
  }

  // open external map in new tab
  if(mapBtn){
    mapBtn.addEventListener('click', () => {
      window.open('https://www.google.com/maps','_blank');
    });
  }

  // keep existing "open-map" behavior but prefer opening Google Maps in new tab
  const openMapBtn = document.getElementById('open-map');
  if(openMapBtn){
    openMapBtn.addEventListener('click', (e) => {
      e.preventDefault();
      // same query as embed — replace if you have exact lat,lng
      window.open('https://www.google.com/maps?q=Jl.+Sehat+No.1+Kota+Sejahtera','_blank','noopener');
    });
  }

  // optional: lazy-init iframe only on interaction to improve privacy/perf
  const mapEmbed = document.getElementById('map-embed');
  const iframe = document.getElementById('map-iframe');
  if(mapEmbed && iframe){
    // ensure iframe has loading=lazy (set in markup). Nothing else required.
    // If you prefer not to load iframe automatically, move src to data-src and uncomment below:
    // mapEmbed.addEventListener('click', () => { iframe.src = iframe.dataset.src; });
  }

  // map handling: lazy-load embed for SMK Telkom Bandung (Kabupaten Bandung)
  const MAP_URL = 'https://www.google.com/maps?q=SMK+Telkom+Bandung+Kabupaten+Bandung';

  function loadMapOnce(){
    if(!iframe) return;
    if(!iframe.src || iframe.src.trim() === ''){
      iframe.src = iframe.dataset?.src || iframe.getAttribute('data-src') || '';
    }
  }

  // click on map area loads iframe
  if(mapEmbed && iframe){
    mapEmbed.addEventListener('click', () => loadMapOnce());
    // also use IntersectionObserver to load when visible
    if('IntersectionObserver' in window){
      const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(en => { if(en.isIntersecting){ loadMapOnce(); obs.disconnect(); } });
      }, { root: null, threshold: 0.2 });
      io.observe(mapEmbed);
    }
  }

  // open-map button: ensure iframe loads and open Google Maps in new tab
  if(openMapBtn){
    openMapBtn.addEventListener('click', (e) => {
      e.preventDefault();
      loadMapOnce();
      window.open(MAP_URL, '_blank', 'noopener');
    });
  }
});