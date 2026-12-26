// Puzzle: Den zerschnittenen Zettel wieder zusammensetzen. Ein Stück anklicken, dann ein Feld im Raster anklicken.
const PUZZLE_IMAGE = "assets/GeheimeEinladung.png";
const PUZZLE_COLS = 3;
const PUZZLE_ROWS = 4;
const PUZZLE_RATIO = 2 / 3; // Breite : Höhe des Bildes (1024 x 1536)
const PUZZLE_HUD_PX = 44;
const PUZZLE_DONE_MS = 2200;

function startZettelPuzzle(onWin) {
  const gameEl = document.getElementById("game");
  const dialogEl = document.getElementById("dialog");
  dialogEl.hidden = true;

  const total = PUZZLE_COLS * PUZZLE_ROWS;
  let slots = new Array(total).fill(null); // slots[i] = Stück-Nummer im Feld i (richtig, wenn gleich i)
  let tray = shuffle([...Array(total).keys()]); // Stück-Nummern, die noch nicht im Raster liegen
  let selected = null;
  let done = false;
  let timer;

  const overlay = document.createElement("div");
  overlay.id = "puzzle-overlay";
  const hud = document.createElement("div");
  hud.className = "puzzle-hud";
  const area = document.createElement("div");
  area.className = "puzzle-area";
  const board = document.createElement("div");
  board.className = "puzzle-board";
  const trayEl = document.createElement("div");
  trayEl.className = "puzzle-tray";
  area.append(board, trayEl);
  overlay.append(hud, area);
  gameEl.appendChild(overlay);

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  // Größen so wählen, dass Raster und Ablage in den Bildschirm passen (hoch: untereinander, quer: nebeneinander)
  function layout() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const pieceRatio = (PUZZLE_RATIO / PUZZLE_COLS) * PUZZLE_ROWS; // Breite / Höhe eines Stücks
    const portrait = H > W;
    let boardW, trayPieceW;
    if (portrait) {
      trayPieceW = Math.floor((W * 0.96) / 6) - 4;
      const trayH = 2 * (trayPieceW / pieceRatio) + 12;
      const boardH = H - PUZZLE_HUD_PX - trayH - 28;
      boardW = Math.min(W * 0.96, boardH * PUZZLE_RATIO);
    } else {
      const boardH = H - PUZZLE_HUD_PX - 16;
      boardW = boardH * PUZZLE_RATIO;
      const trayAreaW = W - boardW - 36;
      trayPieceW = Math.min(Math.floor(trayAreaW / 6) - 6, ((H - PUZZLE_HUD_PX - 16) / 2) * pieceRatio - 6);
    }
    boardW = Math.max(boardW, 60);
    trayPieceW = Math.max(trayPieceW, 20);
    area.style.flexDirection = portrait ? "column" : "row";
    board.style.width = `${boardW}px`;
    board.style.height = `${boardW / PUZZLE_RATIO}px`;
    trayEl.style.gridTemplateColumns = `repeat(6, ${trayPieceW}px)`;
    trayEl.style.gridAutoRows = `${trayPieceW / pieceRatio}px`;
  }

  function styleAsPiece(el, id) {
    const col = id % PUZZLE_COLS;
    const row = Math.floor(id / PUZZLE_COLS);
    el.style.backgroundImage = `url("${PUZZLE_IMAGE}")`;
    el.style.backgroundSize = `${PUZZLE_COLS * 100}% ${PUZZLE_ROWS * 100}%`;
    el.style.backgroundPosition = `${(col / (PUZZLE_COLS - 1)) * 100}% ${(row / (PUZZLE_ROWS - 1)) * 100}%`;
  }

  function render() {
    board.style.gridTemplateColumns = `repeat(${PUZZLE_COLS}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${PUZZLE_ROWS}, 1fr)`;
    board.replaceChildren();
    slots.forEach((id, i) => {
      const slot = document.createElement("div");
      slot.className = "puzzle-slot";
      if (id !== null) {
        const piece = document.createElement("div");
        piece.className = "puzzle-piece";
        styleAsPiece(piece, id);
        slot.appendChild(piece);
      }
      slot.addEventListener("click", () => onSlot(i));
      board.appendChild(slot);
    });
    trayEl.replaceChildren();
    tray.forEach((id) => {
      const piece = document.createElement("div");
      piece.className = "puzzle-piece tray-piece" + (id === selected ? " selected" : "");
      styleAsPiece(piece, id);
      piece.addEventListener("click", () => onTrayPiece(id));
      trayEl.appendChild(piece);
    });
  }

  function onTrayPiece(id) {
    if (done) return;
    selected = selected === id ? null : id;
    hud.textContent = selected === null ? "Wähle ein Stück aus" : "Tippe auf das Feld, wo es hingehört";
    render();
  }

  function onSlot(i) {
    if (done) return;
    const old = slots[i];
    if (selected === null) {
      if (old === null) return;
      // Platziertes Stück wieder aufnehmen
      slots[i] = null;
      tray.push(old);
      selected = old;
    } else {
      tray = tray.filter((id) => id !== selected);
      slots[i] = selected;
      selected = null;
      if (old !== null) {
        tray.push(old);
        selected = old; // getauschtes Stück ist gleich ausgewählt
      }
    }
    hud.textContent = selected === null ? "Wähle ein Stück aus" : "Tippe auf das Feld, wo es hingehört";
    checkDone();
    render();
  }

  function checkDone() {
    if (slots.some((id) => id === null)) return;
    if (slots.every((id, i) => id === i)) {
      done = true;
      selected = null;
      hud.textContent = "Der Zettel ist wieder ganz!";
      timer = setTimeout(() => {
        stop();
        onWin();
      }, PUZZLE_DONE_MS);
    } else {
      hud.textContent = "Noch nicht ganz richtig – tauscht Stücke";
    }
  }

  function stop() {
    clearTimeout(timer);
    window.removeEventListener("resize", layout);
    overlay.remove();
  }

  hud.textContent = "Wähle ein Stück aus";
  window.addEventListener("resize", layout);
  layout();
  render();
}
