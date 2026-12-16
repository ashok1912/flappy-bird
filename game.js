'use strict';

(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const hint = document.getElementById('hint');
  const status = document.getElementById('game-status');
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const FLOOR = 82;
  const PIPE_WIDTH = 66;
  const GAP = 166;
  const GRAVITY = 1450;
  const FLAP_VELOCITY = -440;
  const PIPE_SPEED = 190;

  let state = 'ready';
  let bird;
  let pipes = [];
  let score = 0;
  let best = loadBest();
  let lastTime = 0;
  let elapsed = 0;

  function loadBest() {
    try { return Number(localStorage.getItem('sky-hop-best')) || 0; }
    catch { return 0; }
  }

  function saveBest() {
    try { localStorage.setItem('sky-hop-best', String(best)); }
    catch { /* The game remains playable when storage is disabled. */ }
  }

  function reset() {
    bird = { x: 132, y: 278, velocity: 0, rotation: 0 };
    pipes = [];
    score = 0;
    elapsed = 0;
    addPipe(WIDTH + 40);
    addPipe(WIDTH + 320);
  }

  function addPipe(x) {
    const gapCenter = 190 + Math.random() * 225;
    pipes.push({ x, gapTop: gapCenter - GAP / 2, passed: false });
  }

  function flap() {
    if (state === 'over') {
      reset();
      state = 'playing';
    } else if (state === 'ready') {
      state = 'playing';
    }
    bird.velocity = FLAP_VELOCITY;
    status.textContent = 'Playing. Fly through the gaps.';
  }

  function endGame() {
    if (state !== 'playing') return;
    state = 'over';
    status.textContent = `Game over. Score ${score}. Best ${best}. Tap or press Space to play again.`;
  }

  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#77d9ee');
    sky.addColorStop(1, '#c7f1df');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = 'rgba(255,255,255,.56)';
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * 137 + 38 - (state === 'playing' ? elapsed * 13 : 0)) % (WIDTH + 100) + WIDTH + 100) % (WIDTH + 100) - 50;
      const y = 93 + (i % 3) * 67;
      ctx.beginPath();
      ctx.ellipse(x, y, 34, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 18, y - 6, 21, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 37, y, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#b2e9c2';
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT - FLOOR - 30);
    ctx.quadraticCurveTo(100, HEIGHT - FLOOR - 95, 205, HEIGHT - FLOOR - 36);
    ctx.quadraticCurveTo(340, HEIGHT - FLOOR - 110, WIDTH, HEIGHT - FLOOR - 30);
    ctx.lineTo(WIDTH, HEIGHT - FLOOR);
    ctx.lineTo(0, HEIGHT - FLOOR);
    ctx.fill();
  }

  function drawPipes() {
    pipes.forEach((pipe) => {
      const bottomY = pipe.gapTop + GAP;
      ctx.fillStyle = '#2cba79';
      ctx.strokeStyle = '#16885f';
      ctx.lineWidth = 3;
      roundedRect(pipe.x, -12, PIPE_WIDTH, pipe.gapTop + 12, 8);
      ctx.fill(); ctx.stroke();
      roundedRect(pipe.x - 6, pipe.gapTop - 18, PIPE_WIDTH + 12, 22, 7);
      ctx.fill(); ctx.stroke();
      roundedRect(pipe.x, bottomY, PIPE_WIDTH, HEIGHT - FLOOR - bottomY + 10, 8);
      ctx.fill(); ctx.stroke();
      roundedRect(pipe.x - 6, bottomY - 4, PIPE_WIDTH + 12, 22, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(pipe.x + 9, 0, 8, Math.max(0, pipe.gapTop - 22));
      ctx.fillRect(pipe.x + 9, bottomY + 20, 8, Math.max(0, HEIGHT - FLOOR - bottomY - 10));
    });
  }

  function drawGround() {
    ctx.fillStyle = '#f6d884';
    ctx.fillRect(0, HEIGHT - FLOOR, WIDTH, FLOOR);
    ctx.fillStyle = '#83d67e';
    ctx.fillRect(0, HEIGHT - FLOOR, WIDTH, 13);
    ctx.fillStyle = '#d4ad59';
    ctx.fillRect(0, HEIGHT - FLOOR + 13, WIDTH, 3);
    ctx.fillStyle = 'rgba(255,255,255,.34)';
    const offset = state === 'playing' ? (elapsed * PIPE_SPEED) % 46 : 0;
    for (let x = -46 + offset; x < WIDTH; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, HEIGHT - FLOOR + 31);
      ctx.lineTo(x + 18, HEIGHT - FLOOR + 31);
      ctx.lineTo(x + 8, HEIGHT - FLOOR + 38);
      ctx.lineTo(x - 10, HEIGHT - FLOOR + 38);
      ctx.fill();
    }
  }

  function drawBird() {
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation);
    ctx.fillStyle = 'rgba(34, 90, 101, .16)';
    ctx.beginPath(); ctx.ellipse(1, 21, 21, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc943';
    ctx.strokeStyle = '#d99227';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 23, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe27b';
    ctx.beginPath(); ctx.ellipse(-5, -7, 12, 7, -.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f39b45';
    ctx.beginPath(); ctx.ellipse(-7, 6, 10, 6, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(10, -5, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#263f4c';
    ctx.beginPath(); ctx.arc(12, -5, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f07845';
    ctx.beginPath(); ctx.moveTo(20, 1); ctx.lineTo(32, 5); ctx.lineTo(20, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawScore() {
    ctx.textAlign = 'center';
    ctx.font = '900 48px Nunito, Trebuchet MS, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(34, 92, 112, .25)';
    ctx.strokeText(String(score), WIDTH / 2, 78);
    ctx.fillStyle = '#fff';
    ctx.fillText(String(score), WIDTH / 2, 78);
  }

  function drawCard(title, subtitle, buttonText) {
    ctx.fillStyle = 'rgba(22, 64, 80, .16)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT - FLOOR);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    roundedRect(48, 204, WIDTH - 96, 220, 22);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#174355';
    ctx.font = '900 31px Nunito, Trebuchet MS, sans-serif';
    ctx.fillText(title, WIDTH / 2, 258);
    ctx.fillStyle = '#658692';
    ctx.font = '800 15px Nunito, Trebuchet MS, sans-serif';
    ctx.fillText(subtitle, WIDTH / 2, 292);
    ctx.fillStyle = '#2cba79';
    roundedRect(115, 319, WIDTH - 230, 52, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '900 16px Nunito, Trebuchet MS, sans-serif';
    ctx.fillText(buttonText, WIDTH / 2, 352);
    if (state === 'over') {
      ctx.fillStyle = '#174355';
      ctx.font = '800 14px Nunito, Trebuchet MS, sans-serif';
      ctx.fillText(`SCORE  ${score}     BEST  ${best}`, WIDTH / 2, 398);
    }
  }

  function update(dt) {
    if (state !== 'playing') return;
    elapsed += dt;
    bird.velocity += GRAVITY * dt;
    bird.y += bird.velocity * dt;
    bird.rotation = Math.min(.95, Math.max(-.55, bird.velocity / 620));

    pipes.forEach((pipe) => {
      pipe.x -= PIPE_SPEED * dt;
      if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
        pipe.passed = true;
        score += 1;
        if (score > best) { best = score; saveBest(); }
        status.textContent = `Score ${score}. Best ${best}.`;
      }
      const overlapsX = bird.x + 16 > pipe.x - 4 && bird.x - 16 < pipe.x + PIPE_WIDTH + 4;
      if (overlapsX && (bird.y - 12 < pipe.gapTop || bird.y + 12 > pipe.gapTop + GAP)) endGame();
    });
    if (pipes.length && pipes[0].x + PIPE_WIDTH < -10) {
      pipes.shift();
      addPipe(pipes[pipes.length - 1].x + 280);
    }
    if (bird.y + 15 > HEIGHT - FLOOR || bird.y - 15 < 0) endGame();
  }

  function render(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, .032) : 0;
    lastTime = time;
    if (state === 'ready') {
      elapsed += dt;
      bird.y = 278 + Math.sin(elapsed * 3) * 8;
    }
    update(dt);
    drawBackground();
    drawPipes();
    drawGround();
    drawBird();
    if (state === 'playing') drawScore();
    if (state === 'ready') drawCard('Sky Hop', 'A little flap goes a long way', 'LET\'S FLY');
    if (state === 'over') drawCard('Nice try!', 'The sky is still yours', 'TRY AGAIN');
    hint.hidden = state !== 'playing';
    requestAnimationFrame(render);
  }

  function handleInput(event) {
    if (event.type === 'keydown') {
      if (!['Space', 'ArrowUp', 'KeyW'].includes(event.code) || event.repeat) return;
      event.preventDefault();
    }
    flap();
  }

  canvas.addEventListener('pointerdown', handleInput);
  window.addEventListener('keydown', handleInput);
  reset();
  requestAnimationFrame(render);
})();
