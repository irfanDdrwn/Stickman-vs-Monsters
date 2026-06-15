// ═══════════════════════════════════════════════════════
//  draw.js — Fungsi rendering canvas
// ═══════════════════════════════════════════════════════

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function drawAll(map, stickman, stickman2, monsters, lives, lives2, playerMode) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#08080f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawMap(map);
  if (lives > 0) drawStickman(stickman, '#aaffee', 'P1');
  if (playerMode === 'hvh' && lives2 > 0) drawStickman(stickman2, '#ffaa44', 'P2');
  drawMonsters(monsters, stickman.powered || (playerMode==='hvh' && stickman2.powered));
  drawHUD(lives, lives2, playerMode);
}

function drawMap(map) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = map[r][c];
      const x = c * CELL, y = r * CELL;
      if (cell === 1) {
        ctx.fillStyle = '#1a1a40';
        ctx.fillRect(x, y, CELL, CELL);
        ctx.strokeStyle = '#2233aa';
        ctx.lineWidth = 1;
        ctx.strokeRect(x+0.5, y+0.5, CELL-1, CELL-1);
      } else if (cell === 2) {
        ctx.fillStyle = '#ffee88';
        ctx.beginPath();
        ctx.arc(x+CELL/2, y+CELL/2, 2.5, 0, Math.PI*2);
        ctx.fill();
      } else if (cell === 3) {
        ctx.fillStyle = '#00ffcc';
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x+CELL/2, y+CELL/2, 5, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }
}

function drawStickman(player, color, label) {
  const x = player.x * CELL + CELL/2;
  const y = player.y * CELL + CELL/2;
  const s = CELL * 0.38;
  const col = player.powered ? '#00ffcc' : color;

  ctx.save();
  ctx.strokeStyle = col; ctx.fillStyle = col;
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.shadowColor = col;
  ctx.shadowBlur  = player.powered ? 14 : 6;

  // Kepala
  ctx.beginPath(); ctx.arc(x, y-s*0.85, s*0.32, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  // Badan
  ctx.beginPath(); ctx.moveTo(x, y-s*0.53); ctx.lineTo(x, y+s*0.2); ctx.stroke();
  // Tangan
  ctx.beginPath(); ctx.moveTo(x-s*0.4, y-s*0.15); ctx.lineTo(x+s*0.4, y-s*0.15); ctx.stroke();
  // Kaki
  ctx.beginPath(); ctx.moveTo(x, y+s*0.2); ctx.lineTo(x-s*0.3, y+s*0.65); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y+s*0.2); ctx.lineTo(x+s*0.3, y+s*0.65); ctx.stroke();
  // Mata
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.arc(x-s*0.1, y-s*0.9, 1.5, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+s*0.1, y-s*0.9, 1.5, 0, Math.PI*2); ctx.fill();

  // Label P1 / P2
  ctx.shadowBlur = 0;
  ctx.fillStyle = col;
  ctx.font = 'bold 8px Share Tech Mono';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y - s*1.3);

  ctx.restore();
}

function drawMonsters(monsters, isPowered) {
  monsters.forEach(m => {
    const x = m.x*CELL+CELL/2, y = m.y*CELL+CELL/2, r = CELL*0.42;
    ctx.save();
    ctx.shadowColor = m.color; ctx.shadowBlur = 12;
    ctx.fillStyle = isPowered ? '#2244aa' : m.color;
    ctx.beginPath();
    ctx.arc(x, y-r*0.2, r, Math.PI, 0);
    ctx.lineTo(x+r, y+r*0.5);
    for (let i=3;i>=0;i--) {
      const wx = x-r+(r*2/3)*(3-i);
      ctx.quadraticCurveTo(wx+r/3, y+r*0.8, wx, y+r*0.5);
    }
    ctx.lineTo(x-r, y-r*0.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.ellipse(x-r*0.3,y-r*0.3,r*0.22,r*0.28,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x+r*0.3,y-r*0.3,r*0.22,r*0.28,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = isPowered?'#ff0000':'#0000cc';
    ctx.beginPath(); ctx.arc(x-r*0.25,y-r*0.3,r*0.12,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+r*0.35,y-r*0.3,r*0.12,0,Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = m.color+'cc';
    ctx.font = '7px Share Tech Mono'; ctx.textAlign='center';
    ctx.fillText(m.name, x, y-r-3);
  });
}

function drawHUD(lives, lives2, playerMode) {
  for (let i=0;i<lives;i++) {
    const lx=8+i*16, ly=canvas.height-14;
    ctx.strokeStyle='#aaffee'; ctx.fillStyle='#aaffee'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(lx+4,ly,3.5,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(lx+4,ly+3.5); ctx.lineTo(lx+4,ly+9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx+1,ly+5.5); ctx.lineTo(lx+7,ly+5.5); ctx.stroke();
  }
  if (playerMode === 'hvh') {
    for (let i=0;i<lives2;i++) {
      const lx=canvas.width-14-i*16, ly=canvas.height-14;
      ctx.strokeStyle='#ffaa44'; ctx.fillStyle='#ffaa44'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(lx+4,ly,3.5,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(lx+4,ly+3.5); ctx.lineTo(lx+4,ly+9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx+1,ly+5.5); ctx.lineTo(lx+7,ly+5.5); ctx.stroke();
    }
  }
}
