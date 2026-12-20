// Übungen nach dem ACT-Ansatz (Akzeptanz- und Commitment-Therapie).
// mode: "hoch" = bei Stress ab 5, "niedrig" = bei Stress unter 5
// cat: achtsamkeit | defusion | beobachter | akzeptanz | werte | commitment | dankbarkeit
// tags: Auslöser, bei denen die Übung besonders passt
// steps: t = Text, s = Sekunden für den Timer (optional), f = Textfelder (optional)

export const CATEGORIES = {
  achtsamkeit: "Achtsamkeit",
  defusion: "Defusion",
  beobachter: "Beobachter-Selbst",
  akzeptanz: "Akzeptanz",
  werte: "Werte",
  commitment: "Commitment",
  dankbarkeit: "Dankbarkeit",
};

export const TRIGGERS = [
  { id: "zeit", label: "Termindruck" },
  { id: "menge", label: "Zu viele Aufgaben" },
  { id: "konflikt", label: "Konflikt" },
  { id: "kritik", label: "Kritik" },
  { id: "stoerung", label: "Unterbrechungen" },
  { id: "sorge", label: "Sorgen, Unsicherheit" },
  { id: "auftritt", label: "Meeting, Präsentation" },
  { id: "technik", label: "Fehler, Technik" },
  { id: "koerper", label: "Müde, Körper" },
  { id: "privat", label: "Privates" },
  { id: "sonst", label: "Etwas anderes" },
];

export const EXERCISES = [
  // ---------- Hoher Stress ----------
  {
    id: "atemanker", title: "Atemanker", cat: "achtsamkeit", mode: "hoch", min: 3,
    tags: ["zeit", "menge", "stoerung", "sorge", "auftritt", "technik", "sonst"],
    intro: "Der Atem ist immer da. Er ist ein Anker, der dich ins Jetzt zurückholt.",
    steps: [
      { t: "Setz dich aufrecht hin, beide Füße auf dem Boden. Wenn du magst, schließ die Augen oder richte den Blick auf einen Punkt vor dir." },
      { t: "Spür, wo du den Atem am deutlichsten wahrnimmst: an der Nase, in der Brust oder im Bauch. Du musst nichts verändern, nur bemerken.", s: 60 },
      { t: "Wenn Gedanken kommen, und sie werden kommen, sag innerlich „Denken“ und kehre freundlich zum Atem zurück. Jede Rückkehr ist die eigentliche Übung.", s: 90 },
      { t: "Nimm zum Schluss drei tiefere Atemzüge und mach die Ausatmung etwas länger als die Einatmung.", s: 30 },
    ],
  },
  {
    id: "box", gg: true, title: "4-4-8-4-Atmung", cat: "achtsamkeit", mode: "hoch", min: 6,
    tags: ["zeit", "auftritt", "koerper", "konflikt", "kritik"],
    intro: "Ruhiger, gleichmäßiger Atem signalisiert dem Nervensystem: Es ist gerade keine Gefahr.",
    steps: [
      { t: "Atme 4 Sekunden ein, halte 4 Sekunden, atme 8 Sekunden lang aus, halte 4 Sekunden. Zähl innerlich mit. Die lange Ausatmung aktiviert den Entspannungsnerv. 10 Runden.", s: 200 },
      { t: "Lass den Atem wieder von allein fließen und bemerk, was sich im Körper verändert hat, auch wenn es nur wenig ist.", s: 20 },
    ],
  },
  {
    id: "anker-werfen", title: "Den Anker werfen", cat: "achtsamkeit", mode: "hoch", min: 4,
    tags: ["menge", "konflikt", "sorge", "zeit", "privat", "kritik"],
    intro: "Wenn ein Gefühlssturm tobt, kannst du ihn nicht abstellen. Aber du kannst den Anker werfen, damit er dich nicht mitreißt.",
    steps: [
      { t: "Bemerke, was gerade in dir los ist. Sag innerlich: „Da ist Stress. Da sind Gedanken über … Da ist ein Gefühl von …“", s: 40 },
      { t: "Komm zurück in deinen Körper: Drück die Füße in den Boden, richte den Rücken auf, drück die Handflächen gegeneinander. Spür deine Muskeln.", s: 40 },
      { t: "Schau dich um. Nenne fünf Dinge, die du sehen kannst, und drei Geräusche, die du hörst. Bemerk, wo du bist und was du gerade tust.", s: 60 },
      { t: "Wiederhole den Kreislauf noch einmal: Gefühl bemerken, Körper spüren, Umgebung wahrnehmen. Der Sturm darf da sein, und du stehst trotzdem fest.", s: 80 },
    ],
  },
  {
    id: "sinne", gg: true, title: "5-4-3-2-1 Sinne", cat: "achtsamkeit", mode: "hoch", min: 3,
    tags: ["sorge", "stoerung", "auftritt", "privat"],
    intro: "Sorgen leben in der Zukunft. Deine Sinne holen dich zurück in die Gegenwart.",
    steps: [
      { t: "Nenne innerlich 5 Dinge, die du siehst. Schau genau hin: Farben, Formen, Licht.", s: 35 },
      { t: "4 Dinge, die du spürst: Stuhl, Kleidung, Temperatur, deine Hände.", s: 35 },
      { t: "3 Dinge, die du hörst, auch leise Geräusche im Hintergrund.", s: 30 },
      { t: "2 Dinge, die du riechst (oder gern riechen würdest).", s: 25 },
      { t: "1 Sache, die du schmeckst. Dann ein ruhiger Atemzug.", s: 20 },
    ],
  },
  {
    id: "ich-habe-gedanken", title: "„Ich habe den Gedanken, dass …“", cat: "defusion", mode: "hoch", min: 5,
    tags: ["sorge", "konflikt", "zeit", "auftritt", "technik", "menge", "kritik"],
    intro: "Gedanken sind keine Tatsachen. Mit etwas Abstand verlieren sie ihre Macht über dich.",
    steps: [
      { t: "Welcher Gedanke stresst dich gerade am meisten? Schreib ihn so auf, wie er in deinem Kopf klingt.", f: [{ id: "gedanke", l: "Mein stressigster Gedanke", ph: "z. B. Ich schaffe das nie rechtzeitig." }] },
      { t: "Lies ihn langsam und glaub ihn so sehr, wie er es verlangt. Bemerk, wie er sich anfühlt.", s: 20 },
      { t: "Sag ihn jetzt innerlich so: „Ich habe den Gedanken, dass …“. Spür den Unterschied.", s: 25 },
      { t: "Und jetzt: „Ich bemerke, dass ich den Gedanken habe, dass …“. Was verändert sich?", s: 25 },
      { t: "Was würdest du jetzt tun, wenn dieser Gedanke dich nicht steuern würde?", f: [{ id: "abstand", l: "Was ich mit Abstand bemerke und tun möchte", ph: "" }] },
    ],
  },
  {
    id: "blaetter", gg: true, title: "Blätter im Fluss", cat: "defusion", mode: "hoch", min: 6,
    tags: ["sorge", "menge", "privat", "sonst"],
    intro: "Du musst Gedanken nicht festhalten und nicht wegschieben. Du kannst sie vorbeiziehen lassen.",
    steps: [
      { t: "Stell dir einen ruhigen Fluss vor, auf dem Blätter treiben. Du sitzt am Ufer.", s: 30 },
      { t: "Jeden Gedanken, der auftaucht, ob Wort, Bild oder Sorge, legst du auf ein Blatt und schaust zu, wie es davontreibt.", s: 120 },
      { t: "Wenn du merkst, dass du mit einem Blatt mitgeschwommen bist: kein Problem. Steig freundlich wieder ans Ufer und mach weiter.", s: 120 },
      { t: "Lass das Bild los und komm zurück in den Raum. Bemerk, dass Gedanken kommen und gehen, und du bleibst.", s: 30 },
    ],
  },
  {
    id: "geschichte", gg: true, title: "Filmtitel-Technik", cat: "defusion", mode: "hoch", min: 4,
    tags: ["konflikt", "sorge", "technik", "zeit", "kritik"],
    intro: "Der Verstand spielt gern immer wieder dieselben Filme ab. Wenn du sie am Titel erkennst, musst du ihnen nicht mehr folgen.",
    steps: [
      { t: "Stopp. Welcher innere Film läuft gerade? Fass ihn in einem Satz zusammen und gib ihm einen prägnanten Filmtitel, z. B. „Die Chroniken der Deadline-Angst“.", f: [{ id: "titel", l: "Filmtitel", ph: "Die Chroniken der …" }] },
      { t: "Wenn dieser Film das nächste Mal startet, sag innerlich: „Ah, da läuft wieder der Film …“ und nenne den Titel. Probier es jetzt ein paarmal.", s: 45 },
      { t: "Bemerk: Du kannst den Film sehen, ohne zu tun, was darin passiert. Was wäre jetzt ein hilfreicher nächster Schritt?", f: [{ id: "schritt", l: "Hilfreicher nächster Schritt", ph: "" }] },
    ],
  },
  {
    id: "danke-verstand", title: "Danke, Verstand", cat: "defusion", mode: "hoch", min: 3,
    tags: ["zeit", "menge", "technik", "stoerung"],
    intro: "Dein Verstand will dich schützen, auch wenn er dabei übertreibt. Du kannst ihm freundlich danken.",
    steps: [
      { t: "Bemerk die Gedanken, die gerade Druck machen: Warnungen, Vorwürfe, Katastrophen-Szenarien.", s: 30 },
      { t: "Antworte jedem mit einem leicht humorvollen „Danke, Verstand. Gut aufgepasst.“", s: 60 },
      { t: "Dann lenk deine Aufmerksamkeit auf das, was du in den nächsten 10 Minuten tun wirst.", s: 30 },
    ],
  },
  {
    id: "zeitlupe", title: "Gedanken in Zeitlupe", cat: "defusion", mode: "hoch", min: 3,
    tags: ["konflikt", "sorge", "technik", "kritik"],
    intro: "Wenn ein Gedanke anders klingt, wirkt er weniger ernst. Das ist kein Auslachen, nur Abstand.",
    steps: [
      { t: "Nimm einen belastenden Gedanken, z. B. „Ich bin nicht gut genug.“", s: 15 },
      { t: "Sag ihn innerlich ganz, ganz langsam, Silbe für Silbe.", s: 30 },
      { t: "Und jetzt mit der Stimme einer Zeichentrickfigur oder zur Melodie von „Happy Birthday“.", s: 40 },
      { t: "Bemerk: Die Worte sind die gleichen. Wie stark ist der Gedanke jetzt?", s: 20 },
    ],
  },
  {
    id: "gefuehl-benennen", title: "Gefühl benennen und verorten", cat: "akzeptanz", mode: "hoch", min: 5,
    tags: ["konflikt", "privat", "sorge", "koerper", "auftritt", "sonst", "kritik"],
    intro: "„Name it to tame it“: Ein Gefühl zu benennen beruhigt das Gehirn messbar.",
    steps: [
      { t: "Halte inne und frag dich: Was fühle ich gerade? Ärger, Angst, Frust, Traurigkeit, Scham, Überforderung? Oft sind es mehrere.", f: [{ id: "gefuehl", l: "Ich fühle …", ph: "z. B. Ärger und darunter Enttäuschung" }] },
      { t: "Wo spürst du es im Körper? Enge in der Brust, Druck im Kopf, Knoten im Bauch, angespannte Schultern?", f: [{ id: "koerper", l: "Im Körper spüre ich es …", ph: "" }] },
      { t: "Atme in diese Stelle hinein. Sag innerlich: „Das ist Ärger. Es ist okay, dass er da ist.“", s: 60 },
      { t: "Wie stark ist das Gefühl jetzt, und was braucht es vielleicht von dir?", f: [{ id: "braucht", l: "Was das Gefühl braucht", ph: "" }] },
    ],
  },
  {
    id: "raum-machen", title: "Raum machen", cat: "akzeptanz", mode: "hoch", min: 6,
    tags: ["konflikt", "sorge", "privat", "koerper", "kritik"],
    intro: "Gegen ein Gefühl zu kämpfen kostet Kraft. Ihm Raum zu geben, macht es oft leichter.",
    steps: [
      { t: "Scanne kurz deinen Körper und finde die Stelle, an der sich der Stress am stärksten zeigt.", s: 30 },
      { t: "Beobachte die Empfindung neugierig, wie ein Forscher: Wie groß ist sie? Welche Form, Temperatur, Bewegung hat sie?", s: 60 },
      { t: "Atme hinein und stell dir vor, dass sich um die Empfindung herum Raum öffnet. Sie darf da sein.", s: 90 },
      { t: "Du musst das Gefühl nicht mögen. Lass es einfach da sein, so wie es ist, und atme weiter.", s: 90 },
    ],
  },
  {
    id: "freundliche-hand", title: "Freundliche Hand", cat: "akzeptanz", mode: "hoch", min: 4,
    tags: ["konflikt", "privat", "technik", "koerper", "kritik"],
    intro: "Mit dir selbst so umgehen wie mit einem guten Freund, gerade wenn es schwer ist.",
    steps: [
      { t: "Leg eine Hand auf die Brust oder dorthin, wo es wehtut. Spür die Wärme deiner Hand.", s: 30 },
      { t: "Sag dir innerlich: „Das ist gerade schwer. Schwierige Momente gehören zum Leben. Jeder erlebt sie.“", s: 45 },
      { t: "Was würdest du einem guten Freund in genau dieser Situation sagen? Sag es dir selbst.", f: [{ id: "freund", l: "Was ich einem Freund sagen würde", ph: "" }] },
      { t: "Atme noch ein paarmal ruhig unter deiner Hand.", s: 30 },
    ],
  },
  {
    id: "beobachter", title: "Der Beobachter", cat: "beobachter", mode: "hoch", min: 5,
    tags: ["sorge", "konflikt", "menge", "sonst", "kritik"],
    intro: "Es gibt einen Teil in dir, der alles bemerkt: Gedanken, Gefühle, Empfindungen. Dieser Teil ist selbst nie gestresst.",
    steps: [
      { t: "Bemerke deinen Atem. Und bemerke, dass du es bist, der bemerkt.", s: 40 },
      { t: "Bemerke deine Gedanken. Sie kommen und gehen. Und da ist ein Du, das sie bemerkt.", s: 60 },
      { t: "Bemerke deine Gefühle. Auch sie verändern sich. Das Du, das sie bemerkt, bleibt gleich.", s: 60 },
      { t: "Dieser beobachtende Teil war schon da, als du ein Kind warst, und er ist jetzt da. Ruh dich einen Moment in ihm aus.", s: 60 },
    ],
  },
  {
    id: "himmel", title: "Himmel und Wetter", cat: "beobachter", mode: "hoch", min: 5,
    tags: ["sorge", "privat", "zeit", "auftritt"],
    intro: "Gedanken und Gefühle sind wie Wetter. Du bist der Himmel: Er bietet allem Raum und wird von keinem Sturm beschädigt.",
    steps: [
      { t: "Schließ die Augen und stell dir einen weiten Himmel vor.", s: 30 },
      { t: "Welches Wetter herrscht gerade in dir? Gewitter, Nebel, Wind? Beschreib es kurz.", f: [{ id: "wetter", l: "Mein inneres Wetter", ph: "z. B. dichter Nebel mit ein paar Blitzen" }] },
      { t: "Beobachte dieses Wetter, ohne es zu ändern. Der Himmel ist größer als jeder Sturm, und Wetter zieht immer weiter.", s: 120 },
      { t: "Atme tief durch und öffne die Augen.", s: 15 },
    ],
  },
  {
    id: "bodyscan", title: "Kurzer Bodyscan", cat: "achtsamkeit", mode: "hoch", min: 8,
    tags: ["koerper", "menge", "privat"],
    intro: "Stress sitzt oft im Körper, lange bevor wir ihn bemerken.",
    steps: [
      { t: "Setz oder leg dich bequem hin und schließ die Augen. Spür den Kontakt zur Unterlage.", s: 45 },
      { t: "Wandere mit der Aufmerksamkeit durch Füße, Beine und Becken. Bemerk, was da ist, ohne es zu bewerten.", s: 90 },
      { t: "Weiter zu Bauch, Rücken und Brust. Wo ist Spannung? Atme hinein.", s: 90 },
      { t: "Hände, Arme, Schultern und Nacken. Lass die Schultern sinken, wenn sie es wollen.", s: 90 },
      { t: "Gesicht: Kiefer, Stirn, Augen. Lass los, was loslassen möchte.", s: 60 },
      { t: "Spür den ganzen Körper als Einheit, der atmet. Dann öffne langsam die Augen.", s: 45 },
    ],
  },
  {
    id: "gehen", title: "Achtsames Gehen", cat: "achtsamkeit", mode: "hoch", min: 5,
    tags: ["stoerung", "auftritt", "koerper", "konflikt", "kritik"],
    intro: "Ideal zwischen zwei Terminen: auf dem Flur, zum Kaffee oder kurz nach draußen.",
    steps: [
      { t: "Steh auf und geh etwas langsamer als sonst.", s: 30 },
      { t: "Spür bei jedem Schritt, wie die Ferse aufsetzt, der Fuß abrollt und die Zehen sich lösen.", s: 90 },
      { t: "Bemerk Geräusche, Luft und Licht um dich herum. Wenn Gedanken kommen, kehr zu den Füßen zurück.", s: 120 },
      { t: "Bleib stehen, atme einmal tief durch und spür, dass du hier bist.", s: 20 },
    ],
  },
  {
    id: "stop", title: "STOP", cat: "achtsamkeit", mode: "hoch", min: 2,
    tags: ["zeit", "menge", "stoerung", "technik"],
    intro: "Die schnellste Pause. Passt auch mitten in einen hektischen Tag.",
    steps: [
      { t: "S wie Stopp: Halte inne, was immer du gerade tust.", s: 10 },
      { t: "T wie Tief atmen: drei langsame Atemzüge.", s: 30 },
      { t: "O wie Observieren: Was denke ich? Was fühle ich? Was spürt mein Körper?", s: 40 },
      { t: "P wie Planen: Was ist jetzt wirklich wichtig? Mach bewusst mit genau einer Sache weiter.", s: 30 },
    ],
  },
  {
    id: "naechster-schritt", gg: true, title: "Der winzigste Schritt", cat: "commitment", mode: "hoch", min: 5,
    tags: ["menge", "zeit", "technik", "stoerung"],
    intro: "Wenn der Berg zu groß wirkt, hilft die Salami-Taktik: in dünne Scheiben schneiden und mit der kleinsten anfangen.",
    steps: [
      { t: "Schreib alles auf, was gerade in deinem Kopf drängt. Ohne Ordnung, einfach raus damit.", f: [{ id: "liste", l: "Was gerade alles drängt", ph: "" }] },
      { t: "Atme einmal durch. Welche EINE Sache ist jetzt am wichtigsten, oder würde am meisten entlasten?", f: [{ id: "eine", l: "Die eine Sache", ph: "" }] },
      { t: "Was ist der allererste, kleinste Schritt dazu, der in 10 Minuten machbar ist?", f: [{ id: "schritt", l: "Mein erster Schritt", ph: "" }] },
      { t: "Der Rest darf warten. Leg los mit diesem einen Schritt.", s: 10 },
    ],
  },
  {
    id: "konflikt-werte", title: "Wer will ich in diesem Konflikt sein?", cat: "werte", mode: "hoch", min: 6,
    tags: ["konflikt", "privat", "auftritt", "kritik"],
    intro: "Du kannst nicht steuern, wie andere sich verhalten. Aber du kannst wählen, wofür du stehst.",
    steps: [
      { t: "Was ist passiert? Beschreib die Situation in zwei, drei Sätzen, möglichst sachlich.", f: [{ id: "situation", l: "Die Situation", ph: "" }] },
      { t: "Welche Gedanken und Gefühle löst sie in dir aus? Alles darf da sein.", f: [{ id: "innen", l: "Gedanken und Gefühle", ph: "" }] },
      { t: "Wenn du in einem Jahr auf diese Situation zurückblickst: Wie möchtest du dich verhalten haben? Ruhig, ehrlich, fair, klar?", f: [{ id: "wie", l: "So möchte ich mich verhalten", ph: "" }] },
      { t: "Was wäre ein konkreter Schritt in diese Richtung?", f: [{ id: "schritt", l: "Konkreter Schritt", ph: "" }] },
    ],
  },
  {
    id: "sortieren", title: "Gedanken und Gefühle sortieren", cat: "akzeptanz", mode: "hoch", min: 8,
    tags: ["sorge", "konflikt", "privat", "menge", "sonst", "technik", "kritik"],
    intro: "Aufschreiben schafft Abstand. Was auf dem Papier steht, muss nicht mehr im Kopf kreisen.",
    steps: [
      { t: "Situation: Was ist passiert, oder was steht bevor?", f: [{ id: "situation", l: "Situation", ph: "" }] },
      { t: "Gedanken: Was sagt dein Verstand dazu? Schreib es wörtlich auf.", f: [{ id: "gedanken", l: "Meine Gedanken", ph: "" }] },
      { t: "Gefühle: Welche Gefühle sind da, und wie stark sind sie?", f: [{ id: "gefuehle", l: "Meine Gefühle", ph: "" }] },
      { t: "Körper und Impuls: Was spürt dein Körper? Was würdest du am liebsten sofort tun?", f: [{ id: "impuls", l: "Körper und Impuls", ph: "" }] },
      { t: "Lies alles noch einmal durch, als Beobachter. Was ist dir in dieser Situation wirklich wichtig?", f: [{ id: "wichtig", l: "Was mir wichtig ist", ph: "" }] },
    ],
  },

  // ---------- Aus dem Goldgrund-Material ----------
  {
    id: "zehn-atemzuege", gg: true, title: "10 Atemzüge", cat: "achtsamkeit", mode: "hoch", min: 4,
    tags: ["zeit", "stoerung", "auftritt", "sorge", "menge"],
    intro: "Zehn Atemzüge, zehn Stellen im Körper. Die Aufmerksamkeit wandert mit dem Atem.",
    steps: [
      { t: "Setz dich bequem hin und nimm drei tiefe Atemzüge.", s: 20 },
      { t: "Spür den Atem am linken Nasenloch, dann am rechten. Dann vergleiche: Wo strömt mehr Luft?", s: 45 },
      { t: "Spür den Atem im Hals und in der Luftröhre, dann vorne in der Brust, dann im oberen Rücken.", s: 50 },
      { t: "Spür den Atem im Bauch, dann im unteren Rücken.", s: 40 },
      { t: "Bemerk die kleine Pause nach dem Einatmen, und dann die Pause nach dem Ausatmen.", s: 45 },
    ],
  },
  {
    id: "ankerpunkte", gg: true, title: "Atmung mit Ankerpunkten", cat: "achtsamkeit", mode: "hoch", min: 4,
    tags: ["sorge", "konflikt", "privat", "koerper", "kritik"],
    intro: "Jede Atemphase bekommt eine Qualität, die du dir mit jedem Atemzug ein Stück näher holst.",
    steps: [
      { t: "Einatmen in den Bauch: Urvertrauen. Ausatmen aus dem Bauch: innerer Frieden.", s: 60 },
      { t: "Einatmen in die Brust: Mitgefühl. Ausatmen aus der Brust: Akzeptanz.", s: 60 },
      { t: "Pause nach dem Einatmen: Balance und Weisheit. Pause nach dem Ausatmen: Gelassenheit.", s: 60 },
      { t: "Lass den Atem wieder frei fließen. Welche Qualität nimmst du mit?", s: 20 },
    ],
  },
  {
    id: "sonnenlicht", gg: true, title: "Goldenes Sonnenlicht", cat: "achtsamkeit", mode: "hoch", min: 7,
    tags: ["koerper", "privat", "sorge", "menge"],
    intro: "Eine kurze Visualisierung, die Wärme und Ruhe in den Körper bringt.",
    steps: [
      { t: "Setz dich aufrecht hin, Füße fest am Boden, und schließ die Augen. Spür, wie der Boden dich trägt.", s: 45 },
      { t: "Stell dir etwa 30 cm über deinem Kopf eine goldene, warm leuchtende Kugel vor.", s: 45 },
      { t: "Goldenes Licht fließt aus der Kugel durch den Scheitel und die Wirbelsäule hinunter und füllt deinen Körper langsam von unten nach oben: Füße, Beine, Becken, Bauch, Brust, Arme, Hals, Kopf.", s: 150 },
      { t: "Stell dir vor, wie das Licht wie eine goldene Naht alles verbindet und stärkt: Knochen, Muskeln, Nervenbahnen.", s: 90 },
      { t: "Lass das Bild langsam verblassen, behalte die Wärme. Atme tief durch und öffne die Augen.", s: 30 },
    ],
  },
  {
    id: "goldgrund-anker", gg: true, title: "Goldgrund-Anker mit Baum", cat: "akzeptanz", mode: "hoch", min: 8,
    tags: ["menge", "konflikt", "sorge", "privat", "koerper", "kritik"],
    intro: "Drei Schritte: ankommen, Gedanken und Gefühle benennen, und dann fest stehen wie ein Baum.",
    steps: [
      { t: "Ankommen: Füße fest auf den Boden, dreimal tief atmen. Dann nimm nacheinander wahr, was du hörst, riechst und im Körper spürst.", s: 90 },
      { t: "Benennen: Welche Gedanken und Gefühle sind gerade da? Benenne sie neutral: „Da ist der Gedanke …“, „Da ist das Gefühl …“.", f: [{ id: "da-ist", l: "Da ist …", ph: "z. B. der Gedanke, dass ich versage; das Gefühl von Druck" }] },
      { t: "Leg sie in Gedanken auf Blätter und lass sie im Fluss davontreiben.", s: 60 },
      { t: "Der Baum: Stell dir vor, aus deinen Füßen wachsen Wurzeln tief in die Erde. Dein Rücken ist ein kräftiger Stamm.", s: 60 },
      { t: "Wind kommt auf und bewegt die Äste und Blätter. Das sind deine Gedanken und Gefühle. Sie dürfen sich bewegen. Der Stamm steht ruhig, die Wurzeln halten.", s: 90 },
      { t: "Atme noch ein paarmal tief und spür deine Wurzeln. Dann öffne die Augen.", s: 30 },
    ],
  },
  {
    id: "gaestehaus", gg: true, title: "Das Gästehaus", cat: "akzeptanz", mode: "hoch", min: 5,
    tags: ["konflikt", "sorge", "privat", "sonst", "kritik"],
    intro: "Nach einem Gedicht von Rumi: Jeder Gedanke und jedes Gefühl ist ein Besucher in deinem Gästehaus.",
    steps: [
      { t: "Wer klopft gerade an deine Tür? Ärger, Sorge, Ungeduld, Enttäuschung?", f: [{ id: "gast", l: "Mein Gast heißt …", ph: "" }] },
      { t: "Öffne die Tür und bitte den Gast herein. Du musst ihn nicht bewirten und nicht mit ihm diskutieren.", s: 40 },
      { t: "Weise ihm einen Platz zu, vielleicht einen Stuhl in der Ecke. Er darf dort sitzen, während du weitermachst.", s: 60 },
      { t: "Bemerk, wie es sich anfühlt, den Widerstand loszulassen. Gäste kommen und gehen wieder.", s: 40 },
    ],
  },
  {
    id: "monster", gg: true, title: "Das Monster an die Hand nehmen", cat: "akzeptanz", mode: "hoch", min: 5,
    tags: ["sorge", "auftritt", "konflikt", "privat", "kritik"],
    intro: "Belastende Gefühle können sich wie ein Monster anfühlen. Wegrennen oder Wegsperren hilft nicht, es ist trotzdem da.",
    steps: [
      { t: "Wie sieht dein Monster gerade aus? Gib ihm eine Gestalt, eine Größe, eine Farbe, einen Namen.", f: [{ id: "monster", l: "Mein Monster", ph: "z. B. ein grauer, zappeliger Termin-Kobold" }] },
      { t: "Stell dir vor, du hörst auf wegzurennen, drehst dich um und schaust es an. Es ist laut, aber es kann dir nichts tun.", s: 45 },
      { t: "Jetzt nimm es an die Hand. Es darf mitkommen, während du tust, was dir wichtig ist.", s: 45 },
      { t: "Was tust du jetzt, mit dem Monster an der Hand?", f: [{ id: "tun", l: "Was ich jetzt tue", ph: "" }] },
    ],
  },
  {
    id: "waesche", gg: true, title: "Wäsche sortieren", cat: "akzeptanz", mode: "hoch", min: 6,
    tags: ["menge", "zeit", "technik", "konflikt", "privat", "kritik"],
    intro: "Nicht alles, was belastet, lässt sich ändern. Sortieren spart Energie.",
    steps: [
      { t: "Was belastet dich gerade? Schreib alles auf.", f: [{ id: "alles", l: "Was mich belastet", ph: "" }] },
      { t: "Welche dieser Dinge kannst du verändern, ganz oder teilweise?", f: [{ id: "aenderbar", l: "Kann ich verändern", ph: "" }] },
      { t: "Welche kannst du nicht verändern?", f: [{ id: "nicht", l: "Kann ich nicht verändern", ph: "" }] },
      { t: "Sag innerlich zum zweiten Stapel: „Das ist so. Ich muss es nicht mögen, aber ich lasse es da sein.“ Atme dabei ruhig.", s: 45 },
      { t: "Richte deine Energie auf den ersten Stapel. Was packst du als Erstes an?", f: [{ id: "zuerst", l: "Als Erstes", ph: "" }] },
    ],
  },
  {
    id: "muss", gg: true, title: "Muss · darf nicht · kann nicht", cat: "defusion", mode: "hoch", min: 4,
    tags: ["zeit", "menge", "konflikt", "stoerung", "kritik"],
    intro: "Die Art, wie wir mit uns sprechen, bestimmt, wie viel Spielraum wir erleben.",
    steps: [
      { t: "Welche „Ich muss …“, „Ich darf nicht …“ oder „Ich kann nicht …“-Sätze sind gerade in deinem Kopf?", f: [{ id: "saetze", l: "Meine Sätze", ph: "z. B. Ich muss heute alles fertig kriegen." }] },
      { t: "Formuliere sie um: „Ich muss“ wird zu „Ich entscheide mich dafür“. „Ich darf nicht“ wird zu „Ich erlaube mir nicht“. „Ich kann nicht“ wird zu „Ich möchte nicht“.", f: [{ id: "neu", l: "Umformuliert", ph: "" }] },
      { t: "Lies die neuen Sätze langsam. Stimmen sie? Was verändert sich in dir? Die Magie liegt in der Pause.", s: 40 },
    ],
  },
  {
    id: "denkfehler", gg: true, title: "Denkfehler-Check", cat: "defusion", mode: "hoch", min: 6,
    tags: ["sorge", "konflikt", "technik", "zeit", "auftritt", "kritik"],
    intro: "Unter Stress tappt der Verstand gern in typische Denkfallen. Sie zu erkennen, nimmt ihnen die Wucht.",
    steps: [
      { t: "Welcher Gedanke stresst dich gerade?", f: [{ id: "gedanke", l: "Mein Gedanke", ph: "" }] },
      { t: "Welcher Denkfehler steckt darin? Tippe einen oder mehrere an.", c: { id: "fehler", l: "Mein Denkfehler", opts: [
        { n: "Schwarz-Weiß-Denken", d: "Alles oder nichts: perfekt oder gescheitert.", b: "„Wenn ich das heute nicht fertig kriege, habe ich versagt.“" },
        { n: "Etikettierung", d: "Ein pauschales Urteil über mich oder andere.", b: "„Ich bin total unorganisiert.“" },
        { n: "Gedankenlesen und Wahrsagerei", d: "Vermutungen über andere oder die Zukunft als Tatsache nehmen.", b: "„Er schaut auf die Uhr, er findet mich langweilig.“" },
        { n: "Mentaler Filter", d: "Eine negative Einzelheit überstrahlt alles andere.", b: "„Ein Kritikpunkt, also war alles schlecht.“" },
        { n: "Muss-Denken", d: "Starre innere Gebote und Ansprüche.", b: "„Ich muss immer erreichbar sein.“" },
        { n: "Katastrophisieren", d: "Das schlimmstmögliche Ende ausmalen.", b: "„Wenn das schiefgeht, ist alles vorbei.“" },
        { n: "Emotionale Beweisführung", d: "Ein Gefühl wird für eine Tatsache gehalten.", b: "„Ich fühle mich überfordert, also schaffe ich es nicht.“" },
      ] } },
      { t: "Was wäre ein realistischer, freundlicher Alternativgedanke? Was würde ein wohlwollender Kollege sagen?", f: [{ id: "alternative", l: "Alternativgedanke", ph: "" }] },
      { t: "Lies beide Gedanken nebeneinander und atme einmal tief durch.", s: 20 },
    ],
  },
  {
    id: "ich-durch-zeit", gg: true, title: "Ich durch die Zeit", cat: "beobachter", mode: "hoch", min: 4,
    tags: ["sorge", "privat", "sonst", "konflikt", "kritik"],
    intro: "Es gibt ein Ich, das immer da war und immer da ist. Es beobachtet nur.",
    steps: [
      { t: "Beobachte dich selbst jetzt: wie du sitzt, atmest, dieses Handy hältst.", s: 45 },
      { t: "Erinnere dich an gestern. Du warst da und hast beobachtet, was passiert ist.", s: 45 },
      { t: "Erinnere dich an eine Szene von vor langer Zeit, vielleicht aus der Kindheit. Auch da warst du da und hast beobachtet.", s: 60 },
      { t: "Bemerk: Gedanken, Gefühle, Körper, alles hat sich verändert. Das beobachtende Ich ist immer dasselbe geblieben.", s: 40 },
    ],
  },
  {
    id: "noticing", gg: true, title: "Einen Schritt zurücktreten", cat: "beobachter", mode: "hoch", min: 3,
    tags: ["konflikt", "zeit", "auftritt", "technik", "stoerung", "kritik"],
    intro: "Wenn Gedanken und Gefühle zu nah sind: aus dem Körper treten und dich selbst von außen betrachten.",
    steps: [
      { t: "Stell dir vor, du trittst einen Schritt aus dir heraus und betrachtest dich wie ein freundlicher Beobachter.", s: 30 },
      { t: "Beschreib in der dritten Person, was du siehst: „Er sitzt am Schreibtisch und hat den Gedanken, dass … Er spürt …“", f: [{ id: "dritte", l: "Von außen betrachtet", ph: "Er sitzt … und hat den Gedanken, dass …" }] },
      { t: "Was würde der Beobachter ihm jetzt raten?", f: [{ id: "rat", l: "Rat des Beobachters", ph: "" }] },
    ],
  },

  // ---------- Niedriger Stress ----------
  {
    id: "werte-kompass", title: "Werte-Kompass", cat: "werte", mode: "niedrig", min: 7,
    tags: [],
    intro: "Werte sind wie eine Himmelsrichtung: Man kommt nie an, aber sie gibt Orientierung.",
    steps: [
      { t: "Denk an einen Lebensbereich: Arbeit, Partnerschaft, Familie, Freunde, Gesundheit oder Freizeit. Welcher ist dir heute nah?", f: [{ id: "bereich", l: "Lebensbereich", ph: "" }] },
      { t: "Wie möchtest du in diesem Bereich sein? Welche Eigenschaften sollen dich ausmachen, z. B. verlässlich, neugierig, liebevoll, mutig?", f: [{ id: "werte", l: "So möchte ich sein", ph: "" }] },
      { t: "Wie nah lebst du gerade an diesen Werten, auf einer Skala von 0 bis 10? Was fällt dir dabei auf?", f: [{ id: "naehe", l: "Wie nah ich gerade dran bin", ph: "" }] },
      { t: "Was wäre eine kleine Handlung diese Woche, die dich einen Schritt näher bringt?", f: [{ id: "handlung", l: "Meine Handlung", ph: "" }] },
    ],
  },
  {
    id: "wert-heute", title: "Ein Wert für heute", cat: "werte", mode: "niedrig", min: 3,
    tags: [],
    intro: "Ein Wort als Begleiter durch den Tag.",
    steps: [
      { t: "Wähle einen Wert, der dich heute begleiten soll: Geduld, Humor, Großzügigkeit, Mut, Klarheit, Freundlichkeit …", f: [{ id: "wert", l: "Mein Wert für heute", ph: "" }] },
      { t: "Wo könnte dieser Wert heute konkret sichtbar werden? In welchem Gespräch, welcher Aufgabe?", f: [{ id: "wo", l: "Wo er sichtbar wird", ph: "" }] },
      { t: "Atme einmal durch und nimm dir vor, heute einmal bewusst danach zu handeln.", s: 15 },
    ],
  },
  {
    id: "commitment", title: "Kleiner Schritt, großer Wert", cat: "commitment", mode: "niedrig", min: 5,
    tags: [],
    intro: "Commitment heißt: Ich tue, was mir wichtig ist, auch wenn es unbequem wird.",
    steps: [
      { t: "Gibt es etwas, das dir wichtig ist, das du aber vor dir herschiebst?", f: [{ id: "was", l: "Was ich vor mir herschiebe", ph: "" }] },
      { t: "Welcher Wert steckt dahinter? Warum ist es dir eigentlich wichtig?", f: [{ id: "warum", l: "Warum es mir wichtig ist", ph: "" }] },
      { t: "Welche Gedanken oder Gefühle könnten dich aufhalten? Benenne sie, sie dürfen mitkommen.", f: [{ id: "hindernis", l: "Was mich aufhalten könnte", ph: "" }] },
      { t: "Leg einen konkreten Schritt fest: Was, wann, wo?", f: [{ id: "schritt", l: "Mein Schritt (was, wann, wo)", ph: "" }] },
    ],
  },
  {
    id: "drei-gute-dinge", title: "Drei gute Dinge", cat: "dankbarkeit", mode: "niedrig", min: 4,
    tags: [],
    intro: "Unser Gehirn merkt sich Probleme besser als Gutes. Diese Übung gleicht das ein wenig aus.",
    steps: [
      { t: "Was ist heute oder gestern gut gelaufen? Auch Kleinigkeiten zählen: ein guter Kaffee, ein nettes Wort, eine erledigte Aufgabe.", f: [{ id: "eins", l: "Gutes Ding 1", ph: "" }, { id: "zwei", l: "Gutes Ding 2", ph: "" }, { id: "drei", l: "Gutes Ding 3", ph: "" }] },
      { t: "Wähle eins aus und erlebe es in Gedanken noch einmal. Was hast du dazu beigetragen?", s: 45 },
    ],
  },
  {
    id: "dank-mensch", title: "Dank an einen Menschen", cat: "dankbarkeit", mode: "niedrig", min: 5,
    tags: [],
    intro: "Dankbarkeit, die ausgesprochen wird, wirkt doppelt.",
    steps: [
      { t: "An wen denkst du, wenn du dich fragst, wer dir in letzter Zeit etwas Gutes getan hat?", f: [{ id: "wer", l: "Wem ich dankbar bin", ph: "" }] },
      { t: "Wofür genau? Was hat es für dich bedeutet?", f: [{ id: "wofuer", l: "Wofür", ph: "" }] },
      { t: "Wenn du magst: Schick dieser Person heute eine kurze Nachricht oder sag es ihr persönlich.", s: 15 },
    ],
  },
  {
    id: "genuss", title: "Genuss-Moment", cat: "achtsamkeit", mode: "niedrig", min: 3,
    tags: [],
    intro: "Achtsamkeit funktioniert auch in guten Momenten, dann wird das Gute noch spürbarer.",
    steps: [
      { t: "Nimm ein Getränk oder einen Snack, den du ohnehin gerade hast.", s: 15 },
      { t: "Betrachte es, als hättest du es noch nie gesehen. Riech daran. Spür Temperatur und Gewicht.", s: 45 },
      { t: "Probier ganz langsam. Was schmeckst du alles? Wie verändert sich der Geschmack?", s: 60 },
      { t: "Bemerk, wie es sich anfühlt, einen Moment wirklich zu genießen.", s: 20 },
    ],
  },
  {
    id: "werte-spiegel", title: "Woche im Werte-Spiegel", cat: "werte", mode: "niedrig", min: 8,
    tags: [],
    intro: "Ein Rückblick, der nicht fragt „Was habe ich geschafft?“, sondern „Wie habe ich gelebt?“.",
    steps: [
      { t: "In welchem Moment dieser Woche warst du ganz der Mensch, der du sein möchtest?", f: [{ id: "moment", l: "Mein Moment", ph: "" }] },
      { t: "Wann bist du von deinen Werten abgewichen? Ohne Selbstkritik, nur bemerken.", f: [{ id: "abweichung", l: "Wo ich abgewichen bin", ph: "" }] },
      { t: "Was hat dich in diesem Moment gesteuert, welche Gedanken oder Gefühle?", f: [{ id: "steuerung", l: "Was mich gesteuert hat", ph: "" }] },
      { t: "Was nimmst du dir für die nächste Woche vor?", f: [{ id: "vorsatz", l: "Für nächste Woche", ph: "" }] },
    ],
  },
  {
    id: "geburtstag", gg: true, title: "Der 90. Geburtstag", cat: "werte", mode: "niedrig", min: 8,
    tags: [],
    intro: "Ein Blick vom Ende her zeigt, was wirklich zählt.",
    steps: [
      { t: "Stell dir deinen 90. Geburtstag vor. Die Menschen, die dir am meisten bedeuten, sind da.", s: 45 },
      { t: "Deine Partnerin, Familie und Freunde halten Reden über dich. Was würden sie sagen, und was wäre schön, wenn sie es sagten?", f: [{ id: "rede", l: "Was ich gern hören würde", ph: "" }] },
      { t: "Was davon lebst du heute schon? Und wo möchtest du mehr davon?", f: [{ id: "heute", l: "Heute schon, und wo mehr", ph: "" }] },
    ],
  },
  {
    id: "staerken", title: "Eine Stärke bemerken", cat: "commitment", mode: "niedrig", min: 4,
    tags: [],
    intro: "Wer seine Stärken kennt, kann sie gezielter einsetzen.",
    steps: [
      { t: "Wann hast du in den letzten Tagen etwas gut gemacht? Welche Stärke steckte dahinter, z. B. Ausdauer, Humor, Fachwissen, Ruhe?", f: [{ id: "staerke", l: "Meine Stärke", ph: "" }] },
      { t: "Wo könntest du diese Stärke morgen bewusst einsetzen?", f: [{ id: "morgen", l: "Morgen setze ich sie ein bei …", ph: "" }] },
    ],
  },

  {
    id: "ich-bin", gg: true, title: "„Ich bin …“-Sätze", cat: "beobachter", mode: "niedrig", min: 5,
    tags: [],
    intro: "Wie fest ist eigentlich das Bild, das wir von uns haben?",
    steps: [
      { t: "Vervollständige drei Sätze, die mit „Ich bin …“ beginnen.", f: [{ id: "s1", l: "Ich bin …", ph: "" }, { id: "s2", l: "Ich bin …", ph: "" }, { id: "s3", l: "Ich bin …", ph: "" }] },
      { t: "Prüfe jeden Satz: Ist das immer so? In jeder Situation? Überall? Ohne Ausnahme?", s: 60 },
      { t: "Bemerk: Das Ich ist beweglicher, als es scheint. Was fällt dir auf?", f: [{ id: "auffaellt", l: "Was mir auffällt", ph: "" }] },
    ],
  },
  {
    id: "wert-heimlich", gg: true, title: "Einen Wert heimlich leben", cat: "commitment", mode: "niedrig", min: 3,
    tags: [],
    intro: "Ein kleines Experiment für heute, von dem niemand weiß.",
    steps: [
      { t: "Wähle einen Wert, den du noch nicht immer lebst, z. B. Freundlichkeit, Geduld, Großzügigkeit, Humor.", f: [{ id: "wert", l: "Mein heimlicher Wert", ph: "" }] },
      { t: "Leb ihn heute heimlich, ohne dass es jemand weiß. Bemerk am Abend, was sich verändert hat.", s: 15 },
    ],
  },
  {
    id: "wunderfrage", gg: true, title: "Die Wunderfrage", cat: "werte", mode: "niedrig", min: 6,
    tags: [],
    intro: "Ein Gedankenexperiment, das zeigt, wohin du eigentlich willst.",
    steps: [
      { t: "Stell dir vor, heute Nacht geschieht ein Wunder, und der Stress, der dich am meisten belastet, ist weg. Du weißt aber nicht, dass es passiert ist.", s: 30 },
      { t: "Woran merkst du morgen früh als Erstes, dass das Wunder geschehen ist? Was tust du anders?", f: [{ id: "merken", l: "Daran merke ich es", ph: "" }] },
      { t: "Woran würden deine Partnerin oder deine Kollegen es merken?", f: [{ id: "andere", l: "Daran merken es andere", ph: "" }] },
      { t: "Was davon könntest du schon morgen ein kleines bisschen tun?", f: [{ id: "morgen", l: "Ein kleines Stück davon morgen", ph: "" }] },
    ],
  },
  {
    id: "ziel-eigenschaft", gg: true, title: "Ziel als Eigenschaft", cat: "commitment", mode: "niedrig", min: 5,
    tags: [],
    intro: "Ziele halten länger, wenn sie Teil der Persönlichkeit werden. Aus „Ich will 10 Kilo abnehmen“ wird „Ich bin ein gesundheitsbewusster Mensch“.",
    steps: [
      { t: "Welches Ziel hast du gerade?", f: [{ id: "ziel", l: "Mein Ziel", ph: "" }] },
      { t: "Welche Eigenschaft steckt dahinter? Formuliere es als „Ich bin ein Mensch, der …“.", f: [{ id: "eigenschaft", l: "Ich bin ein Mensch, der …", ph: "" }] },
      { t: "Was würde so ein Mensch heute tun?", f: [{ id: "heute", l: "Heute tue ich …", ph: "" }] },
    ],
  },
  {
    id: "blick-zurueck", gg: true, title: "Blick zurück", cat: "werte", mode: "niedrig", min: 6,
    tags: [],
    intro: "Ein Blick vom Ende des Lebens zurück zeigt, was wirklich zählt.",
    steps: [
      { t: "Stell dir vor, du bist sehr alt und schaust auf dein Leben zurück. Worüber hast du dir zu viele Sorgen gemacht?", f: [{ id: "sorgen", l: "Zu viele Sorgen gemacht über …", ph: "" }] },
      { t: "Mit wem hast du zu wenig Zeit verbracht?", f: [{ id: "zeit", l: "Zu wenig Zeit mit …", ph: "" }] },
      { t: "Was würdest du anders machen? Und was davon kannst du heute schon beginnen?", f: [{ id: "anders", l: "Was ich anders machen möchte", ph: "" }] },
    ],
  },
];

export const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
