// ═══════════════════════════════════════════════════════
//  minimax.js — Algoritma Minimax & Alpha-Beta Pruning
//  Implementasi dari nol tanpa library eksternal
// ═══════════════════════════════════════════════════════

// Counter node yang dievaluasi (direset setiap giliran)
const nodesEvaluated = { minimax: 0, alphabeta: 0 };

// ── FUNGSI EVALUASI ──────────────────────────────────────
/**
 * Fungsi heuristik: monster ingin MENDEKATI stickman (MIN player)
 * Nilai negatif dari jarak = semakin dekat semakin baik untuk monster
 * @param {object} state - { mx, my, sx, sy }
 * @returns {number} Nilai heuristik
 */
function evaluate(state) {
  const dist = manhattanDist(state.mx, state.my, state.sx, state.sy);
  if (state.powered) {
    // Jika target sedang power-up, monster harus menjauh lebih jauh
    return dist * 2 + (state.powerTimer || 0) * 0.35;
  }
  // Jika target normal, monster agresif mengejar untuk meminimalkan jarak
  return -dist * 1.5;
}

// ── BUILD STATE ──────────────────────────────────────────
/**
 * Buat objek state dari posisi monster & stickman
 */
function buildState(monster, stickman, map) {
  return {
    mx: monster.x,
    my: monster.y,
    sx: stickman.x,
    sy: stickman.y,
    powered: stickman.powered,
    powerTimer: stickman.powerTimer,
    map: map.map(r => [...r])
  };
}

// ── MINIMAX MURNI ────────────────────────────────────────
/**
 * Root call Minimax: cari gerakan terbaik untuk monster
 * Monster = MIN player (ingin mendekati stickman)
 * Stickman = MAX player (ingin menjauh dari monster)
 * @param {object} state
 * @param {number} depth - Kedalaman pencarian
 * @returns {{ dir: number[], val: number }}
 */
function minimaxRoot(state, depth) {
  const moves = validMoves(state.map, state.mx, state.my);
  if (!moves.length) return { dir: [0, 0], val: -Infinity };

  let best = { dir: moves[0], val: -Infinity };

  moves.forEach(([dx, dy]) => {
    const ns = {
      ...state,
      mx: (state.mx + dx + COLS) % COLS,
      my: (state.my + dy + ROWS) % ROWS
    };
    const val = minimax(ns, depth - 1, false); // false = giliran MIN (monster sudah jalan, sekarang stickman)
    if (val > best.val) {
      best.val = val;
      best.dir = [dx, dy];
    }
  });

  return best;
}

/**
 * Rekursi Minimax
 * @param {object} state
 * @param {number} depth
 * @param {boolean} isMax - true = giliran stickman (MAX), false = giliran monster (MIN)
 * @returns {number} Nilai terbaik
 */
function minimax(state, depth, isMax) {
  nodesEvaluated.minimax++; // Hitung node yang dievaluasi

  // Base case: kedalaman habis
  if (depth === 0) return evaluate(state);

  const moves = isMax
    ? validMoves(state.map, state.sx, state.sy)  // Stickman bergerak
    : validMoves(state.map, state.mx, state.my); // Monster bergerak

  if (!moves.length) return evaluate(state);

  if (isMax) {
    // MAX node: stickman memilih gerakan yang memaksimalkan nilai
    let best = -Infinity;
    moves.forEach(([dx, dy]) => {
      const ns = {
        ...state,
        sx: (state.sx + dx + COLS) % COLS,
        sy: (state.sy + dy + ROWS) % ROWS
      };
      best = Math.max(best, minimax(ns, depth - 1, false));
    });
    return best;
  } else {
    // MIN node: monster memilih gerakan yang meminimalkan nilai
    let best = Infinity;
    moves.forEach(([dx, dy]) => {
      const ns = {
        ...state,
        mx: (state.mx + dx + COLS) % COLS,
        my: (state.my + dy + ROWS) % ROWS
      };
      best = Math.min(best, minimax(ns, depth - 1, true));
    });
    return best;
  }
}

// ── ALPHA-BETA PRUNING ───────────────────────────────────
/**
 * Root call Alpha-Beta: cari gerakan terbaik dengan pemangkasan
 * @param {object} state
 * @param {number} depth
 * @returns {{ dir: number[], val: number }}
 */
function alphaBetaRoot(state, depth) {
  const moves = validMoves(state.map, state.mx, state.my);
  if (!moves.length) return { dir: [0, 0], val: -Infinity };

  let best = { dir: moves[0], val: -Infinity };
  let alpha = -Infinity;
  const beta = Infinity;

  moves.forEach(([dx, dy]) => {
    const ns = {
      ...state,
      mx: (state.mx + dx + COLS) % COLS,
      my: (state.my + dy + ROWS) % ROWS
    };
    const val = alphaBeta(ns, depth - 1, false, alpha, beta);
    if (val > best.val) {
      best.val = val;
      best.dir = [dx, dy];
    }
    alpha = Math.max(alpha, val);
  });

  return best;
}

/**
 * Rekursi Alpha-Beta Pruning
 * @param {object} state
 * @param {number} depth
 * @param {boolean} isMax
 * @param {number} alpha - Nilai terbaik yang bisa dijamin MAX player
 * @param {number} beta  - Nilai terbaik yang bisa dijamin MIN player
 * @returns {number}
 */
function alphaBeta(state, depth, isMax, alpha, beta) {
  nodesEvaluated.alphabeta++; // Hitung node yang dievaluasi

  // Base case
  if (depth === 0) return evaluate(state);

  const moves = isMax
    ? validMoves(state.map, state.sx, state.sy)
    : validMoves(state.map, state.mx, state.my);

  if (!moves.length) return evaluate(state);

  if (isMax) {
    let val = -Infinity;
    for (const [dx, dy] of moves) {
      const ns = {
        ...state,
        sx: (state.sx + dx + COLS) % COLS,
        sy: (state.sy + dy + ROWS) % ROWS
      };
      val = Math.max(val, alphaBeta(ns, depth - 1, false, alpha, beta));
      alpha = Math.max(alpha, val);
      // β cutoff: MIN player tidak akan memilih cabang ini
      if (beta <= alpha) break;
    }
    return val;
  } else {
    let val = Infinity;
    for (const [dx, dy] of moves) {
      const ns = {
        ...state,
        mx: (state.mx + dx + COLS) % COLS,
        my: (state.my + dy + ROWS) % ROWS
      };
      val = Math.min(val, alphaBeta(ns, depth - 1, true, alpha, beta));
      beta = Math.min(beta, val);
      // α cutoff: MAX player tidak akan memilih cabang ini
      if (beta <= alpha) break;
    }
    return val;
  }
}
