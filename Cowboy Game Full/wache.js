// Jump-and-Run 1: Zur Wache laufen, Boxen, Tränke und herabfallenden Heuballen ausweichen.
const WACHE_COLS = 9;
const WACHE_ROWS = 11;
const WACHE_GOAL = { c: 4, r: 0 };
const WACHE_START = { c: 4, r: 10 };
const WACHE_BOXES = [
  { c: 1, r: 2 }, { c: 6, r: 2 }, { c: 3, r: 3 }, { c: 7, r: 4 }, { c: 1, r: 5 },
  { c: 5, r: 5 }, { c: 8, r: 7 }, { c: 2, r: 8 }, { c: 6, r: 9 },
];
const WACHE_TROUGH = { c: 3, r: 6, w: 2 }; // Tränke belegt zwei Felder nebeneinander
const WACHE_BALE_STEP_MS = 300; // so oft fällt ein Heuballen ein Feld
const WACHE_SPAWN_MIN_MS = 250;
const WACHE_SPAWN_MAX_MS = 900;
const WACHE_RESTART_MS = 1000;

function startWacheGame(onWin) {
  const gameEl = document.getElementById("game");
  const dialogEl = document.getElementById("dialog");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const cell = Math.max(
    20,
    Math.min(56, Math.floor((window.innerHeight * 0.92 - touchReservedHeight()) / WACHE_ROWS), Math.floor((window.innerWidth * 0.95) / WACHE_COLS))
  );
  canvas.width = cell * WACHE_COLS;
  canvas.height = cell * WACHE_ROWS;
  canvas.id = "wache-canvas";
  dialogEl.hidden = true;
  gameEl.appendChild(canvas);
  const pad = addDpad(gameEl, (e) => onKey(e));

  const skipButton = document.createElement("button");
  skipButton.className = "option skip-button";
  skipButton.textContent = "Überspringen";
  skipButton.addEventListener("click", win);
  gameEl.appendChild(skipButton);

  let player, bales, lost, lastStep, nextSpawnIn, lastTime, frameId, restartTimer;

  function reset() {
    player = { ...WACHE_START };
    bales = [];
    lost = false;
    lastStep = 0;
    nextSpawnIn = randomSpawnDelay();
    lastTime = null;
  }

  function randomSpawnDelay() {
    return WACHE_SPAWN_MIN_MS + Math.random() * (WACHE_SPAWN_MAX_MS - WACHE_SPAWN_MIN_MS);
  }

  function hitsObstacle() {
    if (WACHE_BOXES.some((b) => b.c === player.c && b.r === player.r)) return true;
    const t = WACHE_TROUGH;
    if (player.r === t.r && player.c >= t.c && player.c < t.c + t.w) return true;
    return bales.some((b) => b.c === player.c && b.r === player.r);
  }

  function checkLoss() {
    if (lost || !hitsObstacle()) return;
    lost = true;
    restartTimer = setTimeout(reset, WACHE_RESTART_MS);
  }

  function win() {
    stop();
    onWin();
  }

  function stop() {
    cancelAnimationFrame(frameId);
    clearTimeout(restartTimer);
    document.removeEventListener("keydown", onKey);
    canvas.remove();
    skipButton.remove();
    if (pad) pad.remove();
  }

  function onKey(e) {
    const moves = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    if (lost) return;
    player.c = Math.min(WACHE_COLS - 1, Math.max(0, player.c + move[0]));
    player.r = Math.min(WACHE_ROWS - 1, Math.max(0, player.r + move[1]));
    if (player.c === WACHE_GOAL.c && player.r === WACHE_GOAL.r) return win();
    checkLoss();
  }

  function update(dt) {
    if (lost) return;
    nextSpawnIn -= dt;
    if (nextSpawnIn <= 0) {
      const c = Math.floor(Math.random() * WACHE_COLS);
      // Über dem Wache-Haus beginnt der Ballen eine Reihe tiefer, damit er das Ziel nicht verdeckt
      bales.push({ c, r: c === WACHE_GOAL.c ? 1 : 0 });
      nextSpawnIn = randomSpawnDelay();
    }
    lastStep += dt;
    while (lastStep >= WACHE_BALE_STEP_MS) {
      lastStep -= WACHE_BALE_STEP_MS;
      bales.forEach((b) => b.r++);
      bales = bales.filter((b) => b.r < WACHE_ROWS);
    }
    checkLoss();
  }

  function frame(time) {
    if (lastTime !== null) update(time - lastTime);
    lastTime = time;
    draw();
    frameId = requestAnimationFrame(frame);
  }

  function draw() {
    const s = cell;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Feld mit Kästchen
    ctx.fillStyle = "rgba(235, 210, 160, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(70, 40, 15, 0.55)";
    ctx.lineWidth = 1;
    for (let c = 0; c <= WACHE_COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * s, 0);
      ctx.lineTo(c * s, canvas.height);
      ctx.stroke();
    }
    for (let r = 0; r <= WACHE_ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * s);
      ctx.lineTo(canvas.width, r * s);
      ctx.stroke();
    }

    drawWache(WACHE_GOAL.c * s, WACHE_GOAL.r * s, s);
    WACHE_BOXES.forEach((b) => drawBox(b.c * s, b.r * s, s));
    drawTrough(WACHE_TROUGH.c * s, WACHE_TROUGH.r * s, s, WACHE_TROUGH.w);
    bales.forEach((b) => drawBale(b.c * s, b.r * s, s));
    drawCowboy(player.c * s, player.r * s, s);

    if (lost) {
      ctx.fillStyle = "rgba(60, 10, 5, 0.6)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f3d98a";
      ctx.font = `bold ${Math.floor(s * 0.8)}px Palatino, Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillText("Autsch! Nochmal...", canvas.width / 2, canvas.height / 2);
    }
  }

  function drawWache(x, y, s) {
    ctx.fillStyle = "#8a5a2e";
    ctx.fillRect(x + s * 0.1, y + s * 0.35, s * 0.8, s * 0.6);
    ctx.fillStyle = "#a82a1c";
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.38);
    ctx.lineTo(x + s / 2, y + s * 0.05);
    ctx.lineTo(x + s, y + s * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f3d98a";
    ctx.font = `bold ${Math.floor(s * 0.2)}px Palatino, Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("WACHE", x + s / 2, y + s * 0.62);
    ctx.fillStyle = "#3e2411";
    ctx.fillRect(x + s * 0.4, y + s * 0.68, s * 0.2, s * 0.27);
  }

  function drawBox(x, y, s) {
    ctx.fillStyle = "#a9733a";
    ctx.fillRect(x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8);
    ctx.strokeStyle = "#4a2a0e";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8);
    ctx.beginPath();
    ctx.moveTo(x + s * 0.1, y + s * 0.1);
    ctx.lineTo(x + s * 0.9, y + s * 0.9);
    ctx.moveTo(x + s * 0.9, y + s * 0.1);
    ctx.lineTo(x + s * 0.1, y + s * 0.9);
    ctx.stroke();
  }

  function drawTrough(x, y, s, w) {
    ctx.fillStyle = "#6b4220";
    ctx.fillRect(x + s * 0.05, y + s * 0.25, s * w - s * 0.1, s * 0.55);
    ctx.fillStyle = "#4a9ad0";
    ctx.fillRect(x + s * 0.15, y + s * 0.35, s * w - s * 0.3, s * 0.3);
    ctx.strokeStyle = "#2a1608";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + s * 0.05, y + s * 0.25, s * w - s * 0.1, s * 0.55);
  }

  function drawBale(x, y, s) {
    ctx.fillStyle = "#e0b83a";
    ctx.fillRect(x + s * 0.08, y + s * 0.15, s * 0.84, s * 0.7);
    ctx.strokeStyle = "#8a6a14";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + s * 0.08, y + s * 0.15, s * 0.84, s * 0.7);
    ctx.beginPath();
    for (const f of [0.35, 0.65]) {
      ctx.moveTo(x + s * f, y + s * 0.15);
      ctx.lineTo(x + s * f, y + s * 0.85);
    }
    ctx.stroke();
  }

  function drawCowboy(x, y, s) {
    ctx.fillStyle = "#2c4a7a"; // Körper
    ctx.fillRect(x + s * 0.3, y + s * 0.45, s * 0.4, s * 0.3);
    ctx.fillStyle = "#4a2a0e"; // Beine
    ctx.fillRect(x + s * 0.3, y + s * 0.75, s * 0.15, s * 0.2);
    ctx.fillRect(x + s * 0.55, y + s * 0.75, s * 0.15, s * 0.2);
    ctx.fillStyle = "#f0c9a0"; // Gesicht
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s * 0.38, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b3a14"; // Hut
    ctx.fillRect(x + s * 0.2, y + s * 0.26, s * 0.6, s * 0.06);
    ctx.fillRect(x + s * 0.35, y + s * 0.12, s * 0.3, s * 0.16);
  }

  document.addEventListener("keydown", onKey);
  reset();
  frameId = requestAnimationFrame(frame);
}
