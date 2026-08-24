/**
 * Cute Bouquet, Animated Letter & Video Modal
 * Interactive Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. SOUND EFFECTS (Web Audio API)
  // ==========================================
  let soundEnabled = true;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSparkleSound(type = 'chime') {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;
      
      if (type === 'chime') {
        // Pentatonic magical chime chord
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, index) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + index * 0.06);

          gain.gain.setValueAtTime(0.0001, now + index * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.12, now + index * 0.06 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.06 + 0.8);

          osc.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start(now + index * 0.06);
          osc.stop(now + index * 0.06 + 0.85);
        });
      } else if (type === 'pop') {
        // Soft cute pop / blossom sound
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.16);
      }
    } catch (e) {
      console.warn('Audio effect error:', e);
    }
  }

  // Sound toggle button
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundText = soundToggleBtn ? soundToggleBtn.querySelector('.sound-text') : null;
  const soundIcon = soundToggleBtn ? soundToggleBtn.querySelector('.sound-icon') : null;

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      soundEnabled = !soundEnabled;
      if (soundText) soundText.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
      if (soundIcon) soundIcon.textContent = soundEnabled ? '✨' : '🔇';
      if (soundEnabled) playSparkleSound('pop');
    });
  }

  // ==========================================
  // 2. AMBIENT FALLING PETALS CANVAS
  // ==========================================
  const canvas = document.getElementById('petalsCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let particles = [];
  const particleCount = 38;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Petal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      if (!canvas) return;
      this.x = Math.random() * canvas.width;
      this.y = initial ? Math.random() * canvas.height : -30;
      this.size = Math.random() * 12 + 8;
      this.speedY = Math.random() * 1.2 + 0.8;
      this.speedX = Math.random() * 0.8 - 0.4;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.03;
      this.sway = Math.random() * Math.PI * 2;
      this.swaySpeed = Math.random() * 0.02 + 0.01;
      this.opacity = Math.random() * 0.45 + 0.35;
      
      const rand = Math.random();
      if (rand < 0.55) {
        this.type = 'sakura';
        this.color = `rgba(255, 182, 193, ${this.opacity})`;
      } else if (rand < 0.85) {
        this.type = 'rose';
        this.color = `rgba(255, 117, 143, ${this.opacity})`;
      } else {
        this.type = 'heart';
        this.color = `rgba(255, 77, 109, ${this.opacity * 0.8})`;
      }
    }

    update() {
      if (!canvas) return;
      this.y += this.speedY;
      this.sway += this.swaySpeed;
      this.x += this.speedX + Math.sin(this.sway) * 0.6;
      this.rotation += this.rotSpeed;

      if (this.y > canvas.height + 30 || this.x < -30 || this.x > canvas.width + 30) {
        this.reset(false);
      }
    }

    draw() {
      if (!ctx) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);

      if (this.type === 'heart') {
        ctx.fillStyle = this.color;
        const s = this.size * 0.5;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.3);
        ctx.bezierCurveTo(-s, -s * 0.6, -s * 1.2, s * 0.5, 0, s * 1.2);
        ctx.bezierCurveTo(s * 1.2, s * 0.5, s, -s * 0.6, 0, s * 0.3);
        ctx.fill();
      } else {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -this.size);
        ctx.quadraticCurveTo(this.size * 0.7, -this.size * 0.3, this.size * 0.3, this.size);
        ctx.quadraticCurveTo(0, this.size * 0.6, -this.size * 0.3, this.size);
        ctx.quadraticCurveTo(-this.size * 0.7, -this.size * 0.3, 0, -this.size);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  if (canvas && ctx) {
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Petal());
    }

    function animatePetals() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animatePetals);
    }
    animatePetals();
  }

  // ==========================================
  // 3. BURST PARTICLES GENERATOR
  // ==========================================
  const sparkleContainer = document.getElementById('sparkleParticles');
  const emojis = ['🌸', '✨', '💖', '💕', '🌷', '🎀', '💌', '🌹'];

  function spawnBurstParticles(x, y, count = 20) {
    if (!sparkleContainer) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'burst-particle';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const distance = Math.random() * 110 + 50;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      const txEnd = tx * 1.4;
      const tyEnd = ty * 1.4 + 40;
      const rot = Math.random() * 60 - 30;
      const rotEnd = rot + (Math.random() * 180 - 90);

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty('--tx', `${tx}px`);
      el.style.setProperty('--ty', `${ty}px`);
      el.style.setProperty('--tx-end', `${txEnd}px`);
      el.style.setProperty('--ty-end', `${tyEnd}px`);
      el.style.setProperty('--rot', `${rot}deg`);
      el.style.setProperty('--rot-end', `${rotEnd}deg`);

      sparkleContainer.appendChild(el);

      setTimeout(() => {
        el.remove();
      }, 1200);
    }
  }

  // ==========================================
  // 4. MODAL SYSTEM (Letter & Video)
  // ==========================================
  const letterModal = document.getElementById('letterModal');
  const videoModal = document.getElementById('videoModal');
  const closeLetterModalBtn = document.getElementById('closeLetterModalBtn');
  const closeVideoModalBtn = document.getElementById('closeVideoModalBtn');
  const letterBackdrop = document.getElementById('letterBackdrop');
  const videoBackdrop = document.getElementById('videoBackdrop');

  const interactiveEnvelope = document.getElementById('interactiveEnvelope');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const envelopeTopFlap = document.getElementById('envelopeTopFlap');
  const btnLetterAction1 = document.getElementById('btnLetterAction1');
  const btnLetterAction2 = document.getElementById('btnLetterAction2');
  const btnBackToLetter = document.getElementById('btnBackToLetter');

  function updateEnvelopeButtonText(isOpen) {
    if (btnLetterAction1) {
      const textSpan = btnLetterAction1.querySelector('.btn-text');
      if (textSpan) {
        textSpan.textContent = isOpen ? 'Close Letter' : 'Open Letter';
      }
    }
  }

  function toggleEnvelopeState() {
    initAudio();
    if (!interactiveEnvelope) return;
    
    const willOpen = !interactiveEnvelope.classList.contains('is-open');
    interactiveEnvelope.classList.toggle('is-open', willOpen);
    playSparkleSound(willOpen ? 'chime' : 'pop');
    updateEnvelopeButtonText(willOpen);

    // If opening, spawn cute sparkles around the seal
    if (willOpen && waxSealBtn) {
      const rect = waxSealBtn.getBoundingClientRect();
      spawnBurstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
    }
  }

  function openModal(modal) {
    initAudio();
    if (modal === letterModal) {
      closeModal(videoModal);
      letterModal.classList.add('active');
      letterModal.setAttribute('aria-hidden', 'false');
      // Keep envelope sealed initially so user gets the tactile satisfaction of opening it!
      if (interactiveEnvelope) {
        interactiveEnvelope.classList.remove('is-open');
        updateEnvelopeButtonText(false);
      }
    } else if (modal === videoModal) {
      closeModal(letterModal);
      videoModal.classList.add('active');
      videoModal.setAttribute('aria-hidden', 'false');
      playSparkleSound('pop');
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    // Pause video if open
    const videoEl = document.getElementById('specialVideo');
    if (videoEl && !videoEl.paused) {
      videoEl.pause();
    }
  }

  // ==========================================
  // 5. INTERACTIVE BOUQUET CLICK
  // ==========================================
  const bouquetStage = document.getElementById('bouquetStage');
  if (bouquetStage) {
    function handleBouquetClick(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      initAudio();
      playSparkleSound('chime');
      
      const rect = bouquetStage.getBoundingClientRect();
      const x = (e && e.clientX) ? e.clientX : (rect.left + rect.width / 2);
      const y = (e && e.clientY) ? e.clientY : (rect.top + rect.height / 2);
      
      // Emoji sparkles burst
      spawnBurstParticles(x, y, 22);

      // Open the letter modal
      setTimeout(() => {
        openModal(letterModal);
      }, 180);
    }

    bouquetStage.addEventListener('click', handleBouquetClick);
    bouquetStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleBouquetClick(e);
      }
    });
  }

  // Close buttons & backdrops
  if (closeLetterModalBtn) {
    closeLetterModalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal(letterModal);
    });
  }
  if (closeVideoModalBtn) {
    closeVideoModalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal(videoModal);
    });
  }
  if (letterBackdrop) {
    letterBackdrop.addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal(letterModal);
    });
  }
  if (videoBackdrop) {
    videoBackdrop.addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal(videoModal);
    });
  }

  // Global Escape Key to close modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(letterModal);
      closeModal(videoModal);
    }
  });

  // Envelope Wax Seal Interaction
  if (waxSealBtn) {
    waxSealBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleEnvelopeState();
    });
  }

  if (envelopeTopFlap) {
    envelopeTopFlap.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleEnvelopeState();
    });
  }

  // ==========================================
  // 6. ENVELOPE MODAL BUTTON ACTIONS
  // ==========================================
  // Button 1: Open / Close Envelope Toggle
  if (btnLetterAction1) {
    btnLetterAction1.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleEnvelopeState();
    });
  }

  // Button 2: Switch to Video Modal
  if (btnLetterAction2) {
    btnLetterAction2.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal(videoModal);
    });
  }

  // Video Modal: Button back to Letter
  if (btnBackToLetter) {
    btnBackToLetter.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal(letterModal);
    });
  }

  // ==========================================
  // 7. VIDEO PLAYER & FILE DROP/PICKER HANDLER
  // ==========================================
  const specialVideo = document.getElementById('specialVideo');
  const videoPlaceholder = document.getElementById('videoPlaceholder');
  const videoFileInput = document.getElementById('videoFileInput');
  const videoFrameWrapper = document.getElementById('videoFrameWrapper');

  function handleVideoFile(file) {
    if (!file || !file.type.startsWith('video/')) {
      alert('Please select a valid video file (such as MP4, WebM, or MOV)!');
      return;
    }

    const fileUrl = URL.createObjectURL(file);
    if (specialVideo) {
      specialVideo.src = fileUrl;
      specialVideo.load();
      specialVideo.play().catch(() => {});
      if (videoPlaceholder) {
        videoPlaceholder.classList.add('has-video');
      }
      playSparkleSound('pop');
    }
  }

  if (videoFileInput) {
    videoFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        handleVideoFile(file);
      }
    });
  }

  // Drag and drop video file directly onto player wrapper
  if (videoFrameWrapper) {
    videoFrameWrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      videoFrameWrapper.style.borderColor = 'var(--pink-400)';
      videoFrameWrapper.style.boxShadow = '0 0 25px rgba(255, 77, 109, 0.6)';
    });

    videoFrameWrapper.addEventListener('dragleave', (e) => {
      e.preventDefault();
      videoFrameWrapper.style.borderColor = 'var(--pink-100)';
      videoFrameWrapper.style.boxShadow = 'inset 0 0 20px rgba(0, 0, 0, 0.4), 0 10px 25px rgba(255, 77, 109, 0.2)';
    });

    videoFrameWrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      videoFrameWrapper.style.borderColor = 'var(--pink-100)';
      videoFrameWrapper.style.boxShadow = 'inset 0 0 20px rgba(0, 0, 0, 0.4), 0 10px 25px rgba(255, 77, 109, 0.2)';

      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleVideoFile(e.dataTransfer.files[0]);
      }
    });
  }

  // Check if default video.mp4 can be loaded
  if (specialVideo) {
    specialVideo.addEventListener('loadeddata', () => {
      if (videoPlaceholder) {
        videoPlaceholder.classList.add('has-video');
      }
    });

    specialVideo.addEventListener('error', () => {
      if (videoPlaceholder) {
        videoPlaceholder.classList.remove('has-video');
      }
    });
  }
});
