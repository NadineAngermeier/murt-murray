// Duell: Murt (Taste S) gegen Nancy (Taste L), drei Runden. Wer nach dem Erlöschen des roten Lichts
// zuerst drückt, gewinnt die Runde. Wer zu früh drückt, verliert die Runde.
const DUELL_ROUNDS = 3;
const DUELL_COUNT_STEP_MS = 1000; // Zähler 1, 2, 3
const DUELL_WAIT_MIN_MS = 1000; // zufällige Wartezeit bis das Licht ausgeht
const DUELL_WAIT_MAX_MS = 4000;
const DUELL_RESULT_MS = 1800;
const DUELL_PLAYERS = { s: "Murt", l: "Nancy" };

function startDuellGame(onWin, onLose) {
  const gameEl = document.getElementById("game");
  const dialogEl = document.getElementById("dialog");
  dialogEl.hidden = true;

  const overlay = document.createElement("div");
  overlay.id = "duell-overlay";
  const light = document.createElement("div");
  light.className = "duell-light";
  const counter = document.createElement("div");
  counter.className = "duell-counter";
  const message = document.createElement("div");
  message.className = "duell-message";
  const score = document.createElement("div");
  score.className = "duell-score";
  const hint = document.createElement("div");
  hint.className = "duell-hint";
  hint.textContent = "Murt: Taste S  –  Nancy: Taste L";
  overlay.append(light, counter, message, score, hint);
  addDuelButtons(overlay, (e) => onKey(e)); // wird mit dem Overlay entfernt
  gameEl.appendChild(overlay);

  let round, wins, phase, timer;

  function randomWait() {
    return DUELL_WAIT_MIN_MS + Math.random() * (DUELL_WAIT_MAX_MS - DUELL_WAIT_MIN_MS);
  }

  function updateScore() {
    score.textContent = `Murt ${wins.s} : ${wins.l} Nancy`;
  }

  function startRound() {
    round++;
    phase = "countdown";
    light.className = "duell-light";
    message.textContent = `Runde ${round} von ${DUELL_ROUNDS}`;
    let n = 1;
    counter.textContent = n;
    const tick = () => {
      if (n < 3) {
        n++;
        counter.textContent = n;
        timer = setTimeout(tick, DUELL_COUNT_STEP_MS);
      } else {
        counter.textContent = "";
        phase = "wait";
        timer = setTimeout(go, randomWait());
      }
    };
    timer = setTimeout(tick, DUELL_COUNT_STEP_MS);
  }

  function go() {
    phase = "go";
    light.className = "duell-light off";
  }

  function endRound(winner, early, shooter) {
    clearTimeout(timer);
    phase = "result";
    wins[winner]++;
    updateScore();
    message.textContent = early
      ? `${DUELL_PLAYERS[shooter]} hat zu früh geschossen!`
      : `${DUELL_PLAYERS[winner]} war schneller!`;
    timer = setTimeout(
      round < DUELL_ROUNDS ? startRound : () => finish(wins.s > wins.l ? "s" : "l"),
      DUELL_RESULT_MS
    );
  }

  // Das Duell ist vorbei, ein Nochmal gibt es nicht.
  function finish(winner) {
    message.textContent = `${DUELL_PLAYERS[winner]} gewinnt das Duell!`;
    timer = setTimeout(() => {
      stop();
      (winner === "s" ? onWin : onLose)();
    }, DUELL_RESULT_MS);
  }

  function stop() {
    clearTimeout(timer);
    document.removeEventListener("keydown", onKey);
    overlay.remove();
  }

  function onKey(e) {
    const shooter = e.key.toLowerCase();
    if ((shooter !== "s" && shooter !== "l") || e.repeat) return;
    const other = shooter === "s" ? "l" : "s";
    if (phase === "countdown" || phase === "wait") endRound(other, true, shooter);
    else if (phase === "go") endRound(shooter, false, shooter);
  }

  document.addEventListener("keydown", onKey);
  round = 0;
  wins = { s: 0, l: 0 };
  updateScore();
  startRound();
}
