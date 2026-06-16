// ═══════════════════════════════════════════════════
// COSMOS APP — общие функции для всех страниц
// ═══════════════════════════════════════════════════

function getCurrentPage() {
  const p = window.location.pathname.split('/').pop().replace('.html', '');
  return p || 'index';
}

function setActiveNav() {
  const page = getCurrentPage();
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.dataset.page === page) a.classList.add('active');
  });
}

function createStars(count = 220) {
  const bg = document.getElementById('stars-bg');
  if (!bg) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = Math.random() * 2.5 + 0.5;
    s.style.cssText = `width:${sz}px;height:${sz}px;top:${Math.random()*100}%;left:${Math.random()*100}%;--d:${2+Math.random()*4}s;animation-delay:${Math.random()*5}s;opacity:${Math.random()*.8+.1}`;
    bg.appendChild(s);
  }
}

function createShootingStars() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('div');
    s.className = 'shooting-star';
    s.style.cssText = `top:${Math.random()*80+10}%;left:${Math.random()*80}%;animation-delay:${Math.random()*5}s;animation-duration:${3+Math.random()*3}s`;
    hero.appendChild(s);
  }
}

function renderPlanets(containerId = 'planetsGrid') {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = PLANETS.map(p => `
    <div class="planet-card" data-name="${p.name}">
      <div class="card-visual">
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 480 300%22><rect fill=%22%23${p.color.slice(1)}%22 width=%22480%22 height=%22300%22/></svg>'">
      </div>
      <div class="planet-icon" style="background:${p.glow}33">${p.emoji}</div>
      <h3>${p.name}</h3>
      <span class="tag" style="background:${p.tagColor}33;color:${p.color}">${p.tag}</span>
      <p>${p.desc}</p>
      <div class="planet-stat"><span>Диаметр</span><strong>${p.diameter}</strong></div>
      <div class="planet-stat"><span>Сутки</span><strong>${p.dayLen}</strong></div>
      <div class="planet-stat"><span>Спутники</span><strong>${p.moons}</strong></div>
      <div class="planet-stat"><span>Гравитация</span><strong>${p.gravity} м/с²</strong></div>
      <div class="extra-info">${p.fact}</div>
    </div>
  `).join('');
  attachPlanetCardEvents();
}

function attachPlanetCardEvents() {
  document.querySelectorAll('.planet-card').forEach(card => {
    card.addEventListener('click', () => {
      const name = card.dataset.name;
      const p = PLANETS.find(x => x.name === name);
      if (p) openPlanetModal(p);
    });
  });
}

function openPlanetModal(p) {
  const modal = document.getElementById('planetModal');
  if (!modal) return;
  document.getElementById('modalImage').src = p.img;
  document.getElementById('modalTitle').textContent = `${p.emoji} ${p.name}`;
  document.getElementById('modalDesc').textContent = p.desc;
  document.getElementById('modalFact').textContent = p.fact;
  document.getElementById('modalStats').innerHTML = `
    <div class="modal-stat"><span>Тип</span><strong>${p.tag}</strong></div>
    <div class="modal-stat"><span>Диаметр</span><strong>${p.diameter}</strong></div>
    <div class="modal-stat"><span>Масса</span><strong>${p.mass}</strong></div>
    <div class="modal-stat"><span>Расстояние от Солнца</span><strong>${p.distance}</strong></div>
    <div class="modal-stat"><span>Сутки</span><strong>${p.dayLen}</strong></div>
    <div class="modal-stat"><span>Год</span><strong>${p.year}</strong></div>
    <div class="modal-stat"><span>Спутники</span><strong>${p.moons}</strong></div>
    <div class="modal-stat"><span>Гравитация</span><strong>${p.gravity} м/с²</strong></div>
  `;
  modal.classList.add('open');
}

function closePlanetModal() {
  const modal = document.getElementById('planetModal');
  if (modal) modal.classList.remove('open');
}

function renderSatellites(containerId = 'satGrid') {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = SATELLITES.map(s => `
    <div class="sat-card">
      <h3>${s.emoji} ${s.name}</h3>
      <span class="sat-owner">${s.owner}</span>
      <p>${s.desc}</p>
      <div class="sat-stat"><span>Орбита</span><strong>${s.orbit}</strong></div>
      <div class="sat-stat"><span>Период</span><strong>${s.period}</strong></div>
      <div class="sat-stat"><span>Запущен</span><strong>${s.launched}</strong></div>
      <div class="sat-stat"><span>Скорость</span><strong>${s.speed}</strong></div>
    </div>
  `).join('');
}

function renderBlackHoles(containerId = 'bhGrid') {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = BLACKHOLES.map(b => `
    <div class="bh-card">
      <div class="bh-visual"></div>
      <h3>${b.title}</h3>
      <p>${b.text}</p>
    </div>
  `).join('');
}

function renderFacts(containerId = 'factsGrid') {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = FACTS.map(f => `
    <div class="fact-card">
      <div class="fact-num">${f.n}</div>
      <h4>${f.title}</h4>
      <p>${f.text}</p>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════════
// СОЛНЕЧНАЯ СИСТЕМА (canvas)
// ═══════════════════════════════════════════════════
function initSolarSystem() {
  const canvas = document.getElementById('solarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W/2, cy = H/2;
  let speed = 1, paused = false;
  const angles = PLANETS.map(() => Math.random() * Math.PI * 2);
  let selected = null, animId = null;

  function drawSun() {
    ctx.save();
    ctx.shadowBlur = 60;
    ctx.shadowColor = '#FFD740';
    const grad = ctx.createRadialGradient(cx,cy,0,cx,cy,28);
    grad.addColorStop(0,'#fff8e1');
    grad.addColorStop(.3,'#FFD740');
    grad.addColorStop(.7,'#FF6D00');
    grad.addColorStop(1,'rgba(255,109,0,0)');
    ctx.beginPath();
    ctx.arc(cx,cy,22,0,Math.PI*2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  function drawOrbit(r) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r*0.45, 0, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(79,195,247,0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4,8]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawPlanet(p, angle, idx) {
    const x = cx + Math.cos(angle) * p.dist;
    const y = cy + Math.sin(angle) * p.dist * 0.45;
    if (p.hasRing) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, p.radius*2.2, p.radius*0.6, -0.2, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(255,241,118,0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    if (idx === selected) { ctx.shadowBlur = 25; ctx.shadowColor = p.glow; }
    const gr = ctx.createRadialGradient(x-p.radius*0.3, y-p.radius*0.3, 0, x, y, p.radius);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(0.4, p.color);
    gr.addColorStop(1, p.glow || p.color);
    ctx.beginPath();
    ctx.arc(x, y, p.radius, 0, Math.PI*2);
    ctx.fillStyle = gr;
    ctx.fill();
    if (idx === selected) {
      ctx.strokeStyle = p.glow;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, p.radius+4, 0, Math.PI*2);
      ctx.stroke();
    }
    ctx.restore();
    return {x, y};
  }

  let positions = [];
  function draw() {
    ctx.clearRect(0, 0, W, H);
    PLANETS.forEach(p => drawOrbit(p.dist));
    drawSun();
    positions = [];
    PLANETS.forEach((p, i) => {
      if (!paused) angles[i] += p.speed * 0.0003 * speed;
      positions.push(drawPlanet(p, angles[i], i));
    });
    animId = requestAnimationFrame(draw);
  }
  draw();

  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W/rect.width, scaleY = H/rect.height;
    const mx = (e.clientX-rect.left)*scaleX;
    const my = (e.clientY-rect.top)*scaleY;
    let hit = null;
    positions.forEach((pos, i) => {
      const dx = mx-pos.x, dy = my-pos.y;
      if (Math.sqrt(dx*dx+dy*dy) < PLANETS[i].radius + 6) hit = i;
    });
    selected = hit;
    if (hit !== null) {
      const p = PLANETS[hit];
      const info = document.getElementById('planetInfo');
      if (info) {
        info.innerHTML = `
          <h3>${p.emoji} ${p.name}</h3>
          <p style="margin-bottom:.6rem">${p.desc}</p>
          <p style="color:var(--accent-sand);font-size:.9rem"><strong>Факт:</strong> ${p.fact}</p>
        `;
      }
    }
  });

  // Hover tooltip
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W/rect.width, scaleY = H/rect.height;
    const mx = (e.clientX-rect.left)*scaleX;
    const my = (e.clientY-rect.top)*scaleY;
    let hit = null;
    positions.forEach((pos, i) => {
      const dx = mx-pos.x, dy = my-pos.y;
      if (Math.sqrt(dx*dx+dy*dy) < PLANETS[i].radius + 6) hit = i;
    });
    canvas.style.cursor = hit !== null ? 'pointer' : 'default';
  });

  const speedRange = document.getElementById('speedRange');
  if (speedRange) {
    speedRange.addEventListener('input', e => {
      speed = parseFloat(e.target.value);
      const v = document.getElementById('speedVal');
      if (v) v.textContent = speed.toFixed(1) + '×';
    });
  }

  const pauseBtn = document.getElementById('pauseBtn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? '▶ СТАРТ' : '❚❚ ПАУЗА';
    });
  }
}

// ═══════════════════════════════════════════════════
// ИНТЕРАКТИВНАЯ КАРТА (с кликабельным Солнцем)
// ═══════════════════════════════════════════════════
function initMap() {
  const canvas = document.getElementById('mapCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.parentElement.clientWidth || 860;
  canvas.width = W;
  canvas.height = 180;

  const auDist = [0.39, 0.72, 1, 1.52, 5.2, 9.58, 19.2, 30.05];
  const maxAU = 31;
  const PAD = 60;
  const mapW = W - PAD*2;

  function auToX(au) { return PAD + Math.log(au/0.3)/Math.log(maxAU/0.3) * mapW; }
  const sunX = PAD - 20;

  let planetPositions = [];

  function draw() {
    ctx.clearRect(0, 0, W, 180);

    // Ось
    ctx.beginPath();
    ctx.moveTo(PAD, 130);
    ctx.lineTo(W-PAD+10, 130);
    ctx.strokeStyle = 'rgba(79,195,247,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Солнце
    ctx.save();
    ctx.shadowBlur = 35;
    ctx.shadowColor = '#FFD740';
    const sg = ctx.createRadialGradient(sunX, 130, 0, sunX, 130, 22);
    sg.addColorStop(0, '#fff');
    sg.addColorStop(0.5, '#FFD740');
    sg.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.beginPath();
    ctx.arc(sunX, 130, 16, 0, Math.PI*2);
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();

    planetPositions = [{name: 'sun', x: sunX, y: 130, r: 22}];

    PLANETS.forEach((p, i) => {
      const x = auToX(auDist[i]);
      const r = Math.max(4, p.radius * 0.45);
      const g = ctx.createRadialGradient(x-r*0.3, 128-r*0.3, 0, x, 128, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.5, p.color);
      g.addColorStop(1, p.glow || p.color);
      ctx.beginPath();
      ctx.arc(x, 128, r, 0, Math.PI*2);
      ctx.fillStyle = g;
      ctx.fill();

      // Имя планеты
      ctx.fillStyle = p.color;
      ctx.font = 'bold 10px Rajdhani, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.name, x, 128 - r - 6);

      // AU
      ctx.fillStyle = 'rgba(144,164,174,0.7)';
      ctx.font = '9px Rajdhani, sans-serif';
      ctx.fillText(auDist[i] + ' а.е.', x, 150);

      planetPositions.push({name: p.name, x, y: 128, r: r + 4, planet: p});
    });

    // Подпись масштаба
    ctx.fillStyle = 'rgba(144,164,174,0.5)';
    ctx.font = '9px Rajdhani, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Логарифмический масштаб расстояний', PAD, 172);
  }
  draw();

  // Обработчики клика
  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W/rect.width;
    const scaleY = H/rect.height;
    const mx = (e.clientX-rect.left)*scaleX;
    const my = (e.clientY-rect.top)*scaleY;
    let hit = null;
    planetPositions.forEach(pos => {
      const dx = mx-pos.x, dy = my-pos.y;
      if (Math.sqrt(dx*dx+dy*dy) < pos.r) hit = pos;
    });
    if (hit) {
      const panel = document.getElementById('mapInfoPanel');
      if (hit.name === 'sun') {
        if (panel) {
          panel.innerHTML = `
            <h3>${SUN.emoji} ${SUN.name}</h3>
            <p style="margin-bottom:.5rem">${SUN.desc}</p>
            <p style="color:var(--accent-sand);font-size:.9rem"><strong>Факт:</strong> ${SUN.fact}</p>
          `;
        }
      } else {
        const p = hit.planet;
        if (panel) {
          panel.innerHTML = `
            <h3>${p.emoji} ${p.name}</h3>
            <p style="margin-bottom:.5rem">${p.desc}</p>
            <p style="color:var(--accent-sand);font-size:.9rem"><strong>Факт:</strong> ${p.fact}</p>
          `;
        }
      }
    }
  });

  // Hover
  const tooltip = document.getElementById('mapTooltip');
  canvas.addEventListener('mousemove', e => {
    if (!tooltip) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = W/rect.width, scaleY = H/rect.height;
    const mx = (e.clientX-rect.left)*scaleX;
    const my = (e.clientY-rect.top)*scaleY;
    let hit = null;
    planetPositions.forEach(pos => {
      const dx = mx-pos.x, dy = my-pos.y;
      if (Math.sqrt(dx*dx+dy*dy) < pos.r) hit = pos;
    });
    if (hit) {
      tooltip.style.display = 'block';
      tooltip.style.left = (e.clientX - rect.left) + 'px';
      tooltip.style.top = (e.clientY - rect.top) + 'px';
      tooltip.textContent = hit.name === 'sun' ? '☀️ Солнце' : `${hit.planet.emoji} ${hit.name}`;
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    if (tooltip) tooltip.style.display = 'none';
  });

  // Легенда
  const leg = document.getElementById('mapLegend');
  if (leg) {
    let html = `<div class="legend-item" data-name="sun"><div class="legend-dot" style="background:#FFD740"></div>Солнце</div>`;
    html += PLANETS.map(p => `<div class="legend-item" data-name="${p.name}"><div class="legend-dot" style="background:${p.color}"></div>${p.name}</div>`).join('');
    leg.innerHTML = html;
    leg.querySelectorAll('.legend-item').forEach(item => {
      item.addEventListener('click', () => {
        const name = item.dataset.name;
        const panel = document.getElementById('mapInfoPanel');
        if (name === 'sun') {
          if (panel) panel.innerHTML = `<h3>${SUN.emoji} ${SUN.name}</h3><p>${SUN.desc}</p><p style="color:var(--accent-sand);font-size:.9rem;margin-top:.4rem"><strong>Факт:</strong> ${SUN.fact}</p>`;
        } else {
          const p = PLANETS.find(x => x.name === name);
          if (p && panel) panel.innerHTML = `<h3>${p.emoji} ${p.name}</h3><p>${p.desc}</p><p style="color:var(--accent-sand);font-size:.9rem;margin-top:.4rem"><strong>Факт:</strong> ${p.fact}</p>`;
        }
      });
    });
  }
}

// ═══════════════════════════════════════════════════
// КВИЗ (исправлен)
// ═══════════════════════════════════════════════════
function initQuiz() {
  const qEl = document.getElementById('quizQ');
  if (!qEl) return;
  const scoreEl = document.getElementById('quizScore');
  const optsEl = document.getElementById('quizOpts');
  const fbEl = document.getElementById('quizFb');
  const nextBtn = document.getElementById('btnNext');

  let cur = 0, score = 0, answered = false;
  const shuffled = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);

  function show() {
    if (cur >= shuffled.length) {
      qEl.textContent = '🎉 Квиз завершён!';
      optsEl.innerHTML = '';
      fbEl.textContent = `Итог: ${score} из ${shuffled.length} (${Math.round(score/shuffled.length*100)}%)`;
      fbEl.className = 'quiz-feedback ok';
      if (nextBtn) nextBtn.style.display = 'none';
      if (scoreEl) scoreEl.textContent = `Финал: ${score}/${shuffled.length}`;
      return;
    }
    answered = false;
    const q = shuffled[cur];
    qEl.textContent = (cur+1) + '. ' + q.q;
    fbEl.textContent = '';
    fbEl.className = 'quiz-feedback';
    if (nextBtn) nextBtn.style.display = 'none';
    if (scoreEl) scoreEl.textContent = `Очки: ${score} / ${cur}`;
    optsEl.innerHTML = '';
    q.opts.forEach((o, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = o;
      btn.addEventListener('click', () => handleAnswer(i, q.a, btn));
      optsEl.appendChild(btn);
    });
  }

  function handleAnswer(i, correctIdx, btn) {
    if (answered) return;
    answered = true;
    const buttons = optsEl.querySelectorAll('.quiz-opt');
    buttons.forEach(b => b.disabled = true);
    if (i === correctIdx) {
      btn.classList.add('correct');
      fbEl.textContent = '✓ Правильно!';
      fbEl.className = 'quiz-feedback ok';
      score++;
    } else {
      btn.classList.add('wrong');
      buttons[correctIdx].classList.add('correct');
      fbEl.textContent = '✗ Неверно. Правильный ответ выделен.';
      fbEl.className = 'quiz-feedback fail';
    }
    if (scoreEl) scoreEl.textContent = `Очки: ${score} / ${cur+1}`;
    if (nextBtn) nextBtn.style.display = 'inline-block';
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => { cur++; show(); });
  }
  show();
}

// ═══════════════════════════════════════════════════
// УКЛОНЕНИЕ ОТ АСТЕРОИДОВ (исправлен)
// ═══════════════════════════════════════════════════
function initDodge() {
  const canvas = document.getElementById('dodgeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 288, H = 220;
  let running = false, score = 0, lives = 3;
  let ship = {x: W/2, y: H-30};
  let asteroids = [], frame = 0, animId = null, scoreInt = 0;
  const scoreEl = document.getElementById('dodgeScore');
  const livesEl = document.getElementById('dodgeLives');
  const btn = document.getElementById('btnDodge');

  function reset() {
    score = 0; scoreInt = 0; lives = 3;
    asteroids = []; frame = 0;
    ship = {x: W/2, y: H-30};
    updateHUD();
  }

  function updateHUD() {
    if (scoreEl) scoreEl.textContent = scoreInt;
    if (livesEl) livesEl.textContent = '❤️'.repeat(Math.max(0, lives));
  }

  function spawnAsteroid() {
    asteroids.push({
      x: Math.random() * W,
      y: -10,
      r: 5 + Math.random() * 10,
      speed: 1 + Math.random() * 2 + frame/300
    });
  }

  function drawShip() {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.fillStyle = '#4FC3F7';
    ctx.shadowBlur = 12; ctx.shadowColor = '#4FC3F7';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, 8);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,200,0,0.7)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 3, 6, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  }

  function loop() {
    if (!running) return;
    frame++;
    ctx.fillStyle = 'rgba(3,0,15,0.85)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let s = 0; s < 3; s++) {
      ctx.fillRect(Math.random()*W, Math.random()*H, 1, 1);
    }

    if (frame % 35 === 0) spawnAsteroid();

    score += 0.05;
    const newInt = Math.floor(score);
    if (newInt !== scoreInt) {
      scoreInt = newInt;
      if (scoreEl) scoreEl.textContent = scoreInt;
    }

    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      a.y += a.speed;
      ctx.save();
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#FF8A65';
      ctx.fillStyle = '#EF5350';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
      const dx = a.x - ship.x, dy = a.y - ship.y;
      if (Math.sqrt(dx*dx + dy*dy) < a.r + 10) {
        asteroids.splice(i, 1);
        lives--;
        updateHUD();
        if (lives <= 0) {
          endGame();
          return;
        }
      } else if (a.y > H + 20) {
        asteroids.splice(i, 1);
      }
    }

    drawShip();
    animId = requestAnimationFrame(loop);
  }

  function endGame() {
    running = false;
    cancelAnimationFrame(animId);
    ctx.fillStyle = 'rgba(3,0,15,0.85)';
    ctx.fillRect(0, 0, W, H);
    ctx.font = 'bold 18px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EF5350';
    ctx.fillText('GAME OVER', W/2, H/2 - 10);
    ctx.font = '13px Rajdhani, sans-serif';
    ctx.fillStyle = '#4FC3F7';
    ctx.fillText('Счёт: ' + scoreInt, W/2, H/2 + 14);
    if (btn) btn.textContent = 'СНОВА';
  }

  function drawIdle() {
    ctx.fillStyle = 'rgba(3,0,15,1)';
    ctx.fillRect(0, 0, W, H);
    ctx.font = '12px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4FC3F7';
    ctx.fillText('Нажми СТАРТ', W/2, H/2 - 6);
    ctx.font = '10px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(144,164,174,0.7)';
    ctx.fillText('Управление — мышь', W/2, H/2 + 14);
  }

  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    ship.x = (e.clientX - r.left) * (W/r.width);
    ship.y = Math.min(H-20, (e.clientY - r.top) * (H/r.height));
  });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    ship.x = (e.touches[0].clientX - r.left) * (W/r.width);
  }, {passive: false});

  if (btn) {
    btn.addEventListener('click', () => {
      if (running) {
        running = false;
        cancelAnimationFrame(animId);
        btn.textContent = 'СТАРТ';
        drawIdle();
      } else {
        reset();
        running = true;
        btn.textContent = 'СТОП';
        loop();
      }
    });
  }
  drawIdle();
}

// ═══════════════════════════════════════════════════
// ПАМЯТЬ (улучшена)
// ═══════════════════════════════════════════════════
function initMemory() {
  const grid = document.getElementById('memGrid');
  if (!grid) return;
  const movesEl = document.getElementById('memMoves');
  const pairsEl = document.getElementById('memPairs');
  const btn = document.getElementById('btnMem');
  const emojis = ['🌍', '🌙', '☄️', '🚀', '⭐', '🌌', '☀️', '🪐'];
  let cards = [], flipped = [], matched = 0, moves = 0, lock = false, startTime = 0, timer = null;

  function initCards() {
    if (timer) { clearInterval(timer); timer = null; }
    const doubled = [...emojis, ...emojis];
    cards = doubled.sort(() => Math.random() - 0.5).map((e, i) => ({emoji: e, id: i, isFlipped: false, isMatched: false}));
    matched = 0; moves = 0; flipped = [];
    startTime = Date.now();
    if (movesEl) movesEl.textContent = '0';
    if (pairsEl) pairsEl.textContent = '0';
    const timeEl = document.getElementById('memTime');
    if (timeEl) timeEl.textContent = '0:00';
    timer = setInterval(() => {
      if (matched === 8) return;
      const sec = Math.floor((Date.now() - startTime) / 1000);
      if (timeEl) timeEl.textContent = `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
    }, 1000);
    render();
  }

  function render() {
    grid.innerHTML = '';
    cards.forEach((c, i) => {
      const el = document.createElement('div');
      el.className = 'mem-card' + (c.isFlipped || c.isMatched ? ' flipped' : '') + (c.isMatched ? ' matched' : '');
      el.innerHTML = `<span class="face">${c.emoji}</span><span class="back">✦</span>`;
      el.addEventListener('click', () => flip(i));
      grid.appendChild(el);
    });
  }

  function flip(i) {
    if (lock || cards[i].isMatched || cards[i].isFlipped) return;
    cards[i].isFlipped = true;
    flipped.push(i);
    render();
    if (flipped.length === 2) {
      moves++;
      if (movesEl) movesEl.textContent = moves;
      lock = true;
      setTimeout(() => {
        const [a, b] = flipped;
        if (cards[a].emoji === cards[b].emoji) {
          cards[a].isMatched = cards[b].isMatched = true;
          matched++;
          if (pairsEl) pairsEl.textContent = matched;
        } else {
          cards[a].isFlipped = cards[b].isFlipped = false;
        }
        flipped = [];
        lock = false;
        render();
        if (matched === 8) {
          if (timer) { clearInterval(timer); timer = null; }
          const sec = Math.floor((Date.now() - startTime) / 1000);
          setTimeout(() => {
            showWinModal(moves, sec);
          }, 200);
        }
      }, 700);
    }
  }

  function showWinModal(m, s) {
    const modal = document.getElementById('planetModal');
    if (!modal) return;
    document.getElementById('modalImage').src = 'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 480 300%22><rect fill=%22%232A2D3A%22 width=%22480%22 height=%22300%22/><text x=%22240%22 y=%22150%22 text-anchor=%22middle%22 font-size=%22100%22>🎉</text></svg>';
    document.getElementById('modalTitle').textContent = 'Победа!';
    document.getElementById('modalDesc').textContent = `Вы нашли все пары!`;
    document.getElementById('modalFact').textContent = `Ходов: ${m} | Время: ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
    document.getElementById('modalStats').innerHTML = '';
    modal.classList.add('open');
  }

  if (btn) btn.addEventListener('click', initCards);
  initCards();
}

// ═══════════════════════════════════════════════════
// КАЛЬКУЛЯТОР ВЕСА
// ═══════════════════════════════════════════════════
function initCalculator() {
  const input = document.getElementById('weightInput');
  if (!input) return;
  const resultsEl = document.getElementById('calcResults');

  function calculate() {
    const w = parseFloat(input.value);
    if (!resultsEl) return;
    if (isNaN(w) || w <= 0) {
      resultsEl.innerHTML = '<p style="color:var(--text-dim);text-align:center;padding:1rem">Введите ваш вес, чтобы увидеть результат</p>';
      return;
    }
    resultsEl.innerHTML = `
      <div class="calc-sun calc-row">
        <span class="calc-emoji">${SUN.emoji}</span>
        <span class="calc-name">${SUN.name}</span>
        <span class="calc-weight">${(w * 27.96).toFixed(1)} кг</span>
        <span class="calc-grav">27.96 ×</span>
      </div>
    ` + PLANETS.map(p => `
      <div class="calc-row">
        <span class="calc-emoji">${p.emoji}</span>
        <span class="calc-name">${p.name}</span>
        <span class="calc-weight">${(w * p.gravity / 9.81).toFixed(1)} кг</span>
        <span class="calc-grav">${(p.gravity / 9.81).toFixed(2)} ×</span>
      </div>
    `).join('');
  }

  input.addEventListener('input', calculate);
  calculate();
}

// ═══════════════════════════════════════════════════
// СИМУЛЯТОР ЧЁРНОЙ ДЫРЫ
// ═══════════════════════════════════════════════════
function initBHSimulator() {
  const canvas = document.getElementById('bhCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = 600;
  const H = canvas.height = 400;
  const cx = W/2, cy = H/2;

  let particles = [];
  const PARTICLE_COUNT = 200;

  function spawnParticle() {
    const angle = Math.random() * Math.PI * 2;
    const dist = 150 + Math.random() * 150;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist,
      vx: -Math.sin(angle) * 0.3,
      vy: Math.cos(angle) * 0.3,
      life: 1
    };
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(spawnParticle());

  function draw() {
    ctx.fillStyle = 'rgba(10, 5, 20, 0.15)';
    ctx.fillRect(0, 0, W, H);

    // Чёрная дыра — центр
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 30);
    grad.addColorStop(0, '#000');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI*2);
    ctx.fill();

    // Аккреционное кольцо
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Date.now() * 0.0003);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 90 + i*15, 30 + i*5, 0, 0, Math.PI*2);
      const ringGrad = ctx.createRadialGradient(0, 0, 60, 0, 0, 120);
      ringGrad.addColorStop(0, 'rgba(255,170,80,0)');
      ringGrad.addColorStop(0.5, `rgba(255,${150+i*20},${50+i*30},${0.4-i*0.1})`);
      ringGrad.addColorStop(1, 'rgba(255,100,50,0)');
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = 8;
      ctx.stroke();
    }
    ctx.restore();

    // Частицы
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const dx = cx - p.x, dy = cy - p.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const force = 1500 / (dist * dist + 50);
      p.vx += (dx/dist) * force * 0.02;
      p.vy += (dy/dist) * force * 0.02;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.005;

      if (dist < 25 || p.life <= 0) {
        particles[i] = spawnParticle();
        continue;
      }

      const colorVal = Math.min(255, Math.floor(255 * (1 - dist/300)));
      ctx.fillStyle = `rgba(255, ${200 - dist/3}, ${100 - dist/5}, ${p.life})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.5, 0, Math.PI*2);
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }
  draw();
}

// ═══════════════════════════════════════════════════
// АККОРДЕОН ЧЁРНЫХ ДЫР
// ═══════════════════════════════════════════════════
function initBHAccordion() {
  const acc = document.getElementById('bhAccordion');
  if (!acc) return;
  acc.innerHTML = BH_TYPES.map((t, i) => `
    <div class="bh-acc-item">
      <div class="bh-acc-head" data-idx="${i}">
        <span>${t.title}</span>
        <span class="arrow">▼</span>
      </div>
      <div class="bh-acc-body">${t.body}</div>
    </div>
  `).join('');
  acc.querySelectorAll('.bh-acc-head').forEach(head => {
    head.addEventListener('click', () => {
      head.parentElement.classList.toggle('open');
    });
  });
}

// ═══════════════════════════════════════════════════
// ТРЕКЕР СПУТНИКОВ
// ═══════════════════════════════════════════════════
function initSatTracker() {
  const canvas = document.getElementById('satCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = 600;
  const H = canvas.height = 400;
  const cx = W/2, cy = H/2;

  const sats = [
    { name: 'МКС', r: 70, speed: 0.015, color: '#4FC3F7', size: 4 },
    { name: 'Хаббл', r: 95, speed: 0.012, color: '#E5AC52', size: 3 },
    { name: 'GPS-1', r: 130, speed: 0.005, color: '#90CAF9', size: 3 },
    { name: 'GPS-2', r: 130, speed: 0.005, color: '#90CAF9', size: 3, offset: 2 },
    { name: 'Starlink', r: 155, speed: 0.013, color: '#DEC18C', size: 2 },
    { name: 'Voyager', r: 180, speed: 0.002, color: '#E5AC52', size: 3 }
  ];

  let angles = sats.map(() => Math.random() * Math.PI * 2);
  let hovered = null;

  function draw() {
    ctx.fillStyle = 'rgba(3,0,15,1)';
    ctx.fillRect(0, 0, W, H);

    // Звёзды
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 137) % W;
      const y = (i * 251) % H;
      ctx.fillRect(x, y, 1, 1);
    }

    // Земля
    const earthGrad = ctx.createRadialGradient(cx-15, cy-15, 0, cx, cy, 50);
    earthGrad.addColorStop(0, '#6E7FA3');
    earthGrad.addColorStop(1, '#2A4A6A');
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI*2);
    ctx.fillStyle = earthGrad;
    ctx.fill();

    // Орбиты
    sats.forEach(s => {
      ctx.beginPath();
      ctx.arc(cx, cy, s.r, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(79,195,247,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Спутники
    sats.forEach((s, i) => {
      angles[i] += s.speed;
      const offset = s.offset ? Math.PI / s.offset : 0;
      const x = cx + Math.cos(angles[i] + offset) * s.r;
      const y = cy + Math.sin(angles[i] + offset) * s.r;
      ctx.save();
      ctx.shadowBlur = hovered === i ? 20 : 8;
      ctx.shadowColor = s.color;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
      if (hovered === i) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Rajdhani, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.name, x, y - 15);
      }
    });

    requestAnimationFrame(draw);
  }

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX-rect.left) * (W/rect.width);
    const my = (e.clientY-rect.top) * (H/rect.height);
    hovered = null;
    sats.forEach((s, i) => {
      const x = cx + Math.cos(angles[i] + (s.offset ? Math.PI/s.offset : 0)) * s.r;
      const y = cy + Math.sin(angles[i] + (s.offset ? Math.PI/s.offset : 0)) * s.r;
      if (Math.sqrt((mx-x)**2 + (my-y)**2) < 12) hovered = i;
    });
  });

  draw();
}

// ═══════════════════════════════════════════════════
// ПЛАВНАЯ ПРОКРУТКА НАВ
// ═══════════════════════════════════════════════════
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) btn.classList.add('show');
    else btn.classList.remove('show');
  });
  btn.addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));
}

// ═══════════════════════════════════════════════════
// ИНИЦИАЛИЗАЦИЯ
// ═══════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  createStars();
  createShootingStars();
  setActiveNav();
  initSolarSystem();
  initMap();
  initQuiz();
  initDodge();
  initMemory();
  initCalculator();
  initBHSimulator();
  initBHAccordion();
  initSatTracker();
  initScrollTop();
  renderPlanets();
  renderSatellites();
  renderBlackHoles();
  renderFacts();

  // Закрытие модального окна
  document.querySelectorAll('.modal-close, .modal').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target === el) closePlanetModal();
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closePlanetModal();
  });
});
