/* Simple slider: autoplay, arrows, dots, pause on hover, announce slide for SR */
(function(){
  const slider = document.querySelector('.slider');
  if(!slider) return;

  const slidesWrapper = slider.querySelector('.slides');
  const slides = Array.from(slidesWrapper.children);
  const total = slides.length;
  if(total === 0) return;

  const nextBtn = slider.querySelector('.slider-btn.next');
  const prevBtn = slider.querySelector('.slider-btn.prev');
  const dots = Array.from(slider.querySelectorAll('.dot'));
  const progressFill = slider.querySelector('.slider-progress .fill');
  const announcer = document.getElementById('slider-announcer');

  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-list');

  let index = 0;
  let interval = 4500;
  let timer = null;
  let userPaused = false;

  function goTo(i){
    index = (i + total) % total;
    slidesWrapper.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach(d => d.classList.remove('active'));
    if(dots[index]) dots[index].classList.add('active');
    slides.forEach((s, idx) => s.setAttribute('aria-hidden', idx === index ? 'false' : 'true'));
    if(announcer){
      const title = slides[index].querySelector('.caption h2')?.textContent?.trim() || `Slide ${index + 1}`;
      announcer.textContent = `${title} — slide ${index + 1} dari ${total}`;
    }
    resetProgress();
  }

  function next(){ goTo(index + 1); }
  function prev(){ goTo(index - 1); }

  if(nextBtn) nextBtn.addEventListener('click', ()=> { next(); start(); });
  if(prevBtn) prevBtn.addEventListener('click', ()=> { prev(); start(); });
  dots.forEach(d => d.addEventListener('click', ()=> { goTo(parseInt(d.dataset.index,10)); start(); }));

  function resetProgress(){
    if(!progressFill) return;
    progressFill.style.transition = 'none';
    progressFill.style.width = '0%';
    requestAnimationFrame(()=> { requestAnimationFrame(()=> { progressFill.style.transition = `width ${interval}ms linear`; progressFill.style.width = '100%'; }); });
  }

  function start(){
    if(userPaused) return;
    stop();
    resetProgress();
    timer = setInterval(next, interval);
  }
  function stop(){
    if(timer){ clearInterval(timer); timer = null; }
    if(progressFill){ progressFill.style.transition = 'none'; progressFill.style.width = '0%'; }
  }

  slider.addEventListener('mouseenter', ()=> stop());
  slider.addEventListener('mouseleave', ()=> { if(!userPaused) start(); });

  let startX = 0;
  slider.addEventListener('touchstart', e => startX = e.touches[0].clientX, {passive:true});
  slider.addEventListener('touchend', e => {
    const endX = e.changedTouches[0].clientX; const diff = endX - startX;
    if(Math.abs(diff) > 40) { if(diff < 0) next(); else prev(); }
    if(!userPaused) start();
  }, {passive:true});

  document.addEventListener('keydown', e => {
    if(document.activeElement && /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if(e.key === 'ArrowRight'){ next(); start(); }
    if(e.key === 'ArrowLeft'){ prev(); start(); }
    if(e.key === ' ') { e.preventDefault(); userPaused = !userPaused; if(userPaused) stop(); else start(); }
  });

  if(menuToggle && navMenu){
    menuToggle.addEventListener('click', ()=> {
      const open = navMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', ()=> { navMenu.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); }));
  }

  // start
  goTo(0);
  start();
})();