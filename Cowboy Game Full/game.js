// Jede Szene: Hintergrund, Text und Antwortoptionen (label + Ziel-Szene).
const scenes = {
  titel: {
    background: "assets/Start.PNG",
    backgroundPosition: "center 25%", // Hochformat-Bild: Gesicht im Querformat sichtbar halten
    title: true,
    text: "Murt Murray und der goldene Revolver",
    options: [{ label: "Start", next: "start" }],
  },
  start: {
    background: "assets/LeereHuette.png",
    text:
      "Du bist Murt Murray, ein stadtbekannter Cowboy mit einem murrigen Aussehen " +
      "aber einem weichen Kern. Du wachst eines Morgens auf und wie jeden Morgen " +
      "greifst du als Erstes zu deinem goldenen Revolver. Doch oh Schreck... " +
      "der Revolver ist weg!",
    options: [{ label: "Weiter", next: "weiter" }],
  },
  weiter: {
    background: "assets/LeereHuette.png",
    text:
      "Du suchst die ganze Hütte ab. Gestern hattest du ihn noch! Wie jede Nacht " +
      "gehst du mit dem Revolver neben deinem Kissen schlafen. Die Tür steht offen, " +
      "jemand muss ihn gestohlen haben!",
    options: [{ label: "Weiter", next: "suche" }],
  },
  suche: {
    background: "assets/Suchbild.png",
    text:
      "Zum Glück hast du deinen zweiten goldenen Revolver besser versteckt. Schnell! " +
      "Suche ihn in deiner Hütte!",
    options: [
      {
        label: "Starte das Spiel",
        run: () => startSuchspiel(() => showScene("sheriff")),
      },
    ],
  },
  sheriff: {
    background: "assets/LeereHuette.png",
    text:
      "Es gibt nur eine sinnvolle Lösung: Du musst den Sheriff um Hilfe bitten. " +
      "Zum Glück ist dein Notfall-Revolver noch in seinem Versteck zwischen den " +
      "Malsachen. Du greifst ihn und machst dich auf den Weg zur Wache.",
    options: [{ label: "Weiter", next: "wegZurWache" }],
  },
  wegZurWache: {
    background: "assets/WegZurWache.png",
    text:
      "Begib dich zur Wache! Doch Achtung: Falle nicht über Strohballen, Boxen " +
      "oder die Tränke! Weiche ihnen aus. Nutze die Pfeiltasten.",
    options: [
      {
        label: "Starte das Spiel",
        run: () => startWacheGame(() => showScene("sheriffDialog")),
      },
    ],
  },
  sheriffDialog: {
    background: "assets/Sheriff.PNG",
    text:
      "Du hast es zur Wache geschafft und dort sitzt sie schon: Sheriff Sabby Steel. " +
      "Nicht nur ihre Absätze sind aus Stahl sondern auch ihre Gefängniszellen. " +
      "Mit ihrer Durchsetzungsfähigkeit hat sie schon den ein oder anderen Kriminellen " +
      "hinter Gitter gebracht und sie ist immer für einen Kriminalfall zu haben!",
    options: [{ label: "Weiter", next: "sheriffFrage" }],
  },
  sheriffFrage: {
    background: "assets/Sheriff.PNG",
    text:
      "Du erzählst ihr was passiert ist und sie lächelt. \"Wo hast du ihn zuletzt " +
      "gesehen?\" Nun, du bist sicher, du hattest ihn neben deinem Kopfkissen gelegt. " +
      "Doch letzte Nacht im Saloon warst du doch etwas beschwipst. Das willst du " +
      "aber nur ungern zugeben...",
    options: [
      {
        label: "Lüge und sag du bist dir ganz sicher, dass er neben deinem Kopfkissen lag.",
        next: "sheriffLuege",
      },
      { label: "Nun gut, im Saloon hatte ich auf jeden Fall", next: "sheriffSaloon" },
    ],
  },
  sheriffLuege: {
    background: "assets/Sheriff.PNG",
    text:
      "Sie lacht. \"Gestern Nacht habe ich dich aber im Saloon spät noch singen hören. " +
      "Lässt du da nicht etwas aus?\" Peinlich berührt gibst du zu, dass er im Saloon " +
      "sein könnte.",
    options: [{ label: "Weiter", next: "saloon" }],
  },
  sheriffSaloon: {
    background: "assets/Sheriff.PNG",
    text: "Aha! Dann lass uns doch als erstes dort nachfragen.",
    options: [{ label: "Weiter", next: "saloon" }],
  },
  saloon: {
    background: "assets/Wirtin.PNG",
    text:
      "Ihr betretet den Saloon. Ein prunkvoller Ort, schon jetzt voll mit Gästen. " +
      "Am Tresen steht die Wirtin: Nancy Nightingale - die Nachteule der Stadt, mit " +
      "der man sich aber besser nicht anlegen sollte. Auf dem Tresen sitzt Izzy McClaw, " +
      "sie verteidigt den Saloon vor unwillkommenen Gästen. \"Na? Was darfs heute sein?\"",
    options: [
      { label: "Hast du meinen Revolver gesehen??", next: "saloonRevolver" },
      {
        label: "Hallo Nancy, hallo Izzy. Schön bei euch, wie immer. Ich hab eine lustige Geschichte...",
        next: "saloonGeschichte",
      },
    ],
  },
  saloonRevolver: {
    background: "assets/Wirtin.PNG",
    text:
      "Nancy schüttelt den Kopf: \"Na, so unfreundliche Gäste mögen wir am Morgen aber " +
      "gar nicht.\" Izzy faucht. Du schreckst zurück, hebst entschuldigend die Hände und " +
      "murmelst \"'tschuldigung, 'tschuldigung\". Sabby lacht.",
    options: [{ label: "Weiter", next: "saloonErzaehlen" }],
  },
  saloonGeschichte: {
    background: "assets/Wirtin.PNG",
    text: "Nancy grinst. \"Na dann lass mal hören!\"",
    options: [{ label: "Weiter", next: "saloonErzaehlen" }],
  },
  saloonErzaehlen: {
    background: "assets/Wirtin.PNG",
    text:
      "Du erzählst was passiert ist. Nancy hebt überlegend die Hand ans Kinn, schüttelt " +
      "den Kopf und sagt dann: \"Ach, heute ist so viel los, da kann ich kaum einen klaren " +
      "Gedanken fassen. All die Tische müssen noch abgeräumt werden.\" Du weißt schon, " +
      "was das bedeutet. \"Ich kümmere mich drum.\"",
    options: [{ label: "Weiter", next: "glaeser" }],
  },
  glaeser: {
    background: "assets/Wirtin.PNG",
    text:
      "Sammle die leeren Gläser ein! Nicht die vollen. Doch Achtung: Die Gäste wollen " +
      "ihren Pfand! Lauf schnell vor ihnen weg! Navigiere über die Pfeiltasten.",
    options: [
      {
        label: "Starte das Spiel",
        run: () => startGlaeserGame(() => showScene("glaeserGeschafft")),
      },
    ],
  },
  glaeserGeschafft: {
    background: "assets/Wirtin.PNG",
    text:
      "Geschafft! Du hast alle Gläser eingesammelt. Du hebst die Gläser in die Luft und " +
      "die Wirtin pfeift. Alle Saloon-Gäste begeben sich murrend auf ihre Plätze. Du " +
      "übergibst die Gläser Nancy.",
    options: [{ label: "Weiter", next: "markt" }],
  },
  markt: {
    background: "assets/Wirtin.PNG",
    text:
      "\"Danke dir. Als ich dir beim Laufen zugesehen habe, ist mir gerade etwas " +
      "eingefallen. Ich habe vorhin eine geheime Nachricht erhalten, die für euch auch " +
      "interessant sein könnte. Den Zettel habe ich bereits zerschnitten, aber hier.\" " +
      "Sie übergibt euch den Zettel.",
    options: [{ label: "Weiter", next: "zettel" }],
  },
  zettel: {
    background: "assets/Wirtin.PNG",
    text:
      "Fügt die Stücke wieder zusammen. Wählt ein Stück aus und positioniert es an der " +
      "richtigen Stelle.",
    options: [
      {
        label: "Starte das Spiel",
        run: () => startZettelPuzzle(() => showScene("nacht")),
      },
    ],
  },
  nacht: {
    background: "assets/Nacht.png",
    text:
      "In der Nacht machst du dich mit Sabby auf den Weg in die Lagerhalle. Ihr betretet " +
      "die Halle. Leise Stimmen sind zu hören und ihr seht ein wenig Licht. Ihr folgt dem " +
      "Licht in den Hinterraum.",
    options: [{ label: "Weiter", next: "revolver" }],
  },
  revolver: {
    background: "assets/Revolver.PNG",
    text:
      "Doch Überraschung! Kaum habt ihr die Tür geöffnet, seht ihr Nancy dahinter, " +
      "grinsend mit dem goldenen Revolver in der Hand! Dahinter zeigen zwei ihrer " +
      "Saloon-Gänger mit ihrem Revolver auf dich. Mist, sie nehmen dir den Pfand wohl " +
      "doch übel. Nancy lacht: \"Das war doch wirklich zu einfach.\"",
    options: [{ label: "Weiter", next: "revolverNancy" }],
  },
  revolverNancy: {
    background: "assets/Revolver.PNG",
    text:
      "\"Nachdem du in meinem Saloon betrunken eingedöst bist, konnte ich dir den " +
      "goldenen Revolver schnell entwenden, bevor dich einer meiner Gäste nach Hause " +
      "getragen hat. Doch was soll ich mit nur einem goldenen Revolver? Ich musste den " +
      "zweiten haben.\"",
    options: [
      {
        label: "Streite es ab und sage, du hast den zweiten auch verloren.",
        next: "revolverAbstreiten",
      },
      { label: "Bleibe ruhig und frage, was ihr Plan ist.", next: "duell" },
    ],
  },
  revolverAbstreiten: {
    background: "assets/Revolver.PNG",
    text:
      "Sie lacht und deutet auf deinen Gürtel. Leider ist dein goldener Revolver klar zu " +
      "sehen. Die Schurken entsichern ihre Waffen und du hebst die Hände.",
    options: [{ label: "Weiter", next: "duell" }],
  },
  duell: {
    background: "assets/Revolver.PNG",
    text:
      "Nancy sagt: \"Du weißt, ich bin ehrlich und ehrenhaft. Also lass uns ehrlich um " +
      "die Revolver spielen. Ein Schussduell. Erzielst du den ersten Treffer, so erhältst " +
      "du beide Revolver und das Bier heute geht auf mich. Gewinne ich, bekomme ich beide " +
      "und du wirst dich nie drüber beschweren.\"",
    options: [{ label: "Weiter", next: "duellRegeln" }],
  },
  duellRegeln: {
    background: "assets/Revolver.PNG",
    text:
      "Dir bleibt keine andere Wahl. Du willigst ein. Bei Ablauf des roten Lichts könnt " +
      "ihr schießen. Murt drückt mit der Taste \"S\" ab, Nancy mit der Taste \"L\". " +
      "\"Die Beste aus 3 gewinnt\", lacht Nancy.",
    options: [
      {
        label: "Starte das Spiel",
        run: () =>
          startDuellGame(
            () => showScene("duellGewonnen"),
            () => showScene("duellVerloren")
          ),
      },
    ],
  },
  duellGewonnen: {
    background: "assets/Revolver.PNG",
    text:
      "\"Gut gemacht. Ich kann nicht sagen, dass ich glücklich bin, aber es war immerhin " +
      "ein aufregender Tag.\" Nancy gibt dir den Revolver zurück. \"Ich lade dich auf ein " +
      "Versöhnungsbier in meinem Saloon ein.\" Du nimmst den Revolver und das Angebot an.",
    options: [{ label: "Weiter", next: "ende" }],
  },
  duellVerloren: {
    background: "assets/Revolver.PNG",
    text:
      "\"Du bist wohl aus der Übung. Dann sind die Revolver jetzt bei der rechtmäßigen " +
      "Besitzerin.\" Du übergibst Nancy seufzend deinen zweiten Revolver. \"Na komm, ich " +
      "lade dich auf ein Versöhnungsbier in meinem Saloon ein.\" Du nimmst das Angebot an.",
    options: [{ label: "Weiter", next: "ende" }],
  },
  ende: {
    background: "assets/Ende.PNG",
    text: "Ein weiterer erfolgreicher Tag als Cowboy!",
    options: [{ label: "Neu starten", next: "titel" }],
  },
};

const gameEl = document.getElementById("game");
const dialogEl = document.getElementById("dialog");
const textEl = document.getElementById("text");
const optionsEl = document.getElementById("options");

function showScene(id) {
  const scene = scenes[id];
  dialogEl.hidden = false;
  dialogEl.classList.toggle("title-screen", Boolean(scene.title));
  gameEl.style.backgroundImage = `url("${scene.background}")`;
  gameEl.style.backgroundPosition = scene.backgroundPosition || "";
  textEl.textContent = scene.text;
  optionsEl.replaceChildren();
  for (const option of scene.options) {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = option.label;
    button.addEventListener("click", () =>
      option.run ? option.run() : showScene(option.next)
    );
    optionsEl.appendChild(button);
  }
}

showScene("titel");
