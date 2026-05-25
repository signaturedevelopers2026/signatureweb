/**
 * Signature Developerz - Background Particle Canvas
 * Renders an interactive constellation web that responds to mouse actions.
 */

(function () {
  const canvas = document.getElementById('canvas-background');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const particles = [];
  const properties = {
    bgColor: '#070707',
    particleColor: 'rgba(255, 255, 255, 0.25)',
    lineColor: 'rgba(255, 255, 255, 0.04)',
    activeLineColor: 'rgba(255, 255, 255, 0.08)',
    particleRadius: 1.5,
    particleCount: calculateParticleCount(),
    maxVelocity: 0.5,
    lineLength: 120,
    mouseRadius: 180
  };

  const mouse = {
    x: null,
    y: null,
    targetX: null,
    targetY: null
  };

  function calculateParticleCount() {
    const area = window.innerWidth * window.innerHeight;
    // Target roughly 1 particle per 10,000 pixels, capped between 40 and 120
    return Math.min(Math.max(Math.floor(area / 11000), 40), 130);
  }

  window.addEventListener('resize', function () {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    properties.particleCount = calculateParticleCount();
    initParticles();
  });

  window.addEventListener('mousemove', function (e) {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  });

  window.addEventListener('mouseleave', function () {
    mouse.targetX = null;
    mouse.targetY = null;
  });

  // Splash on click
  window.addEventListener('click', function (e) {
    if (mouse.x !== null && mouse.y !== null) {
      createExplosion(e.clientX, e.clientY);
    }
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.velocityX = (Math.random() * 2 - 1) * properties.maxVelocity;
      this.velocityY = (Math.random() * 2 - 1) * properties.maxVelocity;
      this.baseRadius = Math.random() * properties.particleRadius + 0.5;
      this.radius = this.baseRadius;
      this.alpha = Math.random() * 0.5 + 0.2;
      this.isSplash = false;
      this.life = 1.0;
      this.decay = Math.random() * 0.02 + 0.01;
    }

    update() {
      if (this.isSplash) {
        this.x += this.velocityX * 3;
        this.y += this.velocityY * 3;
        this.life -= this.decay;
        this.alpha = this.life;
        return;
      }

      // Normal movement
      this.x += this.velocityX;
      this.y += this.velocityY;

      // Bounce boundaries
      if (this.x < 0 || this.x > width) this.velocityX *= -1;
      if (this.y < 0 || this.y > height) this.velocityY *= -1;

      // Mouse magnet interaction
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < properties.mouseRadius) {
          const force = (properties.mouseRadius - distance) / properties.mouseRadius;
          // Pull gently toward mouse
          this.x -= (dx / distance) * force * 0.6;
          this.y -= (dy / distance) * force * 0.6;
          this.radius = this.baseRadius + force * 2;
        } else {
          // Shrink back to base size
          if (this.radius > this.baseRadius) {
            this.radius -= 0.1;
          }
        }
      } else {
        if (this.radius > this.baseRadius) {
          this.radius -= 0.1;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
      ctx.fill();
    }
  }

  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < properties.particleCount; i++) {
      particles.push(new Particle());
    }
  }

  function createExplosion(x, y) {
    const numParticles = 8;
    for (let i = 0; i < numParticles; i++) {
      const p = new Particle();
      p.x = x;
      p.y = y;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 2 + 1;
      p.velocityX = Math.cos(angle) * speed;
      p.velocityY = Math.sin(angle) * speed;
      p.isSplash = true;
      p.radius = Math.random() * 2 + 1;
      particles.push(p);
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      if (p1.isSplash && p1.life <= 0) continue;

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        if (p2.isSplash && p2.life <= 0) continue;

        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < properties.lineLength) {
          const alpha = (properties.lineLength - distance) / properties.lineLength * 0.15;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }

      // Draw line from particle to mouse
      if (mouse.x !== null && mouse.y !== null && !p1.isSplash) {
        const dx = p1.x - mouse.x;
        const dy = p1.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < properties.mouseRadius) {
          const alpha = (properties.mouseRadius - distance) / properties.mouseRadius * 0.25;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Smooth mouse coordinates interpolation
    if (mouse.targetX !== null) {
      if (mouse.x === null) {
        mouse.x = mouse.targetX;
        mouse.y = mouse.targetY;
      } else {
        mouse.x += (mouse.targetX - mouse.x) * 0.12;
        mouse.y += (mouse.targetY - mouse.y) * 0.12;
      }
    } else {
      mouse.x = null;
      mouse.y = null;
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw();

      // Clean up dead splash particles
      if (p.isSplash && p.life <= 0) {
        particles.splice(i, 1);
      }
    }

    drawConnections();
    requestAnimationFrame(animate);
  }

  initParticles();
  animate();
})();
