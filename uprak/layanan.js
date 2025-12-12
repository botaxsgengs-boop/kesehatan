/* Interaksi Layanan: buka detail, buka booking modal, simpan booking di localStorage (demo) */
document.addEventListener('DOMContentLoaded', () => {
  const bookBtns = Array.from(document.querySelectorAll('.btn-book'));
  const detailsBtns = Array.from(document.querySelectorAll('.btn-details'));
  const modal = document.querySelector('.booking-modal');
  const dialog = modal && modal.querySelector('.booking-dialog');
  const LS_BOOK = 'gohealthy_bookings_v1';

  function openModal(serviceTitle = ''){
    if(!modal || !dialog) return;
    dialog.querySelector('#book-service').value = serviceTitle;
    modal.classList.add('open');
  }
  function closeModal(){
    if(!modal) return;
    modal.classList.remove('open');
  }

  // attach book button handlers
  bookBtns.forEach(b => b.addEventListener('click', (e) => {
    const card = e.target.closest('.service-card');
    const title = card?.querySelector('.service-title')?.textContent || 'Layanan';
    openModal(title);
  }));

  // details: toggle expanded text (simple)
  detailsBtns.forEach(d => d.addEventListener('click', (e) => {
    const card = e.target.closest('.service-card');
    if(!card) return;
    card.classList.toggle('expanded');
  }));

  // modal: close on backdrop or cancel
  if(modal){
    modal.addEventListener('click', (e) => { if(e.target === modal) closeModal(); });
    const cancel = modal.querySelector('.btn-cancel');
    if(cancel) cancel.addEventListener('click', closeModal);
  }

  // booking form submit
  const form = dialog && dialog.querySelector('form');
  if(form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        service: form.querySelector('#book-service').value || '',
        name: form.querySelector('#book-name').value || '',
        phone: form.querySelector('#book-phone').value || '',
        time: form.querySelector('#book-time').value || '',
        created: new Date().toISOString()
      };
      // simple validation
      if(!data.name || !data.phone){
        alert('Isi nama dan nomor telepon.');
        return;
      }
      // save to localStorage (demo)
      try{
        const saved = JSON.parse(localStorage.getItem(LS_BOOK) || '[]');
        saved.unshift(data);
        localStorage.setItem(LS_BOOK, JSON.stringify(saved));
      }catch(e){ console.warn(e); }

      // feedback
      form.reset();
      closeModal();
      alert('Booking tersimpan (demo). Kami akan menghubungi Anda.');
    });
  }
});