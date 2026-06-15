# 🧍 Stickman vs Monsters
### Adversarial Search AI — Kecerdasan Buatan

Game berbasis Pac-Man di mana player adalah **Stickman** dan musuh adalah **Monster** yang dikendalikan oleh AI menggunakan algoritma **Minimax** dan **Alpha-Beta Pruning**.

---

## 🎮 Cara Menjalankan

Tidak memerlukan instalasi apapun. Cukup:

1. **Clone / download** project ini
2. **Buka `index.html`** di browser (Chrome/Firefox/Edge)
3. Klik **▶ MULAI PERMAINAN**

> Atau gunakan **Live Server** di VS Code untuk pengalaman terbaik:
> - Install ekstensi *Live Server* di VS Code
> - Klik kanan `index.html` → *Open with Live Server*

---

## 📁 Struktur Project

```
stickman-vs-monsters/
├── index.html          # Halaman utama & layout UI
├── css/
│   └── style.css       # Styling lengkap (dark theme, responsive)
└── js/
    ├── map.js          # Data peta & helper fungsi grid
    ├── minimax.js      # Algoritma Minimax & Alpha-Beta Pruning
    ├── tree.js         # Visualisasi game tree
    ├── draw.js         # Rendering canvas (peta, stickman, monster)
    └── game.js         # Game loop, state management, input
```

---

## ⚙️ Fitur

| # | Fitur | Status |
|---|-------|--------|
| 1 | Mode Human vs AI (Minimax) | ✅ |
| 2 | Alpha-Beta Pruning sebagai optimasi | ✅ |
| 3 | Visualisasi Game Tree (3 level) | ✅ |
| 4 | Counter node Minimax vs Alpha-Beta | ✅ |
| 5 | Toggle Minimax murni vs Minimax + α-β | ✅ |
| 6 | Pengaturan kedalaman pencarian (depth 1–5) | ✅ |
| 7 | Indikator giliran & status permainan | ✅ |
| 8 | Tampilan responsif (desktop & mobile) | ✅ |
| 9 | Mode Human vs Human | ✅ (Bonus) |

---

## 🤖 Algoritma AI

### Minimax
Monster (MIN player) meminimalkan jarak ke stickman.  
Stickman (MAX player) memaksimalkan jarak dari monster.

```
function minimax(state, depth, isMax):
  if depth == 0: return evaluate(state)
  if isMax:
    return MAX(minimax(child, depth-1, false) for each child)
  else:
    return MIN(minimax(child, depth-1, true) for each child)
```

### Alpha-Beta Pruning
Memangkas cabang yang tidak perlu dievaluasi:
- **α cutoff**: jika `beta ≤ alpha` pada node MAX → stop
- **β cutoff**: jika `beta ≤ alpha` pada node MIN → stop

---

## 🎯 Kontrol

| Tombol | Aksi |
|--------|------|
| ↑ / W  | Gerak atas |
| ↓ / S  | Gerak bawah |
| ← / A  | Gerak kiri |
| → / D  | Gerak kanan |
| Mobile | Tombol arah di layar |

---

## 🖼️ Screenshot

> Buka `index.html` di browser untuk melihat tampilan langsung.

---

## 📚 Referensi

- Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson. [Bab 5]
- MDN Web Docs — Canvas API: https://developer.mozilla.org
- MIT OpenCourseWare 6.034 AI: https://ocw.mit.edu
