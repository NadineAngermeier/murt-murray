// Suchspiel: Das Suchbild wird gezeigt, der Spieler hat drei Klicks, um den goldenen Revolver zu finden.
const SUCHE_IMAGE = "assets/Suchbild.png";
const SUCHE_ATTEMPTS = 3;
// Bereich des Revolvers als Anteil der Bildbreite/-höhe (Bild liegt auf der Truhe neben der Staffelei)
const SUCHE_TARGET = { x1: 0.62, x2: 0.715, y1: 0.625, y2: 0.685 };
const SUCHE_FALLBACK_RATIO = 1536 / 1024; // Seitenverhältnis des Bildes, falls es noch nicht geladen ist
const SUCHE_RESULT_MS = 1500;

function startSuchspiel(onWin) {
  const gameEl = document.getElementById("game");
  const dialogEl = document.getElementById("dialog");
  dialogEl.hidden = true;

  const overlay = document.createElement("div");
  overlay.id = "suche-overlay";
  const img = document.createElement("img");
  img.src = SUCHE_IMAGE;
  img.alt = "Suchbild: Finde den goldenen Revolver";
  const hud = document.createElement("div");
  hud.className = "suche-hud";
  overlay.append(img, hud);
  gameEl.appendChild(overlay);

  let attempts, done, markers, timer;

  function reset() {
    attempts = SUCHE_ATTEMPTS;
    done = false;
    markers.forEach((m) => m.remove());
    markers = [];
    hud.textContent = `Finde den goldenen Revolver! Versuche: ${attempts}`;
  }

  // Wo das Bild (object-fit: contain) tatsächlich auf dem Bildschirm liegt
  function imageBox() {
    const rect = img.getBoundingClientRect();
    const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : SUCHE_FALLBACK_RATIO;
    const width = Math.min(rect.width, rect.height * ratio);
    const height = width / ratio;
    return {
      left: rect.left + (rect.width - width) / 2,
      top: rect.top + (rect.height - height) / 2,
      width,
      height,
    };
  }

  function addMarker(className, text, clientX, clientY) {
    const rect = overlay.getBoundingClientRect();
    const marker = document.createElement("div");
    marker.className = className;
    marker.textContent = text;
    marker.style.left = `${clientX - rect.left}px`;
    marker.style.top = `${clientY - rect.top}px`;
    overlay.appendChild(marker);
    markers.push(marker);
  }

  function stop() {
    clearTimeout(timer);
    overlay.remove();
  }

  function onClick(e) {
    if (done) return;
    const box = imageBox();
    const fx = (e.clientX - box.left) / box.width;
    const fy = (e.clientY - box.top) / box.height;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return; // Klick neben dem Bild zählt nicht

    const hit = fx >= SUCHE_TARGET.x1 && fx <= SUCHE_TARGET.x2 && fy >= SUCHE_TARGET.y1 && fy <= SUCHE_TARGET.y2;
    if (hit) {
      done = true;
      const cx = box.left + ((SUCHE_TARGET.x1 + SUCHE_TARGET.x2) / 2) * box.width;
      const cy = box.top + ((SUCHE_TARGET.y1 + SUCHE_TARGET.y2) / 2) * box.height;
      addMarker("suche-marker suche-found", "", cx, cy);
      hud.textContent = "Gefunden!";
      timer = setTimeout(() => {
        stop();
        onWin();
      }, SUCHE_RESULT_MS);
      return;
    }

    attempts--;
    addMarker("suche-marker suche-miss", "✗", e.clientX, e.clientY);
    if (attempts > 0) {
      hud.textContent = `Daneben! Versuche: ${attempts}`;
    } else {
      done = true;
      hud.textContent = "Nicht gefunden! Nochmal...";
      timer = setTimeout(reset, SUCHE_RESULT_MS);
    }
  }

  markers = [];
  img.addEventListener("click", onClick);
  reset();
}
