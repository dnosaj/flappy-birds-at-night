// 🌙 Flappy Birds at Night - Enhanced Game Logic
// A complete Flappy Birds implementation with dark theme, audio, particles, and power-ups

class FlappyBirdsGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    
    // Game state
    this.gameState = 'menu'; // menu, playing, gameOver
    this.score = 0;
    this.bestScore = localStorage.getItem('flappyBestScore') || 0;
    
    // Game elements
    this.bird = null;
    this.pipes = [];
    this.background = null;
    this.particles = [];
    this.powerUps = [];
    
    // Game settings - Made even easier!
    this.gravity = 0.2;        // Further reduced from 0.3 - much gentler fall
    this.jumpForce = -6;       // Slightly reduced from -7 - more controlled jump
    this.pipeSpeed = 1.5;      // Reduced from 2 - slower pipe movement
    this.pipeGap = 140;        // Increased from 120 - bigger gap between pipes
    this.pipeWidth = 50;
    this.pipeSpacing = 350;    // Increased from 300 - more spacing with wider canvas
    
    // Audio system
    this.audioContext = null;
    this.sounds = {};
    this.audioEnabled = true;
    
    // Power-up system
    this.activePowerUps = [];
    this.powerUpTimer = 0;
    
    // Animation and visual effects
    this.animationId = null;
    this.wingFlap = 0;
    this.cameraShake = 0;
    
    // Performance tracking
    this.lastFrameTime = 0;
    this.frameCount = 0;
    this.fps = 60;
    
    this.init();
  }

  init() {
    console.log('🌙 Flappy Birds at Night initialized!');
    this.setupAudio();
    this.setupElements();
    this.setupEventListeners();
    this.updateDisplay();
    this.gameLoop();
  }

  // Audio System
  setupAudio() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.createSounds();
    } catch (e) {
      console.warn('Audio not supported:', e);
      this.audioEnabled = false;
    }
  }

  createSounds() {
    // Create procedural sound effects using Web Audio API
    this.sounds = {
      jump: this.createJumpSound(),
      score: this.createScoreSound(),
      gameOver: this.createGameOverSound(),
      powerUp: this.createPowerUpSound()
    };
  }

  createJumpSound() {
    return () => {
      if (!this.audioEnabled || !this.audioContext) return;
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
      
      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.1);
    };
  }

  createScoreSound() {
    return () => {
      if (!this.audioEnabled || !this.audioContext) return;
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.3);
    };
  }

  createGameOverSound() {
    return () => {
      if (!this.audioEnabled || !this.audioContext) return;
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.5);
      
      gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.5);
    };
  }

  createPowerUpSound() {
    return () => {
      if (!this.audioEnabled || !this.audioContext) return;
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.05);
      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(1200, this.audioContext.currentTime + 0.15);
      
      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.2);
    };
  }

  playSound(soundName) {
    if (this.sounds[soundName]) {
      this.sounds[soundName]();
    }
  }

  // Particle System
  createParticle(x, y, type = 'spark') {
    const particle = {
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 1.0,
      decay: Math.random() * 0.02 + 0.02,
      size: Math.random() * 4 + 2,
      type: type,
      color: type === 'spark' ? '#ffd700' : type === 'explosion' ? '#ff6b6b' : '#00d4ff'
    };
    
    this.particles.push(particle);
  }

  createExplosion(x, y, count = 15) {
    for (let i = 0; i < count; i++) {
      this.createParticle(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 20, 'explosion');
    }
    this.cameraShake = 10;
  }

  createScoreEffect(x, y) {
    for (let i = 0; i < 8; i++) {
      this.createParticle(x, y, 'score');
    }
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.2; // gravity
      particle.life -= particle.decay;
      
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  renderParticles() {
    this.particles.forEach(particle => {
      this.ctx.save();
      this.ctx.globalAlpha = particle.life;
      this.ctx.fillStyle = particle.color;
      this.ctx.shadowColor = particle.color;
      this.ctx.shadowBlur = particle.size * 2;
      
      if (particle.type === 'spark' || particle.type === 'score') {
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (particle.type === 'explosion') {
        this.ctx.fillRect(particle.x - particle.size/2, particle.y - particle.size/2, 
                         particle.size * particle.life, particle.size * particle.life);
      }
      
      this.ctx.restore();
    });
  }

  // Power-up System
  createPowerUp() {
    const types = ['shield', 'slowMotion', 'doubleScore'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    this.powerUps.push({
      x: this.canvas.width,
      y: Math.random() * (this.canvas.height - 200) + 100,
      width: 30,
      height: 30,
      type: type,
      collected: false,
      pulse: 0
    });
  }

  updatePowerUps() {
    if (this.gameState !== 'playing') return;

    // Move power-ups
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];
      powerUp.x -= this.pipeSpeed * 0.8;
      powerUp.pulse += 0.1;

      // Remove off-screen power-ups
      if (powerUp.x + powerUp.width < 0) {
        this.powerUps.splice(i, 1);
        continue;
      }

      // Check collision with bird
      if (this.checkPowerUpCollision(powerUp)) {
        this.collectPowerUp(powerUp);
        this.powerUps.splice(i, 1);
      }
    }

    // Spawn new power-ups occasionally
    this.powerUpTimer++;
    if (this.powerUpTimer > 1000 && Math.random() < 0.002) {
      this.createPowerUp();
      this.powerUpTimer = 0;
    }

    // Update active power-ups
    for (let i = this.activePowerUps.length - 1; i >= 0; i--) {
      const activePowerUp = this.activePowerUps[i];
      activePowerUp.duration--;
      
      if (activePowerUp.duration <= 0) {
        this.deactivatePowerUp(activePowerUp);
        this.activePowerUps.splice(i, 1);
      }
    }
  }

  checkPowerUpCollision(powerUp) {
    return this.bird.x < powerUp.x + powerUp.width &&
           this.bird.x + this.bird.width > powerUp.x &&
           this.bird.y < powerUp.y + powerUp.height &&
           this.bird.y + this.bird.height > powerUp.y;
  }

  collectPowerUp(powerUp) {
    this.playSound('powerUp');
    this.createScoreEffect(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2);
    
    const activePowerUp = {
      type: powerUp.type,
      duration: 300, // 5 seconds at 60fps
      originalValues: {}
    };

    switch (powerUp.type) {
      case 'shield':
        activePowerUp.originalValues.invulnerable = this.bird.invulnerable || false;
        this.bird.invulnerable = true;
        break;
      case 'slowMotion':
        activePowerUp.originalValues.pipeSpeed = this.pipeSpeed;
        activePowerUp.originalValues.gravity = this.gravity;
        this.pipeSpeed *= 0.5;
        this.gravity *= 0.7;
        break;
      case 'doubleScore':
        activePowerUp.originalValues.scoreMultiplier = this.scoreMultiplier || 1;
        this.scoreMultiplier = 2;
        break;
    }

    this.activePowerUps.push(activePowerUp);
  }

  deactivatePowerUp(activePowerUp) {
    switch (activePowerUp.type) {
      case 'shield':
        this.bird.invulnerable = activePowerUp.originalValues.invulnerable;
        break;
      case 'slowMotion':
        this.pipeSpeed = activePowerUp.originalValues.pipeSpeed;
        this.gravity = activePowerUp.originalValues.gravity;
        break;
      case 'doubleScore':
        this.scoreMultiplier = activePowerUp.originalValues.scoreMultiplier;
        break;
    }
  }

  renderPowerUps() {
    this.powerUps.forEach(powerUp => {
      this.ctx.save();
      
      // Pulsing effect
      const scale = 1 + Math.sin(powerUp.pulse) * 0.2;
      const x = powerUp.x + powerUp.width / 2;
      const y = powerUp.y + powerUp.height / 2;
      
      this.ctx.translate(x, y);
      this.ctx.scale(scale, scale);
      
      // Different colors and shapes for different power-ups
      switch (powerUp.type) {
        case 'shield':
          this.ctx.fillStyle = '#00d4ff';
          this.ctx.shadowColor = '#00d4ff';
          break;
        case 'slowMotion':
          this.ctx.fillStyle = '#a855f7';
          this.ctx.shadowColor = '#a855f7';
          break;
        case 'doubleScore':
          this.ctx.fillStyle = '#22c55e';
          this.ctx.shadowColor = '#22c55e';
          break;
      }
      
      this.ctx.shadowBlur = 15;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, powerUp.width / 2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Icon in center
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      
      const icon = powerUp.type === 'shield' ? '🛡️' : 
                   powerUp.type === 'slowMotion' ? '⏱️' : '⭐';
      this.ctx.fillText(icon, 0, 0);
      
      this.ctx.restore();
    });
  }

  setupElements() {
    // DOM elements
    this.scoreElement = document.getElementById('score');
    this.bestScoreElement = document.getElementById('bestScore');
    this.gameOverlay = document.getElementById('gameOverlay');
    this.gameOverScreen = document.getElementById('gameOver');
    this.startBtn = document.getElementById('startBtn');
    this.restartBtn = document.getElementById('restartBtn');
    this.finalScoreElement = document.getElementById('finalScore');
    this.finalBestElement = document.getElementById('finalBest');

    // Initialize bird
    this.resetBird();
    
    // Initialize background
    this.setupBackground();
  }

  setupEventListeners() {
    // Start game button
    this.startBtn.addEventListener('click', () => this.startGame());
    this.restartBtn.addEventListener('click', () => this.restartGame());

    // Click/touch controls
    this.canvas.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.gameState === 'playing') {
        this.jump();
      }
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (this.gameState === 'menu') {
          this.startGame();
        } else if (this.gameState === 'playing') {
          this.jump();
        } else if (this.gameState === 'gameOver') {
          this.restartGame();
        }
      }
    });

    // Prevent context menu on canvas
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  resetBird() {
    this.bird = {
      x: 80,
      y: this.canvas.height / 2,
      width: 25,
      height: 20,
      velocity: 0,
      rotation: 0,
      invulnerable: false,
      trailParticles: []
    };
  }

  setupBackground() {
    this.background = {
      stars: [],
      ground: this.canvas.height - 50
    };

    // Generate random stars
    for (let i = 0; i < 50; i++) {
      this.background.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * (this.canvas.height - 100),
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.8 + 0.2,
        twinkle: Math.random() * 0.02 + 0.01
      });
    }
  }

  startGame() {
    this.gameState = 'playing';
    this.score = 0;
    this.scoreMultiplier = 1;
    this.pipes = [];
    this.particles = [];
    this.powerUps = [];
    this.activePowerUps = [];
    this.powerUpTimer = 0;
    this.wingFlap = 0;
    this.cameraShake = 0;
    this.resetBird();
    this.gameOverlay.style.display = 'none';
    this.gameOverScreen.style.display = 'none';
    this.updateDisplay();
    
    // Resume audio context if needed
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    
    // Add first pipe after a delay
    setTimeout(() => {
      if (this.gameState === 'playing') {
        this.addPipe();
      }
    }, 1500);
  }

  restartGame() {
    this.startGame();
  }

  jump() {
    if (this.gameState === 'playing') {
      this.bird.velocity = this.jumpForce;
      this.bird.rotation = -0.3;
      this.wingFlap = 10; // Wing flap animation
      this.playSound('jump');
      
      // Create jump particles
      this.createParticle(this.bird.x, this.bird.y + this.bird.height, 'spark');
    }
  }

  addPipe() {
    // Better gap positioning - keep gap in playable area
    const minGapTop = 80;    // Minimum distance from top
    const maxGapTop = this.canvas.height - this.pipeGap - 100; // Leave space for ground
    const gapStart = Math.random() * (maxGapTop - minGapTop) + minGapTop;
    
    this.pipes.push({
      x: this.canvas.width,
      topHeight: gapStart,
      bottomY: gapStart + this.pipeGap,
      bottomHeight: this.canvas.height - (gapStart + this.pipeGap) - 50,
      width: this.pipeWidth,
      passed: false
    });
  }

  updateBird() {
    if (this.gameState !== 'playing') return;

    // Apply gravity
    this.bird.velocity += this.gravity;
    
    // Cap maximum fall velocity for more control
    this.bird.velocity = Math.min(this.bird.velocity, 6);
    
    this.bird.y += this.bird.velocity;

    // Update rotation based on velocity
    if (this.bird.velocity > 0) {
      this.bird.rotation = Math.min(this.bird.rotation + 0.05, 1.2);
    } else {
      // Reset rotation when jumping up
      this.bird.rotation = Math.max(this.bird.rotation - 0.1, -0.5);
    }

    // Update wing flap animation
    if (this.wingFlap > 0) {
      this.wingFlap--;
    }

    // Update camera shake
    if (this.cameraShake > 0) {
      this.cameraShake--;
    }

    // Create bird trail particles when invulnerable
    if (this.bird.invulnerable && Math.random() < 0.3) {
      this.createParticle(this.bird.x + this.bird.width/2, this.bird.y + this.bird.height/2, 'score');
    }

    // Ground collision
    if (this.bird.y + this.bird.height >= this.background.ground) {
      if (!this.bird.invulnerable) {
        this.gameOver();
      }
    }

    // Ceiling collision
    if (this.bird.y <= 0) {
      this.bird.y = 0;
      this.bird.velocity = 0;
    }
  }

  updatePipes() {
    if (this.gameState !== 'playing') return;

    // Move existing pipes
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const pipe = this.pipes[i];
      pipe.x -= this.pipeSpeed;

      // Check if bird passed pipe
      if (!pipe.passed && pipe.x + pipe.width < this.bird.x) {
        pipe.passed = true;
        const scoreIncrease = this.scoreMultiplier || 1;
        this.score += scoreIncrease;
        this.playSound('score');
        this.createScoreEffect(pipe.x + pipe.width, pipe.topHeight + this.pipeGap/2);
        this.updateDisplay();
      }

      // Remove pipes that are off screen
      if (pipe.x + pipe.width < 0) {
        this.pipes.splice(i, 1);
      }

      // Check collision
      if (this.checkPipeCollision(pipe)) {
        if (!this.bird.invulnerable) {
          this.gameOver();
          return;
        }
      }
    }

    // Add new pipes - Fixed spacing to prevent overlap
    if (this.pipes.length === 0 || this.pipes[this.pipes.length - 1].x < this.canvas.width - this.pipeSpacing) {
      this.addPipe();
    }
  }

  checkPipeCollision(pipe) {
    // Bird boundaries with small grace margin for easier gameplay
    const margin = 3; // Grace margin in pixels
    const birdLeft = this.bird.x + margin;
    const birdRight = this.bird.x + this.bird.width - margin;
    const birdTop = this.bird.y + margin;
    const birdBottom = this.bird.y + this.bird.height - margin;

    // Pipe boundaries
    const pipeLeft = pipe.x;
    const pipeRight = pipe.x + pipe.width;

    // Check if bird is within pipe x range
    if (birdRight > pipeLeft && birdLeft < pipeRight) {
      // Check collision with top pipe
      if (birdTop < pipe.topHeight) {
        return true;
      }
      // Check collision with bottom pipe
      if (birdBottom > pipe.bottomY) {
        return true;
      }
    }

    return false;
  }

  updateBackground() {
    // Animate stars
    this.background.stars.forEach(star => {
      star.opacity += star.twinkle * (Math.random() > 0.5 ? 1 : -1);
      star.opacity = Math.max(0.1, Math.min(1, star.opacity));
    });
  }

  gameOver() {
    this.gameState = 'gameOver';
    
    // Create explosion effect
    this.createExplosion(this.bird.x + this.bird.width/2, this.bird.y + this.bird.height/2);
    this.playSound('gameOver');
    
    // Update best score
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('flappyBestScore', this.bestScore);
    }

    // Update final score display
    this.finalScoreElement.textContent = this.score;
    this.finalBestElement.textContent = this.bestScore;
    
    // Show game over screen
    setTimeout(() => {
      this.gameOverScreen.style.display = 'flex';
    }, 500);

    this.updateDisplay();
  }

  updateDisplay() {
    this.scoreElement.textContent = this.score;
    this.bestScoreElement.textContent = this.bestScore;
  }

  render() {
    // Performance tracking
    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;
    
    this.frameCount++;
    if (this.frameCount % 60 === 0) {
      this.fps = Math.round(1000 / deltaTime);
    }

    // Apply camera shake
    this.ctx.save();
    if (this.cameraShake > 0) {
      const shakeX = (Math.random() - 0.5) * this.cameraShake;
      const shakeY = (Math.random() - 0.5) * this.cameraShake;
      this.ctx.translate(shakeX, shakeY);
    }

    // Clear canvas with optimized method
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.renderBackground();
    this.renderPipes();
    this.renderPowerUps();
    this.renderParticles();
    this.renderBird();
    this.renderGround();
    this.renderUI();

    this.ctx.restore();
  }

  renderBackground() {
    // Night sky gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#0f0620');
    gradient.addColorStop(0.5, '#1a1838');
    gradient.addColorStop(1, '#2d2d5f');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Stars
    this.background.stars.forEach(star => {
      this.ctx.save();
      this.ctx.globalAlpha = star.opacity;
      this.ctx.fillStyle = '#ffd700';
      this.ctx.shadowColor = '#ffd700';
      this.ctx.shadowBlur = star.size * 2;
      
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    // Moon
    this.ctx.save();
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.shadowColor = '#f8fafc';
    this.ctx.shadowBlur = 20;
    this.ctx.beginPath();
    this.ctx.arc(this.canvas.width - 80, 80, 30, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  renderBird() {
    this.ctx.save();
    
    // Move to bird center for rotation
    this.ctx.translate(this.bird.x + this.bird.width / 2, this.bird.y + this.bird.height / 2);
    this.ctx.rotate(this.bird.rotation);

    // Enhanced glow effect for invulnerability
    if (this.bird.invulnerable) {
      this.ctx.shadowColor = '#00d4ff';
      this.ctx.shadowBlur = 25;
      this.ctx.globalAlpha = 0.8 + Math.sin(Date.now() * 0.01) * 0.2; // Pulsing effect
    } else {
      this.ctx.shadowColor = '#ffd700';
      this.ctx.shadowBlur = 15;
    }
    
    // Bird body (glowing yellow circle)
    this.ctx.fillStyle = this.bird.invulnerable ? '#00d4ff' : '#ffd700';
    this.ctx.beginPath();
    this.ctx.arc(0, 0, this.bird.width / 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Animated wing based on flap state
    const wingOffset = this.wingFlap > 5 ? -2 : 0;
    this.ctx.fillStyle = this.bird.invulnerable ? '#66a3ff' : '#ffed4e';
    this.ctx.beginPath();
    this.ctx.ellipse(-5, -3 + wingOffset, 8, 5, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Bird eye
    this.ctx.fillStyle = '#1e293b';
    this.ctx.beginPath();
    this.ctx.arc(3, -3, 3, 0, Math.PI * 2);
    this.ctx.fill();

    // Eye highlight
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(4, -4, 1, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
  }

  renderPipes() {
    this.pipes.forEach(pipe => {
      // Pipe gradient
      const gradient = this.ctx.createLinearGradient(pipe.x, 0, pipe.x + pipe.width, 0);
      gradient.addColorStop(0, '#334155');
      gradient.addColorStop(0.5, '#1e293b');
      gradient.addColorStop(1, '#0f172a');

      this.ctx.fillStyle = gradient;
      this.ctx.shadowColor = '#0f172a';
      this.ctx.shadowBlur = 5;

      // Top pipe
      this.ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
      
      // Bottom pipe
      this.ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, pipe.bottomHeight);

      // Pipe caps (brighter)
      this.ctx.fillStyle = '#475569';
      
      // Top cap
      this.ctx.fillRect(pipe.x - 5, pipe.topHeight - 25, pipe.width + 10, 25);
      
      // Bottom cap
      this.ctx.fillRect(pipe.x - 5, pipe.bottomY, pipe.width + 10, 25);
    });
  }

  renderGround() {
    // Ground gradient
    const gradient = this.ctx.createLinearGradient(0, this.background.ground, 0, this.canvas.height);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(1, '#0f172a');
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, this.background.ground, this.canvas.width, 50);

    // Ground pattern
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 1;
    for (let i = 0; i < this.canvas.width; i += 20) {
      this.ctx.beginPath();
      this.ctx.moveTo(i, this.background.ground);
      this.ctx.lineTo(i, this.canvas.height);
      this.ctx.stroke();
    }
  }

  renderUI() {
    // Active power-ups indicator
    if (this.activePowerUps.length > 0) {
      this.ctx.save();
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(10, this.canvas.height - 80, 200, 60);
      
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '14px Arial';
      this.ctx.fillText('Active Power-ups:', 15, this.canvas.height - 60);
      
      let yOffset = 0;
      this.activePowerUps.forEach((powerUp, index) => {
        const timeLeft = Math.ceil(powerUp.duration / 60);
        const text = `${powerUp.type}: ${timeLeft}s`;
        this.ctx.fillText(text, 15, this.canvas.height - 40 + yOffset);
        yOffset += 15;
      });
      this.ctx.restore();
    }

    // Performance indicator (debug mode)
    if (this.gameState === 'playing') {
      this.ctx.save();
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      this.ctx.fillRect(this.canvas.width - 80, 10, 70, 30);
      
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = '12px Arial';
      this.ctx.fillText(`FPS: ${this.fps}`, this.canvas.width - 75, 30);
      this.ctx.restore();
    }
  }

  gameLoop() {
    this.updateBackground();
    this.updateBird();
    this.updatePipes();
    this.updatePowerUps();
    this.updateParticles();
    this.render();

    this.animationId = requestAnimationFrame(() => this.gameLoop());
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.flappyGame = new FlappyBirdsGame();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (window.flappyGame) {
    window.flappyGame.destroy();
  }
});