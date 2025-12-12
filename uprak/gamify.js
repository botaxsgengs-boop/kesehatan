/* Gamify - Simple Quiz Manager */
(function(){
  'use strict';

  class GamifyManager {
    constructor() {
      this.LS_KEY = 'gh_gamify_state_v3';
      this.DEFAULT = { points:0, xp:0, level:1, badges:['starter'], quizStats:{correct:0,total:0,streak:0} };
      
      this.QUESTIONS = [
        { id:'q1', category:'🥗 Nutrisi', question:'Vitamin apa yang membantu penyerapan kalsium?', options:['Vitamin A','Vitamin B','Vitamin C','Vitamin D'], answer:3, points:100, explanation:'Vitamin D membantu tubuh menyerap kalsium untuk tulang yang kuat.', difficulty:'easy' },
        { id:'q2', category:'🥗 Nutrisi', question:'Berapa banyak air yang harus Anda minum setiap hari?', options:['1-2 liter','2-3 liter','4-5 liter','6-8 liter'], answer:3, points:150, explanation:'Konsumsi air 6-8 gelas (±2 liter) sehari sangat penting untuk kesehatan.', difficulty:'easy' },
        { id:'q3', category:'🥗 Nutrisi', question:'Zat gizi apa yang paling penting untuk pertumbuhan otot?', options:['Karbohidrat','Protein','Lemak','Mineral'], answer:1, points:100, explanation:'Protein adalah nutrisi esensial untuk membangun dan memperbaiki jaringan otot.', difficulty:'easy' },
        { id:'q4', category:'🧠 Mental', question:'Cara terbaik mengatasi stress adalah?', options:['Menyimpannya sendiri','Olahraga & relaksasi','Menghindari orang','Tidur terus'], answer:1, points:120, explanation:'Olahraga, meditasi, dan berbagi dengan orang terdekat efektif mengurangi stress.', difficulty:'medium' },
        { id:'q5', category:'🧠 Mental', question:'Berapa durasi tidur ideal untuk orang dewasa?', options:['4-5 jam','6-7 jam','7-9 jam','10+ jam'], answer:2, points:100, explanation:'7-9 jam tidur berkualitas per malam direkomendasikan untuk dewasa.', difficulty:'easy' },
        { id:'q6', category:'🧠 Mental', question:'Apa manfaat meditasi untuk kesehatan mental?', options:['Menghilang stres','Meningkatkan fokus','Stabilisasi emosi','Semua benar'], answer:3, points:150, explanation:'Meditasi membantu mengurangi stress, meningkatkan konsentrasi, dan menyeimbangkan emosi.', difficulty:'medium' },
        { id:'q7', category:'🛡️ Pencegahan', question:'Cara terbaik mencegah infeksi bakteri?', options:['Berbagi barang pribadi','Mencuci tangan secara teratur','Tidak vaksin','Makan gula lebih banyak'], answer:1, points:100, explanation:'Mencuci tangan secara teratur adalah cara paling efektif mencegah penularan penyakit.', difficulty:'easy' },
        { id:'q8', category:'🛡️ Pencegahan', question:'Vaksinasi memberikan manfaat apa?', options:['Kekebalan terhadap penyakit','Bikin tubuh lemah','Hanya untuk anak-anak','Tidak ada manfaatnya'], answer:0, points:120, explanation:'Vaksinasi membantu tubuh membangun kekebalan terhadap penyakit berbahaya.', difficulty:'easy' },
        { id:'q9', category:'🛡️ Pencegahan', question:'Penyakit apa yang bisa dicegah dengan diet sehat?', options:['Diabetes tipe 2','Hipertensi','Penyakit jantung','Semua di atas'], answer:3, points:150, explanation:'Diet sehat dapat mencegah diabetes, hipertensi, dan penyakit jantung.', difficulty:'medium' },
        { id:'q10', category:'💪 Olahraga', question:'Berapa lama waktu olahraga minimal per minggu?', options:['30 menit','60 menit','150 menit','300 menit'], answer:2, points:130, explanation:'WHO merekomendasikan minimal 150 menit aktivitas fisik sedang per minggu.', difficulty:'medium' },
        { id:'q11', category:'💪 Olahraga', question:'Apa manfaat olahraga teratur?', options:['Menguatkan tulang','Meningkatkan stamina','Menjaga berat badan sehat','Semua benar'], answer:3, points:140, explanation:'Olahraga teratur memiliki manfaat fisik dan mental yang luar biasa.', difficulty:'easy' },
        { id:'q12', category:'💪 Olahraga', question:'Jenis olahraga apa yang paling baik untuk pemula?', options:['Angkat beban berat','Jalan kaki atau berenang','Marathon','Tinju profesional'], answer:1, points:110, explanation:'Jalan kaki dan berenang adalah olahraga low-impact yang aman untuk pemula.', difficulty:'easy' },
        { id:'q13', category:'✨ Kulit', question:'Apa penyebab utama jerawat?', options:['Cokelat','Minyak berlebih & bakteri','Cuaca panas','Stres saja'], answer:1, points:110, explanation:'Jerawat terjadi akibat pori-pori tersumbat oleh minyak dan bakteri.', difficulty:'medium' },
        { id:'q14', category:'✨ Kulit', question:'Berapa SPF minimal untuk sunscreen?', options:['SPF 10','SPF 15','SPF 30','SPF 50'], answer:2, points:120, explanation:'SPF 30 atau lebih dapat melindungi dari 97% sinar UVB berbahaya.', difficulty:'medium' },
        { id:'q15', category:'❤️ Jantung', question:'Apa tekanan darah normal untuk orang dewasa?', options:['100/60','120/80','140/90','160/100'], answer:1, points:130, explanation:'Tekanan darah normal adalah sekitar 120/80 mmHg.', difficulty:'medium' },
      ];

      this.currentIndex = 0;
      this.selected = -1;
      this.initDom();
      this.init();
    }

    initDom(){
      this.btnOpen = document.getElementById('gh-open-quiz');
      this.quizModal = document.getElementById('gh-quiz-modal');
      this.qTitle = document.getElementById('gh-quiz-title');
      this.qText = document.getElementById('gh-quiz-question');
      this.qOptions = document.getElementById('gh-quiz-options');
      this.qSubmit = document.getElementById('gh-quiz-submit');
      this.qClose = document.getElementById('gh-quiz-close');
      this.qSkip = document.getElementById('gh-quiz-skip');
      this.qFeedback = document.getElementById('gh-quiz-feedback');
      this.toastEl = document.getElementById('gh-toast');

      this.elPoints = document.getElementById('gh-points');
      this.elLevel = document.getElementById('gh-level');
      this.elXp = document.getElementById('gh-xp');
      this.elProgressPct = document.getElementById('gh-progress-pct');

      console.log('✅ DOM initialized:', {
        btnOpen: !!this.btnOpen,
        quizModal: !!this.quizModal,
        qText: !!this.qText
      });
    }

    loadState(){ 
      try { 
        return JSON.parse(localStorage.getItem(this.LS_KEY)) || {...this.DEFAULT}; 
      } catch(e){ 
        return {...this.DEFAULT}; 
      } 
    }

    saveState(s){ 
      try{ 
        localStorage.setItem(this.LS_KEY, JSON.stringify(s)); 
      } catch(e){ 
        console.warn('Save state error:', e); 
      } 
    }

    fmt(n){ 
      return new Intl.NumberFormat('id-ID').format(n); 
    }

    toast(msg, ms=1400){ 
      if(!this.toastEl) return; 
      this.toastEl.textContent = msg; 
      this.toastEl.style.display = 'flex'; 
      this.toastEl.setAttribute('aria-hidden', 'false'); 
      setTimeout(() => { 
        this.toastEl.style.display = 'none'; 
        this.toastEl.setAttribute('aria-hidden', 'true'); 
      }, ms); 
    }

    confetti(count=8){
      for(let i=0; i<count; i++){
        const c = document.createElement('div'); 
        c.className = 'gconfetti'; 
        c.textContent = ['🎉','✨','🏆','💠','⭐'][Math.floor(Math.random()*5)];
        c.style.left = `${10 + Math.random()*80}vw`; 
        c.style.top = `${10 + Math.random()*50}vh`;
        document.body.appendChild(c);
        requestAnimationFrame(() => c.classList.add('show'));
        setTimeout(() => c.remove(), 2200);
      }
    }

    updateUI(state){
      if(this.elPoints) this.elPoints.textContent = this.fmt(state.points);
      if(this.elLevel) this.elLevel.textContent = `Level ${state.level}`;
      if(this.elXp){
        const xp = Math.max(0, Math.min(100, state.xp || 0));
        this.elXp.style.width = `${xp}%`;
        this.elXp.setAttribute('aria-valuenow', String(xp));
        if(this.elProgressPct) this.elProgressPct.textContent = `${xp}%`;
      }
    }

    awardPoints(state, pts, reason){
      pts = Math.max(0, Math.round(pts));
      state.points = (state.points || 0) + pts;
      state.xp = (state.xp || 0) + Math.round(pts * 0.08);
      
      if(state.xp >= 100){ 
        state.level = (state.level || 1) + 1; 
        state.xp -= 100; 
        this.confetti(16); 
        this.toast(`🎊 Level Up! Sekarang Level ${state.level}`, 2200); 
      }

      state.quizStats = state.quizStats || {correct:0, total:0, streak:0};
      if((state.quizStats.streak || 0) >= 3 && !state.badges.includes('streak')){ 
        state.badges.push('streak'); 
        this.toast('🔥 Lencana Streak diperoleh!', 1600); 
      }

      this.saveState(state);
      this.updateUI(state);
    }

    openQuiz(){
      console.log('🎮 Opening quiz...');
      this.currentIndex = Math.floor(Math.random() * this.QUESTIONS.length);
      this.selected = -1;
      this.qFeedback.style.display = 'none';
      this.renderQuestion();
      this.showModal();
    }

    showModal(){
      if(!this.quizModal) return;
      this.quizModal.setAttribute('aria-hidden', 'false');
      this.quizModal.style.display = 'flex';
      console.log('✅ Modal shown');
    }

    hideModal(){
      if(!this.quizModal) return;
      this.quizModal.setAttribute('aria-hidden', 'true');
      this.quizModal.style.display = 'none';
    }

    renderQuestion(){
      const q = this.QUESTIONS[this.currentIndex]; 
      if(!q) return;
      
      const total = this.QUESTIONS.length;
      const progress = Math.round(((this.currentIndex + 1) / total) * 100);
      
      let diffColor = '#10b981';
      if(q.difficulty === 'medium') diffColor = '#f59e0b';
      if(q.difficulty === 'hard') diffColor = '#ef4444';
      
      this.qTitle.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span>${q.category} #${this.currentIndex+1}/${total}</span>
          <span style="font-size:11px; background:${diffColor}; color:#fff; padding:4px 8px; border-radius:6px; font-weight:700;">${q.difficulty.toUpperCase()}</span>
        </div>
        <div style="width:100%; height:4px; background:rgba(0,0,0,0.1); border-radius:2px; overflow:hidden;">
          <div style="width:${progress}%; height:100%; background:linear-gradient(90deg, var(--green-3), var(--green-1));"></div>
        </div>
      `;
      
      this.qText.textContent = q.question;
      this.qOptions.innerHTML = '';
      
      q.options.forEach((opt, i) => {
        const li = document.createElement('li'); 
        li.className = 'quiz-option'; 
        li.dataset.index = i;
        li.innerHTML = `
          <span class="opt-radio"></span>
          <span class="opt-label">${String.fromCharCode(65 + i)}.</span>
          <span class="opt-text">${opt}</span>
        `;
        li.addEventListener('click', () => this.selectOption(i));
        this.qOptions.appendChild(li);
      });
      
      this.selected = -1; 
      this.qSubmit.disabled = true;
    }

    selectOption(i){ 
      this.selected = i; 
      this.qOptions.querySelectorAll('.quiz-option').forEach((el, idx) => {
        el.classList.toggle('selected', idx === i);
      }); 
      this.qSubmit.disabled = false; 
    }

    submitAnswer(){
      const q = this.QUESTIONS[this.currentIndex];
      const state = this.loadState();
      
      if(this.selected === -1) {
        this.toast('⚠️ Pilih jawaban!');
        return;
      }
      
      const correct = this.selected === q.answer;

      this.qOptions.querySelectorAll('.quiz-option').forEach((el, idx) => {
        el.classList.remove('selected'); 
        if(idx === q.answer) el.classList.add('correct'); 
        else if(idx === this.selected && !correct) el.classList.add('incorrect');
        el.style.pointerEvents = 'none';
      });

      state.quizStats = state.quizStats || {correct:0, total:0, streak:0};
      state.quizStats.total++;
      
      if(correct){
        state.quizStats.correct++;
        state.quizStats.streak = (state.quizStats.streak || 0) + 1;
        this.awardPoints(state, q.points, `✓ ${q.category}`);
        
        this.qFeedback.style.display = 'block';
        this.qFeedback.style.background = 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(5,150,104,0.08))';
        this.qFeedback.style.borderLeft = '4px solid #10b981';
        this.qFeedback.style.color = '#065f46';
        this.qFeedback.innerHTML = `<strong>✓ Benar!</strong> +${q.points} poin<br><small>${q.explanation}</small>`;
      } else {
        state.quizStats.streak = 0;
        this.saveState(state);
        this.toast('❌ Salah');
        
        this.qFeedback.style.display = 'block';
        this.qFeedback.style.background = 'linear-gradient(135deg, rgba(239,68,68,0.12), rgba(220,38,38,0.08))';
        this.qFeedback.style.borderLeft = '4px solid #ef4444';
        this.qFeedback.style.color = '#7f1d1d';
        this.qFeedback.innerHTML = `<strong>❌ Salah</strong><br><small>Benar: <strong>${q.options[q.answer]}</strong></small><br><small style="margin-top:6px; display:block;">${q.explanation}</small>`;
      }
      
      this.qSubmit.disabled = true;
      this.qSkip.disabled = true;
      
      setTimeout(() => { 
        this.currentIndex = Math.floor(Math.random() * this.QUESTIONS.length);
        this.selected = -1;
        this.qFeedback.style.display = 'none';
        this.qSkip.disabled = false;
        this.renderQuestion(); 
      }, 2200);
    }

    skipQuestion(){ 
      const q = this.QUESTIONS[this.currentIndex];
      this.qOptions.querySelectorAll('.quiz-option').forEach(el => el.style.pointerEvents = 'none');
      
      this.qFeedback.style.display = 'block';
      this.qFeedback.style.background = 'rgba(107,114,128,0.1)';
      this.qFeedback.style.borderLeft = '4px solid #6b7280';
      this.qFeedback.style.color = '#374151';
      this.qFeedback.innerHTML = `<strong>⏭️ Dilewati</strong><br><small>Jawaban: <strong>${q.options[q.answer]}</strong></small>`;
      
      this.qSubmit.disabled = true;
      this.qSkip.disabled = true;
      
      setTimeout(() => {
        this.currentIndex = Math.floor(Math.random() * this.QUESTIONS.length);
        this.selected = -1;
        this.qFeedback.style.display = 'none';
        this.qSkip.disabled = false;
        this.renderQuestion();
      }, 1800);
    }

    bind(){
      if(this.btnOpen){
        this.btnOpen.addEventListener('click', (e) => {
          e.preventDefault();
          this.openQuiz();
        });
      }

      if(this.qClose){
        this.qClose.addEventListener('click', () => this.hideModal());
      }

      if(this.qSkip){
        this.qSkip.addEventListener('click', () => this.skipQuestion());
      }

      if(this.qSubmit){
        this.qSubmit.addEventListener('click', () => this.submitAnswer());
      }

      if(this.quizModal){
        this.quizModal.addEventListener('click', (e) => {
          if(e.target === this.quizModal) this.hideModal();
        });
      }
    }

    init(){
      const s = this.loadState();
      this.updateUI(s);
      this.bind();
      console.log('✅ GamifyManager ready');
    }
  }

  // Wait for DOM
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', () => {
      window.Gamify = new GamifyManager();
    });
  } else {
    window.Gamify = new GamifyManager();
  }

})();