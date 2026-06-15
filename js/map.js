// ═══════════════════════════════════════════════════════
//  map.js — Peta permainan & konstanta
//  0=kosong, 1=tembok, 2=dot, 3=power dot, 4=sudah dimakan
// ═══════════════════════════════════════════════════════

const MAP_TEMPLATE = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,1],
  [1,3,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,3,1],
  [1,2,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,2,1,1,1,1,1,1,2,1,2,1,1,2,1],
  [1,2,2,2,2,1,2,2,2,1,1,2,2,2,1,2,2,2,2,1],
  [1,1,1,1,2,1,1,0,0,0,0,0,0,1,1,2,1,1,1,1],
  [1,1,1,1,2,1,0,0,0,0,0,0,0,0,1,2,1,1,1,1],
  [1,1,1,1,2,0,0,0,0,0,0,0,0,0,0,2,1,1,1,1],
  [0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],
  [1,1,1,1,2,0,0,0,0,0,0,0,0,0,0,2,1,1,1,1],
  [1,1,1,1,2,1,0,0,0,0,0,0,0,0,1,2,1,1,1,1],
  [1,1,1,1,2,1,1,0,0,0,0,0,0,1,1,2,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1],
  [1,3,2,1,2,2,2,2,2,0,0,2,2,2,2,2,1,2,3,1],
  [1,1,2,1,2,1,2,1,1,1,1,1,1,2,1,2,1,2,1,1],
  [1,2,2,2,2,1,2,2,2,1,1,2,2,2,1,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const ROWS = 20;
const COLS = 20;
const CELL = Math.floor(500 / COLS); // 25px per sel

/**
 * Cek apakah posisi (x, y) adalah tembok atau di luar peta
 * @param {number[][]} mapData - Array peta aktif
 * @param {number} x - Kolom
 * @param {number} y - Baris
 * @returns {boolean}
 */
function isWall(mapData, x, y) {
  if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return true;
  return mapData[y][x] === 1;
}

/**
 * Dapatkan semua arah gerak yang valid dari posisi (x, y)
 * @param {number[][]} mapData
 * @param {number} x
 * @param {number} y
 * @returns {number[][]} Array pasangan [dx, dy]
 */
function validMoves(mapData, x, y) {
  const dirs = [[1,0], [-1,0], [0,1], [0,-1]];
  return dirs.filter(([dx, dy]) => !isWall(mapData, x + dx, y + dy));
}

/**
 * Hitung jarak Manhattan antara dua titik
 */
function manhattanDist(x1, y1, x2, y2) {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}
