// ═══════════════════════════════════════════════════════
//  tree.js — Visualisasi Game Tree (minimal 3 level)
//  Menampilkan node MAX/MIN, nilai, dan node dipangkas
// ═══════════════════════════════════════════════════════

let treeVizData = [];

/**
 * Bangun data tree untuk divisualisasikan
 * Dipanggil setiap kali monster bergerak
 * @param {object} state - State posisi monster & stickman
 * @param {number} depth - Kedalaman (maks 3 untuk visualisasi)
 * @param {string} aiMode - 'minimax' atau 'alphabeta'
 */
function buildTreeViz(state, depth, aiMode) {
  treeVizData = [];
  buildTreeNode(state, Math.min(depth, 3), false, 0, -Infinity, Infinity, 0, aiMode);
  drawTree();
}

/**
 * Rekursi bangun node tree
 */
function buildTreeNode(state, depth, isMax, parentIdx, alpha, beta, level, aiMode) {
  const idx = treeVizData.length;
  const node = {
    idx,
    parentIdx,
    level,
    isMax,
    val: null,
    pruned: false,
    alpha,
    beta
  };
  treeVizData.push(node);

  // Base case
  if (depth === 0) {
    node.val = evaluate(state);
    return node.val;
  }

  const moves = isMax
    ? validMoves(state.map, state.sx, state.sy)
    : validMoves(state.map, state.mx, state.my);

  if (!moves.length) {
    node.val = evaluate(state);
    return node.val;
  }

  // Batasi max 3 cabang per node untuk keterbacaan visualisasi
  const limitedMoves = moves.slice(0, 3);

  if (isMax) {
    let result = -Infinity;
    for (const [dx, dy] of limitedMoves) {
      const ns = {
        ...state,
        sx: (state.sx + dx + COLS) % COLS,
        sy: (state.sy + dy + ROWS) % ROWS
      };
      const childVal = buildTreeNode(ns, depth - 1, false, idx, alpha, beta, level + 1, aiMode);
      result = Math.max(result, childVal);
      alpha = Math.max(alpha, result);

      // Alpha-Beta cutoff pada visualisasi
      if (aiMode === 'alphabeta' && beta <= alpha) {
        // Tambahkan node "dipangkas" sebagai representasi cabang yang tidak dievaluasi
        const pruneNode = {
          idx: treeVizData.length,
          parentIdx: idx,
          level: level + 1,
          isMax: false,
          val: null,
          pruned: true,
          alpha,
          beta
        };
        treeVizData.push(pruneNode);
        break;
      }
    }
    node.val = result;
    return result;
  } else {
    let result = Infinity;
    for (const [dx, dy] of limitedMoves) {
      const ns = {
        ...state,
        mx: (state.mx + dx + COLS) % COLS,
        my: (state.my + dy + ROWS) % ROWS
      };
      const childVal = buildTreeNode(ns, depth - 1, true, idx, alpha, beta, level + 1, aiMode);
      result = Math.min(result, childVal);
      beta = Math.min(beta, result);

      // Alpha-Beta cutoff
      if (aiMode === 'alphabeta' && beta <= alpha) {
        const pruneNode = {
          idx: treeVizData.length,
          parentIdx: idx,
          level: level + 1,
          isMax: true,
          val: null,
          pruned: true,
          alpha,
          beta
        };
        treeVizData.push(pruneNode);
        break;
      }
    }
    node.val = result;
    return result;
  }
}

/**
 * Render game tree ke canvas
 */
function drawTree() {
  const treeCanvas = document.getElementById('treeCanvas');
  const treeCtx = treeCanvas.getContext('2d');
  const W = treeCanvas.width;
  const H = treeCanvas.height;

  treeCtx.clearRect(0, 0, W, H);
  treeCtx.fillStyle = '#0d0d18';
  treeCtx.fillRect(0, 0, W, H);

  if (!treeVizData.length) return;

  const levelH = H / 4.5;

  // Hitung jumlah node per level untuk penempatan horizontal
  const levelCounts = [0, 0, 0, 0, 0];
  treeVizData.forEach(n => { if (n.level < 5) levelCounts[n.level]++; });

  // Hitung posisi setiap node
  const levelPos = [0, 0, 0, 0, 0];
  const positions = {};

  treeVizData.forEach(n => {
    const count = levelCounts[n.level] || 1;
    const slot = levelPos[n.level]++;
    positions[n.idx] = {
      x: W * (slot + 0.5) / count,
      y: 20 + n.level * levelH
    };
  });

  // Gambar garis penghubung (edge)
  treeVizData.forEach(n => {
    if (n.idx === 0) return;
    const p = positions[n.parentIdx];
    const c = positions[n.idx];
    if (!p || !c) return;

    treeCtx.strokeStyle = n.pruned
      ? 'rgba(255,204,0,0.3)'
      : 'rgba(255,255,255,0.15)';
    treeCtx.lineWidth = n.pruned ? 1 : 1.5;
    treeCtx.setLineDash(n.pruned ? [3, 3] : []);
    treeCtx.beginPath();
    treeCtx.moveTo(p.x, p.y);
    treeCtx.lineTo(c.x, c.y);
    treeCtx.stroke();
    treeCtx.setLineDash([]);
  });

  // Gambar node
  treeVizData.forEach(n => {
    const pos = positions[n.idx];
    if (!pos) return;
    const r = 10;

    // Warna berdasarkan tipe node
    if (n.pruned) {
      treeCtx.fillStyle = '#ffcc0066';
      treeCtx.strokeStyle = '#ffcc00';
    } else if (n.isMax) {
      treeCtx.fillStyle = '#00ffcc33';
      treeCtx.strokeStyle = '#00ffcc'; // MAX = hijau (stickman)
    } else {
      treeCtx.fillStyle = '#ff336633';
      treeCtx.strokeStyle = '#ff3366'; // MIN = merah (monster)
    }

    treeCtx.lineWidth = 1.5;
    treeCtx.beginPath();
    treeCtx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    treeCtx.fill();
    treeCtx.stroke();

    // Label isi node
    if (n.pruned) {
      treeCtx.fillStyle = '#ffcc00';
      treeCtx.font = '8px Share Tech Mono';
      treeCtx.textAlign = 'center';
      treeCtx.fillText('✂', pos.x, pos.y + 3);
    } else if (n.val !== null) {
      treeCtx.fillStyle = '#fff';
      treeCtx.font = '7px Share Tech Mono';
      treeCtx.textAlign = 'center';
      treeCtx.fillText(n.val, pos.x, pos.y + 2.5);
    }
  });

  // Label level (MAX / MIN)
  treeCtx.font = '8px Orbitron, monospace';
  treeCtx.textAlign = 'left';

  if (levelCounts[0]) {
    treeCtx.fillStyle = '#ff336688';
    treeCtx.fillText('MIN', 4, 24); // Level 0 = monster (MIN)
  }
  if (levelCounts[1]) {
    treeCtx.fillStyle = '#00ffcc88';
    treeCtx.fillText('MAX', 4, 24 + levelH); // Level 1 = stickman (MAX)
  }
  if (levelCounts[2]) {
    treeCtx.fillStyle = '#ff336688';
    treeCtx.fillText('MIN', 4, 24 + 2 * levelH);
  }
  if (levelCounts[3]) {
    treeCtx.fillStyle = '#00ffcc88';
    treeCtx.fillText('MAX', 4, 24 + 3 * levelH);
  }
}
