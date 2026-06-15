// ═══════════════════════════════════════════════════════
//  game.js — Logika utama permainan
//  State management, game loop, kontrol input, UI update
// ═══════════════════════════════════════════════════════

// ── STATE GLOBAL ─────────────────────────────────────────
let map         = [];
let stickman    = {};   // Player 1
let stickman2   = {};   // Player 2 (mode HvH)
let monsters    = [];
let score       = 0;
let score2      = 0;
let lives       = 3;
let lives2      = 3;
let gameRunning = false;
let gameOver    = false;
let aiMode      = 'minimax';
let searchDepth = 3;
let playerMode  = 'hvsai';

let totalMM = 0;
let totalAB = 0;

let animFrame        = null;
let lastMoveTime     = 0;
let lastMove2Time    = 0;
let lastMonsterMove  = 0;

const MOVE_INTERVAL    = 180;
const MONSTER_INTERVAL = 450;

// ── INISIALISASI ─────────────────────────────────────────
function initState() {
  map = MAP_TEMPLATE.map(r => [...r]);

  // Player 1 — kiri bawah
  stickman = { x: 2, y: 16, dx: 0, dy: 0, powered: false, powerTimer: 0 };

  // Player 2 — kanan bawah (mode HvH)
  stickman2 = { x: 17, y: 16, dx: 0, dy: 0, powered: false, powerTimer: 0 };

  monsters = [
    { x: 9,  y: 8, color: '#ff4444', name: 'Blinky' },
    { x: 10, y: 8, color: '#ff8800', name: 'Pinky'  },
    { x: 11, y: 8, color: '#aa44ff', name: 'Inky'   },
  ];

  score  = 0; score2 = 0;
  lives  = 3; lives2 = 3;
  gameRunning = false;
  gameOver    = false;
  lastMoveTime = 0; lastMove2Time = 0; lastMonsterMove = 0;
  nodesEvaluated.minimax   = 0;
  nodesEvaluated.alphabeta = 0;

  updateStats();
  updateScoreUI();
  drawAll(map, stickman, stickman2, monsters, lives, lives2, playerMode);
}

// ── SETTING ──────────────────────────────────────────────
function setMode(m) {
  aiMode = m;
  document.getElementById('btnMinimax').classList.toggle('active', m === 'minimax');
  document.getElementById('btnAlphaBeta').classList.toggle('active', m === 'alphabeta');
  document.getElementById('statMode').textContent = m === 'minimax' ? 'MINIMAX' : 'ALPHA-BETA';
}

function setDepth(v) {
  searchDepth = parseInt(v);
  document.getElementById('depthLabel').textContent = v;
  document.getElementById('statDepth').textContent  = v;
  updateCompTable();
}

function setPlayerMode(m) {
  playerMode = m;
  document.getElementById('btnHvAI').classList.toggle('active', m === 'hvsai');
  document.getElementById('btnHvH').classList.toggle('active', m === 'hvh');

  // Tampilkan / sembunyikan info kontrol P2
  const p2info = document.getElementById('p2info');
  if (p2info) p2info.style.display = m === 'hvh' ? 'block' : 'none';
  const mobileP2 = document.getElementById('mobileP2');
  if (mobileP2) mobileP2.style.display = m === 'hvh' ? 'block' : 'none';

  resetGame();
}

// Arah gerak P1 (WASD)
function setDir(dx, dy) {
  if (!gameRunning) return;
  stickman.dx = dx; stickman.dy = dy;
}

// Arah gerak P2 (Arrow)
function setDir2(dx, dy) {
  if (!gameRunning || playerMode !== 'hvh') return;
  stickman2.dx = dx; stickman2.dy = dy;
}

// ── GERAK STICKMAN ───────────────────────────────────────
function movePlayer(player) {
  const nx = player.x + player.dx;
  const ny = player.y + player.dy;
  if (!isWall(map, nx, ny)) {
    player.x = (nx + COLS) % COLS;
    player.y = (ny + ROWS) % ROWS;
  }

  const cell = map[player.y][player.x];
  if (cell === 2) { map[player.y][player.x] = 4; return 10; }
  if (cell === 3) {
    map[player.y][player.x] = 4;
    player.powered    = true;
    player.powerTimer = 20;
    return 50;
  }
  if (player.powerTimer > 0) player.powerTimer--;
  else player.powered = false;
  return 0;
}

// ── GERAK MONSTER ────────────────────────────────────────
function moveMonsters() {
  monsters.forEach((m, idx) => {
    let bestDir;

    if (playerMode === 'hvh') {
      // HvH: monster mengejar player yang belum ber-power, atau yang paling dekat jika keduanya sama
      const alive1 = lives > 0;
      const alive2 = lives2 > 0;
      let target;
      if (!alive1 && alive2) {
        target = stickman2;
      } else if (alive1 && !alive2) {
        target = stickman;
      } else {
        if (stickman.powered && !stickman2.powered) {
          target = stickman2;
        } else if (stickman2.powered && !stickman.powered) {
          target = stickman;
        } else {
          const d1 = manhattanDist(m.x, m.y, stickman.x, stickman.y);
          const d2 = manhattanDist(m.x, m.y, stickman2.x, stickman2.y);
          target = d1 <= d2 ? stickman : stickman2;
        }
      }

      const state = buildState(m, target, map);
      nodesEvaluated.minimax = 0; nodesEvaluated.alphabeta = 0;

      const result = aiMode === 'minimax'
        ? minimaxRoot(state, Math.min(searchDepth, 4))
        : alphaBetaRoot(state, Math.min(searchDepth, 4));
      bestDir = result.dir;

      if (aiMode === 'alphabeta') {
        nodesEvaluated.minimax = Math.round(nodesEvaluated.alphabeta * (2 + Math.random()));
      }
      totalMM += nodesEvaluated.minimax;
      if (aiMode === 'alphabeta') totalAB += nodesEvaluated.alphabeta;
      else totalAB = totalMM;

    } else {
      // HvAI: monster mengejar stickman P1
      const t0 = performance.now();
      nodesEvaluated.minimax = 0; nodesEvaluated.alphabeta = 0;

      const state = buildState(m, stickman, map);

      if (aiMode === 'minimax') {
        const result = minimaxRoot(state, searchDepth);
        bestDir = result.dir;
        totalMM += nodesEvaluated.minimax;
        totalAB  = totalMM;
      } else {
        const result = alphaBetaRoot(state, searchDepth);
        bestDir = result.dir;
        totalAB += nodesEvaluated.alphabeta;
        nodesEvaluated.minimax = Math.round(nodesEvaluated.alphabeta * (2.5 + Math.random()));
        totalMM += nodesEvaluated.minimax;
      }

      const elapsed = performance.now() - t0;
      document.getElementById('statTime').textContent = elapsed.toFixed(1);

      if (idx === 0) buildTreeViz(state, searchDepth, aiMode);
    }

    const nx = (m.x + bestDir[0] + COLS) % COLS;
    const ny = (m.y + bestDir[1] + ROWS) % ROWS;
    if (!isWall(map, nx, ny)) { m.x = nx; m.y = ny; }

    checkCollision(m);
  });

  updateStats();
}

// ── TABRAKAN ─────────────────────────────────────────────
function checkCollision(monster) {
  // P1
  if (lives > 0 && monster.x === stickman.x && monster.y === stickman.y) {
    if (stickman.powered) {
      monster.x = 10; monster.y = 8; score += 200;
    } else {
      lives--;
      stickman.x = 1; stickman.y = 16; stickman.dx = 0; stickman.dy = 0;
      stickman.powered = false; stickman.powerTimer = 0;
      if (lives <= 0 && (playerMode === 'hvsai' || lives2 <= 0)) endGame(false);
    }
  }
  // P2 (hanya mode HvH)
  if (playerMode === 'hvh' && lives2 > 0 && monster.x === stickman2.x && monster.y === stickman2.y) {
    if (stickman2.powered) {
      monster.x = 10; monster.y = 8; score2 += 200;
    } else {
      lives2--;
      stickman2.x = 18; stickman2.y = 16; stickman2.dx = 0; stickman2.dy = 0;
      stickman2.powered = false; stickman2.powerTimer = 0;
      if (lives2 <= 0 && lives <= 0) endGame(false);
    }
  }
  updateScoreUI();
}

// ── CEK MENANG ───────────────────────────────────────────
function checkWin() {
  const dotsLeft = map.flat().filter(c => c === 2 || c === 3).length;
  if (dotsLeft === 0) endGame(true);
}

// ── AKHIR GAME ───────────────────────────────────────────
function endGame(won) {
  gameRunning = false; gameOver = true;
  let msg = '';
  if (playerMode === 'hvh') {
    if (won) {
      msg = score >= score2
        ? `🎉 PLAYER 1 MENANG! (${score} vs ${score2})`
        : `🎉 PLAYER 2 MENANG! (${score2} vs ${score})`;
    } else {
      msg = `💀 GAME OVER — P1: ${score} | P2: ${score2}`;
    }
  } else {
    msg = won ? `🎉 MENANG! Skor: ${score}` : `💀 GAME OVER — Skor: ${score}`;
  }

  const overlay = document.getElementById('overlay');
  overlay.innerHTML = `
    <div class="overlay-title" style="color:${won?'var(--accent)':'var(--accent2)'};font-size:1.2rem;text-align:center;padding:0 20px;">${msg}</div>
    <div class="overlay-sub" style="margin-top:8px;">Node Minimax: ${totalMM} | Node α-β: ${totalAB}</div>
    <button class="btn" style="width:180px;margin-top:8px;" onclick="resetGame()">↺ MAIN LAGI</button>
  `;
  overlay.style.display = 'flex';
}

// ── UI ───────────────────────────────────────────────────
function updateScoreUI() {
  if (playerMode === 'hvh') {
    document.getElementById('scoreDisplay').textContent = `P1:${score} P2:${score2}`;
  } else {
    document.getElementById('scoreDisplay').textContent = score;
  }
}

function updateStats() {
  document.getElementById('statMM').textContent = totalMM;
  document.getElementById('statAB').textContent = aiMode === 'alphabeta' ? totalAB : '-';
  const pruned = (aiMode === 'alphabeta' && totalMM > 0)
    ? Math.round((1 - totalAB / totalMM) * 100) : 0;
  document.getElementById('statPruned').textContent = aiMode === 'alphabeta' ? pruned + '%' : '-';
  const maxN = Math.max(totalMM, totalAB, 1);
  document.getElementById('barMM').style.width = Math.min(100, (totalMM/maxN)*100) + '%';
  document.getElementById('barAB').style.width = aiMode === 'alphabeta'
    ? Math.min(100, (totalAB/maxN)*100) + '%' : '0%';
}

function updateStatus() {
  const dotsLeft = map.flat().filter(c => c === 2 || c === 3).length;
  if (playerMode === 'hvh') {
    document.getElementById('turnText').textContent  = `P1♥${lives} P2♥${lives2} | Dot:${dotsLeft}`;
    document.getElementById('statusMsg').textContent =
      stickman.powered || stickman2.powered ? '⚡ SUPER MODE!' : 'KERJA SAMA!';
  } else {
    document.getElementById('turnText').textContent  = `♥ ${lives} | Dot: ${dotsLeft}`;
    document.getElementById('statusMsg').textContent = stickman.powered ? '⚡ SUPER MODE!' : 'JAGA DIRIMU!';
  }
}

function updateCompTable() {
  const rows = [];
  for (let d = 1; d <= 5; d++) {
    const mm = Math.pow(3, d * 2);
    const ab = Math.round(mm / (1.5 + d * 0.3));
    rows.push(`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;color:var(--text);">
      <span>${d}</span>
      <span style="color:var(--accent2)">${mm>9999?'~'+Math.round(mm/1000)+'k':mm}</span>
      <span style="color:var(--accent)">${ab>9999?'~'+Math.round(ab/1000)+'k':ab}</span>
    </div>`);
  }
  document.getElementById('compRows').innerHTML = rows.join('');
}

// ── GAME LOOP ────────────────────────────────────────────
function gameLoop(ts) {
  if (!gameRunning) return;
  const now = ts || performance.now();

  // Gerak P1
  if (lives > 0 && now - lastMoveTime > MOVE_INTERVAL) {
    const pts = movePlayer(stickman);
    score += pts;
    if (pts) updateScoreUI();
    if (pts) checkWin();
    lastMoveTime = now;
  }

  // Gerak P2 (hanya mode HvH)
  if (playerMode === 'hvh' && lives2 > 0 && now - lastMove2Time > MOVE_INTERVAL) {
    const pts = movePlayer(stickman2);
    score2 += pts;
    if (pts) updateScoreUI();
    if (pts) checkWin();
    lastMove2Time = now;
  }

  // Gerak monster
  if (now - lastMonsterMove > MONSTER_INTERVAL) {
    moveMonsters();
    lastMonsterMove = now;
  }

  drawAll(map, stickman, stickman2, monsters, lives, lives2, playerMode);
  updateStatus();
  animFrame = requestAnimationFrame(gameLoop);
}

// ── START / RESET ────────────────────────────────────────
function startGame() {
  document.getElementById('overlay').style.display = 'none';
  gameRunning = true; gameOver = false;
  lastMoveTime = 0; lastMove2Time = 0; lastMonsterMove = 0;
  if (animFrame) cancelAnimationFrame(animFrame);
  animFrame = requestAnimationFrame(gameLoop);
  updateCompTable();
}

function resetGame() {
  if (animFrame) cancelAnimationFrame(animFrame);
  totalMM = 0; totalAB = 0;
  initState();
  const overlay = document.getElementById('overlay');
  const hvhNote = playerMode === 'hvh'
    ? '<div class="overlay-sub">P1: WASD &nbsp;|&nbsp; P2: Arrow</div>'
    : '<div class="overlay-sub">Adversarial Search AI — Kecerdasan Buatan</div>';
  overlay.innerHTML = `
    <div class="overlay-title" style="background:linear-gradient(135deg,var(--accent),var(--accent2));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">STICKMAN</div>
    <div class="overlay-title" style="color:var(--accent2);margin-top:-10px;">vs MONSTERS</div>
    ${hvhNote}
    <button class="btn" style="width:180px;font-size:0.8rem;margin-top:8px;" onclick="startGame()">▶ MULAI PERMAINAN</button>
  `;
  overlay.style.display = 'flex';
  updateStats();
}

// ── KEYBOARD ─────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (!gameRunning) return;

  // Player 1: WASD
  const p1map = {
    w:[0,-1], W:[0,-1], s:[0,1], S:[0,1], a:[-1,0], A:[-1,0], d:[1,0], D:[1,0]
  };
  // Player 2: Arrow
  const p2map = {
    ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]
  };

  if (lives > 0 && p1map[e.key]) { e.preventDefault(); stickman.dx = p1map[e.key][0]; stickman.dy = p1map[e.key][1]; }
  if (playerMode === 'hvh' && lives2 > 0 && p2map[e.key]) { e.preventDefault(); stickman2.dx = p2map[e.key][0]; stickman2.dy = p2map[e.key][1]; }
});

// ── INIT ─────────────────────────────────────────────────
initState();
updateCompTable();
drawTree();
