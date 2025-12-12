/* Konsultasi online (client-side demo)
   - Simpan permintaan konsultasi ke localStorage 'gh_consults_v1'
   - Prefill nama/email dari Auth.session() bila tersedia
   - Tombol Chat WhatsApp membuka https://wa.me/6287856618418?text=... (nomor dikonversi ke +62)
*/
(function(){
  'use strict';
  const LS_KEY = 'gh_consults_v1';
  const WA_NUMBER_INTL = '6287856618418'; // 087856618418 -> +62 87856618418
  const form = document.getElementById('consultation-form');
  const btnWhatsApp = document.getElementById('c-whatsapp');
  const btnReset = document.getElementById('c-reset');
  const errorEl = document.getElementById('c-error');

  function loadConsults(){ try{ return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch(e){ return []; } }
  function saveConsults(arr){ try{ localStorage.setItem(LS_KEY, JSON.stringify(arr)); } catch(e){ console.warn(e); } }

  function prefillFromAuth(){
    const sess = window.Auth?.session?.();
    if(!sess) return;
    const nameEl = document.getElementById('c-name');
    const emailEl = document.getElementById('c-email');
    if(sess.username && nameEl && nameEl.value.trim() === '') nameEl.value = sess.username;
    // if you have other user data (email) you can prefill
  }

  function formatPreferred(d){
    if(!d) return '';
    try{ const dt = new Date(d); return dt.toLocaleString(); } catch(e){ return d; }
  }

  function buildWhatsAppMessage(data){
    // Build friendly prefilled message
    const parts = [
      `Halo GOHEALTHY, saya ingin meminta konsultasi.`,
      `Nama: ${data.name || '-'}`,
      `No HP: ${data.phone || '-'}`,
      `Email: ${data.email || '-'}`,
      `Jenis: ${data.type || '-'}`,
      `Preferensi waktu: ${formatPreferred(data.preferred) || '-'}`,
      `Detail: ${data.message || '-'}`,
      '',
      'Mohon bantuannya, terima kasih.'
    ];
    return encodeURIComponent(parts.join('\n'));
  }

  function openWhatsAppWithData(data){
    const msg = buildWhatsAppMessage(data);
    const url = `https://wa.me/${WA_NUMBER_INTL}?text=${msg}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function clearForm(){
    form.reset();
    errorEl.textContent = '';
  }

  function validate(data){
    if(!data.name || !data.message || !data.type) return 'Nama, jenis konsultasi, dan keluhan wajib diisi.';
    return '';
  }

  document.addEventListener('DOMContentLoaded', () => {
    prefillFromAuth();

    btnWhatsApp?.addEventListener('click', (e) => {
      e.preventDefault();
      // collect fields
      const data = {
        name: document.getElementById('c-name')?.value?.trim(),
        phone: document.getElementById('c-phone')?.value?.trim(),
        email: document.getElementById('c-email')?.value?.trim(),
        type: document.getElementById('c-type')?.value?.trim(),
        message: document.getElementById('c-message')?.value?.trim(),
        preferred: document.getElementById('c-date')?.value
      };
      const err = validate(data);
      if(err){ errorEl.textContent = err; return; }
      // optionally save the consultation locally for record
      const arr = loadConsults();
      arr.unshift({ id: Date.now(), ...data, via: 'wa', createdAt: new Date().toISOString(), user: window.Auth?.session?.()?.username || null });
      saveConsults(arr);
      // open WhatsApp
      openWhatsAppWithData(data);
      // UI feedback
      window.Gamify?.awardPoints?.(10, 'Konsultasi: WA link'); // small reward
      errorEl.textContent = 'Membuka WhatsApp...';
      setTimeout(()=> { errorEl.textContent = ''; }, 2000);
    });

    btnReset?.addEventListener('click', (e)=> { e.preventDefault(); clearForm(); });

    form?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = {
        name: document.getElementById('c-name')?.value?.trim(),
        phone: document.getElementById('c-phone')?.value?.trim(),
        email: document.getElementById('c-email')?.value?.trim(),
        type: document.getElementById('c-type')?.value?.trim(),
        message: document.getElementById('c-message')?.value?.trim(),
        preferred: document.getElementById('c-date')?.value
      };
      const err = validate(data);
      if(err){ errorEl.textContent = err; return; }
      const arr = loadConsults();
      arr.unshift({ id: Date.now(), ...data, via: 'form', createdAt: new Date().toISOString(), user: window.Auth?.session?.()?.username || null });
      saveConsults(arr);
      // Use toast from existing code
      window.Gamify?.awardPoints?.(25, 'Konsultasi: submit form');
      errorEl.textContent = '';
      clearForm();
      // show toast
      const t = document.getElementById('gh-toast'); if(t) { t.textContent = 'Permintaan konsultasi terkirim (demo).'; t.style.display='flex'; setTimeout(()=>{ t.style.display='none'; }, 1700); }
    });
  });
})();