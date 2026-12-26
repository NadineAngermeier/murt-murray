// Touch-Steuerung für Mobilgeräte: Bildschirm-Buttons, wenn der Hauptzeiger ein Finger ist (keine Maus/Tastatur).
// Die Buttons rufen dieselben Tasten-Handler auf wie die Tastatur.

function isTouchDevice() {
  return window.matchMedia("(pointer: coarse)").matches;
}

// Platz, den das Steuerkreuz im Hochformat unter dem Spielfeld braucht (px)
function touchReservedHeight() {
  return isTouchDevice() && window.innerHeight > window.innerWidth ? 130 : 0;
}

function createTouchControls(parent, className, buttons, onKey) {
  if (!isTouchDevice()) return null;
  const box = document.createElement("div");
  box.className = className;
  for (const b of buttons) {
    const button = document.createElement("button");
    button.className = `touch-btn ${b.cls}`;
    button.textContent = b.label;
    button.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onKey({ key: b.key, repeat: false, preventDefault() {} });
    });
    box.appendChild(button);
  }
  parent.appendChild(box);
  return box;
}

function addDpad(parent, onKey) {
  return createTouchControls(
    parent,
    "touch-dpad",
    [
      { key: "ArrowUp", label: "▲", cls: "up" },
      { key: "ArrowLeft", label: "◀", cls: "left" },
      { key: "ArrowDown", label: "▼", cls: "down" },
      { key: "ArrowRight", label: "▶", cls: "right" },
    ],
    onKey
  );
}

function addDuelButtons(parent, onKey) {
  return createTouchControls(
    parent,
    "touch-duell",
    [
      { key: "s", label: "Murt", cls: "murt" },
      { key: "l", label: "Nancy", cls: "nancy" },
    ],
    onKey
  );
}
