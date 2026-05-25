/**
 * Signature Developerz - Hero Section 3D Grid Wave Terrain
 * Renders an interactive 3D digital wave landscape that reacts to mouse coordinates.
 */

(function () {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const heroSection = document.getElementById('hero');
  
  let width = (canvas.width = canvas.offsetWidth);
  let height = (canvas.height = canvas.offsetHeight);

  // Grid Configuration
  const rows = 20;
  const cols = 20;
  const spacing = 45; // Spacing between grid points
  const perspective = 350;
  
  // Base Rotations (tilted downward to view grid plane)
  const baseAngleX = 1.1; // Radian tilt
  const baseAngleY = 0.4;
  
  let rotX = 0;
  let rotY = 0;
  let targetRotX = 0;
  let targetRotY = 0;
  let time = 0;

  // Track mouse coordinates
  let mouse = { x: width / 2, y: height / 2 };

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  });

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;

    // Tilt grid based on mouse position relative to center
    targetRotY = (mouse.x - width / 2) * 0.0006;
    targetRotX = (mouse.y - height / 2) * -0.0006;
  });

  heroSection.addEventListener('mouseleave', () => {
    targetRotX = 0;
    targetRotY = 0;
  });

  // 3D Point projection holder
  class GridPoint {
    constructor(r, c) {
      this.r = r;
      this.c = c;
      
      // Local 3D Coordinates
      this.lx = (c - cols / 2) * spacing;
      this.ly = 0; // Height (will be updated dynamically by sine waves)
      this.lz = (r - rows / 2) * spacing; // Depth plane
      
      // Projected Coordinates
      this.px = 0;
      this.py = 0;
      this.pz = 0; // Rotated Z for depth sorting
    }

    update(angleX, angleY) {
      // Calculate concentric wave ripple
      const distance = Math.sqrt(this.lx * this.lx + this.lz * this.lz);
      // Math.sin creates ripple propagation, time adds motion, amplitude of height is 40px
      this.ly = Math.sin(distance * 0.015 - time) * 45;

      // Rotate around Y-axis (horizontal tilt)
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const x1 = this.lx * cosY - this.lz * sinY;
      const z1 = this.lx * sinY + this.lz * cosY;

      // Rotate around X-axis (vertical layout tilt)
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const y2 = this.ly * cosX - z1 * sinX;
      const z2 = this.ly * sinX + z1 * cosX;

      this.pz = z2;

      // Project onto 2D
      const scale = perspective / (perspective + z2);
      this.px = x1 * scale + width / 2;
      this.py = y2 * scale + height / 2 + 50; // Shift down slightly for alignment
    }
  }

  // Pre-instantiate the 2D grid matrix
  const grid = [];
  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
      grid[r][c] = new GridPoint(r, c);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Increment wave timer
    time += 0.035;

    // Smoothly ease cursor tilt target
    rotX += (targetRotX - rotX) * 0.06;
    rotY += (targetRotY - rotY) * 0.06;

    const angleX = baseAngleX + rotX;
    const angleY = baseAngleY + rotY + Math.sin(time * 0.08) * 0.05; // Soft ambient yaw drift

    // Update all points inside grid matrix
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        grid[r][c].update(angleX, angleY);
      }
    }

    // Draw Grid connections
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p1 = grid[r][c];

        // Volumetric depth queue (Z ranges roughly from -300 to +300)
        // Adjust alpha so that items further away (larger pz) fade out
        const depthAlpha = Math.max(0.01, Math.min(0.25, (300 - p1.pz) / 500));

        // Connect to right neighbor
        if (c < cols - 1) {
          const p2 = grid[r][c + 1];
          ctx.beginPath();
          ctx.moveTo(p1.px, p1.py);
          ctx.lineTo(p2.px, p2.py);
          ctx.strokeStyle = `rgba(255, 255, 255, ${depthAlpha * 0.65})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // Connect to bottom neighbor
        if (r < rows - 1) {
          const p2 = grid[r + 1][c];
          ctx.beginPath();
          ctx.moveTo(p1.px, p1.py);
          ctx.lineTo(p2.px, p2.py);
          ctx.strokeStyle = `rgba(255, 255, 255, ${depthAlpha * 0.65})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // Draw node vertex
        ctx.beginPath();
        ctx.arc(p1.px, p1.py, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${depthAlpha + 0.15})`;
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  draw();
})();
