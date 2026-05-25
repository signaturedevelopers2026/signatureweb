/**
 * Signature Developerz - Main UI Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
  initHeaderScroll();
  initNavigationMenu();
  initTiltEffect();
  initSoundEqualizer();
  initForms();
});

/**
 * 1. Custom Trailing Cursor with Lerp
 */
function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const follower = document.getElementById('custom-cursor-follower');
  if (!cursor || !follower) return;

  const mouse = { x: 0, y: 0 };
  const cursorCoords = { x: 0, y: 0 };
  const followerCoords = { x: 0, y: 0 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Animation Loop for Cursor interpolation (ease-out trailing)
  function render() {
    // Fast cursor follow
    cursorCoords.x += (mouse.x - cursorCoords.x) * 0.25;
    cursorCoords.y += (mouse.y - cursorCoords.y) * 0.25;
    cursor.style.left = `${cursorCoords.x}px`;
    cursor.style.top = `${cursorCoords.y}px`;

    // Slow follower trail
    followerCoords.x += (mouse.x - followerCoords.x) * 0.12;
    followerCoords.y += (mouse.y - followerCoords.y) * 0.12;
    follower.style.left = `${followerCoords.x}px`;
    follower.style.top = `${followerCoords.y}px`;

    requestAnimationFrame(render);
  }
  render();

  // Hover states
  const interactives = document.querySelectorAll('.interactive');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hover-interactive');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hover-interactive');
    });
  });

  // Drag states
  const dragInteractives = document.querySelectorAll('.drag-interactive');
  dragInteractives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hover-interactive', 'hover-drag');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hover-interactive', 'hover-drag');
    });
  });
}

/**
 * 2. Header scroll styling
 */
function initHeaderScroll() {
  const header = document.getElementById('global-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/**
 * 3. Navigation Menu Overlay
 */
function initNavigationMenu() {
  const toggleBtn = document.getElementById('menu-toggle-btn');
  const overlay = document.getElementById('nav-overlay');
  const menuText = document.getElementById('menu-btn-text');
  const burgerLine1 = document.getElementById('burger-line-1');
  const burgerLine2 = document.getElementById('burger-line-2');
  const navLinks = document.querySelectorAll('.nav-link-item');

  if (!toggleBtn || !overlay) return;

  let isOpen = false;

  function toggleMenu() {
    isOpen = !isOpen;
    overlay.classList.toggle('open', isOpen);
    toggleBtn.setAttribute('aria-expanded', isOpen);
    overlay.setAttribute('aria-hidden', !isOpen);

    if (isOpen) {
      menuText.textContent = 'Close';
      burgerLine1.style.transform = 'translateY(3px) rotate(45deg)';
      burgerLine2.style.transform = 'translateY(-4px) rotate(-45deg)';
      document.body.style.overflow = 'hidden'; // Lock background scrolling
    } else {
      menuText.textContent = 'Menu';
      burgerLine1.style.transform = 'none';
      burgerLine2.style.transform = 'none';
      document.body.style.overflow = '';
    }
  }

  toggleBtn.addEventListener('click', toggleMenu);

  // Close menu when a link is clicked
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (isOpen) toggleMenu();
    });
  });
}

/**
 * 4. 3D Card Tilt Effect
 */
function initTiltEffect() {
  const cards = document.querySelectorAll('.tilt-interactive');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x coordinate inside element
      const y = e.clientY - rect.top;  // y coordinate inside element

      // Set CSS variables for spotlight glow
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      // Calculate tilt percentages (-10 to 10 degrees)
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -8; // Rotates around X-axis (tilts up/down)
      const rotateY = ((x - centerX) / centerX) * 8;   // Rotates around Y-axis (tilts left/right)

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      // Smoothly reset transformations
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
  });
}

/**
 * 5. Audio Ambience Synthesizer & Equalizer Controls
 */
function initSoundEqualizer() {
  const soundBtn = document.getElementById('sound-control');
  if (!soundBtn) return;

  let audioCtx = null;
  let oscillator = null;
  let gainNode = null;
  let isPlaying = false;
  let intervalId = null;

  // Tiny ambient synth sequencer using Web Audio API
  function playAmbientSounds() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();

    oscillator.type = 'triangle'; // Smooth mellow sound
    oscillator.frequency.setValueAtTime(220, audioCtx.currentTime); // A3 note

    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 1.5); // Very soft background volume

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();

    // Soft melody loop
    const chords = [220, 277.18, 329.63, 440, 329.63]; // A major arpeggio
    let index = 0;
    intervalId = setInterval(() => {
      if (oscillator && audioCtx) {
        index = (index + 1) % chords.length;
        oscillator.frequency.exponentialRampToValueAtTime(chords[index], audioCtx.currentTime + 0.8);
      }
    }, 3000);
  }

  function stopAmbientSounds() {
    if (gainNode && audioCtx) {
      gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
      setTimeout(() => {
        if (oscillator) {
          oscillator.stop();
          oscillator.disconnect();
          oscillator = null;
        }
        if (gainNode) {
          gainNode.disconnect();
          gainNode = null;
        }
      }, 600);
    }
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  soundBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    soundBtn.classList.toggle('playing', isPlaying);

    if (isPlaying) {
      try {
        playAmbientSounds();
      } catch (err) {
        console.error('Audio initialization failed:', err);
      }
    } else {
      stopAmbientSounds();
    }
  });
}

/**
 * 6. Forms handling
 */
function initForms() {
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status-msg');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Show submitting state
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const submitText = submitBtn.querySelector('span');
      const originalText = submitText.textContent;
      submitText.textContent = 'Sending...';
      submitBtn.disabled = true;

      // Simulate API submit response
      setTimeout(() => {
        formStatus.textContent = 'Thank you! Joel Thomas and the Signature team will get in touch shortly.';
        formStatus.className = 'form-status success';
        contactForm.reset();
        
        // Reset label layouts by blurring inputs
        contactForm.querySelectorAll('.form-input').forEach(input => input.blur());

        submitText.textContent = originalText;
        submitBtn.disabled = false;

        // Auto hide message after 6 seconds
        setTimeout(() => {
          formStatus.style.display = 'none';
        }, 6000);
      }, 1500);
    });
  }

  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('newsletter-email');
      const originalPlaceholder = emailInput.placeholder;

      emailInput.value = '';
      emailInput.placeholder = 'Subscribed successfully!';
      emailInput.disabled = true;

      setTimeout(() => {
        emailInput.placeholder = originalPlaceholder;
        emailInput.disabled = false;
      }, 4000);
    });
  }
}
