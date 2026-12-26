// Jump-and-Run 2: Leere Gläser einsammeln (Snake), Tische, volle Gläser und den eigenen Schwanz meiden.
const GLAESER_COLS = 11;
const GLAESER_ROWS = 9;
const GLAESER_START = { c: 5, r: 8 };
const GLAESER_TABLES = [
  { c: 1, r: 1, w: 2, h: 1 }, { c: 8, r: 1, w: 1, h: 1 }, { c: 4, r: 2, w: 2, h: 1 },
  { c: 1, r: 4, w: 1, h: 2 }, { c: 8, r: 4, w: 2, h: 1 }, { c: 5, r: 5, w: 1, h: 1 },
  { c: 3, r: 7, w: 2, h: 1 }, { c: 7, r: 7, w: 1, h: 1 },
];
const GLAESER_EMPTY = [
  { c: 3, r: 0 }, { c: 6, r: 1 }, { c: 10, r: 3 }, { c: 2, r: 6 }, { c: 6, r: 4 }, { c: 9, r: 7 },
  { c: 10, r: 8 }, { c: 0, r: 3 }, { c: 7, r: 2 }, { c: 3, r: 5 },
];
const GLAESER_FULL = [{ c: 2, r: 3 }, { c: 5, r: 3 }, { c: 9, r: 6 }, { c: 4, r: 5 }];
const GLAESER_RESTART_MS = 1000;
const GLAESER_START_STEP_MS = 600; // Zeit pro Feld am Anfang
const GLAESER_SPEEDUP_MS = 35; // so viel schneller pro eingesammeltem Glas
const GLAESER_MIN_STEP_MS = 150;
const GLAESER_GUEST_COLORS = ["#a82a1c", "#3a7a3a", "#7a3a8a", "#c27a1c", "#2a7a8a", "#8a2a4a"];

function startGlaeserGame(onWin) {
  const gameEl = document.getElementById("game");
  const dialogEl = document.getElementById("dialog");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const cell = Math.max(
    20,
    Math.min(
      64,
      Math.floor((window.innerHeight * 0.92 - touchReservedHeight()) / (GLAESER_ROWS + 1)),
      Math.floor((window.innerWidth * 0.95) / GLAESER_COLS)
    )
  );
  const header = cell; // Streifen oben für den Gläser-Zähler
  canvas.width = cell * GLAESER_COLS;
  canvas.height = cell * GLAESER_ROWS + header;
  canvas.id = "glaeser-canvas";
  dialogEl.hidden = true;
  gameEl.appendChild(canvas);
  const pad = addDpad(gameEl, (e) => onKey(e));

  const skipButton = document.createElement("button");
  skipButton.className = "option skip-button";
  skipButton.textContent = "Überspringen";
  skipButton.addEventListener("click", () => {
    stop();
    onWin();
  });
  gameEl.appendChild(skipButton);

  let history, emptyGlasses, lost, restartTimer, stepTimer, dir, nextDir;

  function reset() {
    history = [{ ...GLAESER_START }]; // history[0] = Cowboy, danach der Schwanz
    emptyGlasses = GLAESER_EMPTY.map((g) => ({ ...g }));
    lost = false;
    dir = [0, -1]; // läuft zuerst nach oben
    nextDir = dir;
    scheduleStep();
  }

  function stepDelay() {
    const got = GLAESER_EMPTY.length - emptyGlasses.length;
    return Math.max(GLAESER_MIN_STEP_MS, GLAESER_START_STEP_MS - got * GLAESER_SPEEDUP_MS);
  }

  function scheduleStep() {
    stepTimer = setTimeout(step, stepDelay());
  }

  function isTable(c, r) {
    return GLAESER_TABLES.some((t) => c >= t.c && c < t.c + t.w && r >= t.r && r < t.r + t.h);
  }

  function stop() {
    clearTimeout(restartTimer);
    clearTimeout(stepTimer);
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
    // Mit Schwanz ist eine Umkehr um 180 Grad nicht erlaubt
    const reverses = move[0] === -dir[0] && move[1] === -dir[1];
    if (reverses && history.length > 1) return;
    nextDir = move;
  }

  function step() {
    dir = nextDir;
    const head = history[0];
    const next = { c: head.c + dir[0], r: head.r + dir[1] };
    const outside = next.c < 0 || next.c >= GLAESER_COLS || next.r < 0 || next.r >= GLAESER_ROWS;

    const hitsTail = history.slice(1).some((p) => p.c === next.c && p.r === next.r);
    const hitsFull = GLAESER_FULL.some((g) => g.c === next.c && g.r === next.r);
    const collected = emptyGlasses.findIndex((g) => g.c === next.c && g.r === next.r);
    if (collected >= 0) emptyGlasses.splice(collected, 1);

    const tailLength = GLAESER_EMPTY.length - emptyGlasses.length;

    if (outside || isTable(next.c, next.r) || hitsTail || hitsFull) {
      lost = true;
      draw();
      restartTimer = setTimeout(() => {
        reset();
        draw();
      }, GLAESER_RESTART_MS);
      return;
    }
    history = [next, ...history].slice(0, tailLength + 1);
    if (emptyGlasses.length === 0) {
      stop();
      onWin();
      return;
    }
    draw();
    scheduleStep();
  }

  function draw() {
    const s = cell;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Zähler
    ctx.fillStyle = "rgba(40, 20, 8, 0.85)";
    ctx.fillRect(0, 0, canvas.width, header);
    ctx.fillStyle = "#f3d98a";
    ctx.font = `bold ${Math.floor(s * 0.5)}px Palatino, Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const got = GLAESER_EMPTY.length - emptyGlasses.length;
    ctx.fillText(`Gläser: ${got} / ${GLAESER_EMPTY.length}`, canvas.width / 2, header / 2);

    ctx.save();
    ctx.translate(0, header);

    // Saloonboden mit Kästchen
    ctx.fillStyle = "rgba(150, 100, 50, 0.6)";
    ctx.fillRect(0, 0, canvas.width, s * GLAESER_ROWS);
    ctx.strokeStyle = "rgba(50, 25, 8, 0.55)";
    ctx.lineWidth = 1;
    for (let c = 0; c <= GLAESER_COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * s, 0);
      ctx.lineTo(c * s, s * GLAESER_ROWS);
      ctx.stroke();
    }
    for (let r = 0; r <= GLAESER_ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * s);
      ctx.lineTo(canvas.width, r * s);
      ctx.stroke();
    }

    GLAESER_TABLES.forEach((t) => drawTable(t.c * s, t.r * s, t.w * s, t.h * s, s));
    GLAESER_FULL.forEach((g) => drawGlass(g.c * s, g.r * s, s, true));
    emptyGlasses.forEach((g) => drawGlass(g.c * s, g.r * s, s, false));
    for (let i = history.length - 1; i >= 1; i--) {
      drawFigure(history[i].c * s, history[i].r * s, s, GLAESER_GUEST_COLORS[(i - 1) % GLAESER_GUEST_COLORS.length]);
    }
    drawFigure(history[0].c * s, history[0].r * s, s, "#2c4a7a", true);

    if (lost) {
      ctx.fillStyle = "rgba(60, 10, 5, 0.6)";
      ctx.fillRect(0, 0, canvas.width, s * GLAESER_ROWS);
      ctx.fillStyle = "#f3d98a";
      ctx.font = `bold ${Math.floor(s * 0.8)}px Palatino, Georgia, serif`;
      ctx.fillText("Autsch! Nochmal...", canvas.width / 2, (s * GLAESER_ROWS) / 2);
    }
    ctx.restore();
  }

  function drawTable(x, y, w, h, s) {
    ctx.fillStyle = "#4a2a0e";
    ctx.fillRect(x + s * 0.05, y + s * 0.05, w - s * 0.1, h - s * 0.1);
    ctx.fillStyle = "#8a5a2e";
    ctx.fillRect(x + s * 0.12, y + s * 0.12, w - s * 0.24, h - s * 0.24);
    ctx.strokeStyle = "#2a1608";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + s * 0.05, y + s * 0.05, w - s * 0.1, h - s * 0.1);
  }

  function drawGlass(x, y, s, full) {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.28, y + s * 0.2);
    ctx.lineTo(x + s * 0.72, y + s * 0.2);
    ctx.lineTo(x + s * 0.65, y + s * 0.85);
    ctx.lineTo(x + s * 0.35, y + s * 0.85);
    ctx.closePath();
    ctx.fillStyle = full ? "#e0a020" : "rgba(220, 240, 255, 0.55)";
    ctx.fill();
    ctx.strokeStyle = full ? "#6b4a08" : "#e8f4ff";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (full) {
      ctx.fillStyle = "#fff6d8"; // Schaum
      ctx.fillRect(x + s * 0.28, y + s * 0.2, s * 0.44, s * 0.1);
    }
  }

  function drawFigure(x, y, s, color, isCowboy = false) {
    ctx.fillStyle = color; // Körper
    ctx.fillRect(x + s * 0.3, y + s * 0.45, s * 0.4, s * 0.3);
    ctx.fillStyle = "#4a2a0e"; // Beine
    ctx.fillRect(x + s * 0.3, y + s * 0.75, s * 0.15, s * 0.2);
    ctx.fillRect(x + s * 0.55, y + s * 0.75, s * 0.15, s * 0.2);
    ctx.fillStyle = "#f0c9a0"; // Gesicht
    ctx.beginPath();
    ctx.arc(x + s / 2, y + s * 0.38, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
    if (isCowboy) {
      ctx.fillStyle = "#6b3a14"; // Hut
      ctx.fillRect(x + s * 0.2, y + s * 0.26, s * 0.6, s * 0.06);
      ctx.fillRect(x + s * 0.35, y + s * 0.12, s * 0.3, s * 0.16);
    }
  }

  document.addEventListener("keydown", onKey);
  reset();
  draw();
}
