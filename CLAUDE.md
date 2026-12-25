# Dino-Entdecker – Hinweise

## Arbeitsweise (vom Besitzer so festgelegt)
- Nur mit `main` arbeiten: direkt auf `main` committen und pushen, ohne vorher zu fragen. Keine eigenen Arbeits-Branches und keine Pull Requests, auch wenn eine Sitzung einen Branch vorschlägt.
- `main` ist sofort live. Darum vor dem Hochladen `node tests/run.js` laufen lassen (muss „Alles in Ordnung“ melden) und die Version erhöhen.

## Aufbau
- `index.html` (Gerüst, `APP_VERSION`), `css/app.css`, `js/*.js` (klassische Skripte mit gemeinsamem Namensraum, Reihenfolge in `index.html`; `start.js` zuletzt), `fonts/` (lokal, nichts von Google laden).
- Neue Datei in `js/`: in `index.html` **und** in `SHELL` in `sw.js` eintragen, sonst fehlt sie offline.
- Die Zeile `APP_VERSION` bleibt in `index.html`: Auch alte Stände auf den Geräten suchen sie dort.
- Texte mit Abkürzungen (m, cm, t, kg, Mio.) schreibt `forSpeech` für die Stimme aus.

- Zielgruppe: Kinder, die **nicht lesen können**. Alles Wichtige braucht ein Symbol und einen Lautsprecher-Knopf (`spBtn(text)` bzw. `<span data-spk="...">`); Fragen und Rückmeldungen werden automatisch vorgelesen.
- Bereiche (Menü, immer oben): 🏠 Start (Startseite mit Teilen/Installieren/Bilder speichern, nur in diesem Tab sichtbar), Lexikon, Quiz (einziger Weg ins Album; fehlende Dinos kommen öfter dran), Duell (siehe unten), Memory (alle goldenen = gepuzzelten Dinos, höchstens 12 Paare = 4x6 Karten, Karten passen auf den Bildschirm), Album. Puzzle hat KEINEN Menüpunkt: nur über 🧩 am Sticker im Album erreichbar; immer 9 Teile (3x3), Vorlage so groß wie das Puzzle, kein Vorlesen/Lautsprecher/Zurück-Knopf im Puzzle; geschafft = goldener Rahmen + 🏅 (localStorage `dino-gold`).
- **Bei jeder Änderung**: die Zeile `const APP_VERSION='…'` in `index.html` und `V` in `sw.js` erhöhen. Nur diese Zeile ändern – die Update-Prüfung enthält ebenfalls den Text `APP_VERSION='` in einem regulären Ausdruck, der nicht verändert werden darf. Die App prüft beim Öffnen, beim Zurückkehren und alle 15 Minuten auf Updates und lädt dann neu (mitten im Quiz erst am Ende).
- Live über GitHub Pages von `main`: https://holgerbuick.github.io/Dino/ (großes D!)

## Zwei Welten: Dinos und Pokémon
- Auf der Startseite (🏠) wählt das Kind die Welt (`applyWorld()` in `js/start.js`). Jede Welt hat eigenes Lexikon, Quiz, Album, goldene Rahmen und Memory/Puzzle; gespeichert in `localStorage` (`dino-album`/`dino-gold` und `poke-album`/`poke-gold`, Welt in `dino-world`). Texte pro Welt stehen in `TEXTS`.
- Pokémon-Daten (151 aus Gen 1 plus 13 besonders bekannte spätere, Liste `EXTRA` im Generator) stehen in `js/pokemon.js`, erzeugt mit `python3 tools/gen-pokemon.py 151` aus der PokeAPI (Pokéwiki sperrt automatische Zugriffe). Nur Fakten, **keine Bilder im Repository**: Die Bilder werden zur Laufzeit vom PokéAPI-Sprites-Projekt (raw.githubusercontent.com) geladen, auf 384 px verkleinert und im Gerät gespeichert. Sie werden erst geladen, wenn sie sichtbar sind.
- Pokémon und alle Bilder gehören Nintendo/Game Freak/Creatures; das ist ein privates Lern-Projekt. Der Hinweis steht auf der Startseite.
- Neue Pokémon: Zahl im Aufruf von `gen-pokemon.py` erhöhen und `js/pokemon.js` neu erzeugen; ggf. `APP_VERSION` und `V` in `sw.js` erhöhen.

## Zeichnungen der lebenden Dinos
- `js/art.js`: je Tier eine frei lizenzierte Lebend-Zeichnung aus Wikimedia Commons (`f` Datei, `u` Adresse, `by`/`lic` Quellenangabe – Pflicht bei CC). Immer dieselbe Tierart zeigen und das Bild vorher ansehen.
- `js/szene.js` stellt das Tier vor eine selbst gezeichnete Landschaft (Land/Meer/Luft) und speichert ein quadratisches JPEG; die Datei wird nicht im Repository abgelegt. Ändert sich `f`, laden die Geräte das neue Bild; ändert sich nur die Landschaft, bleiben gespeicherte Bilder.
- Skelett-Foto (Wikipedia) steht als zweites Bild im Steckbrief (Speicherschlüssel `<id>_skelett`).
- Wikimedia bremst viele Abrufe (429): Such- und Prüfläufe langsam machen.

## Fortschritt schützen
- Album und Gold stehen in localStorage (`dino-album`, `dino-gold`, `poke-album`, `poke-gold`) und zusätzlich als Kopie unter dem Schlüssel `__progress` in der IndexedDB. Beim Start wird die Kopie zurückgeholt, falls localStorage leer geworden ist.
- Start → 🔒 Sicherung: Eltern speichern den Fortschritt als JSON-Datei und laden ihn wieder. Laden führt zusammen und löscht nie etwas.

## Rufe, Schatten-Rätsel, Pokale
- Steckbrief hat einen Ruf-Knopf: Dinos brüllen (WebAudio-Synthese in `roar`, Tonhöhe nach Größe), Pokémon spielen ihren Ruf aus dem PokeAPI-cries-Repo (ogg; schlägt das fehl, wird der Name gesagt).
- Pokémon-Quiz hat die Frage „Wer ist das?“ mit Schattenbild (`shadowOf`: alles außer der Hintergrundfarbe wird dunkel). Geht nur in der Pokémon-Welt, weil die Dino-Fotos keinen einfarbigen Hintergrund haben.
- Album zeigt Pokale für 5/10/20/… Sticker (`trophySteps`); ein neuer Pokal wird am Quiz-Ende gefeiert.

## Aussehen (Stand Dez. 2026)
- Startseite: große bunte Spiel-Kacheln (`.tile[data-go]`: vier im Raster, Duell darunter in voller Breite) über dem Erklärtext; Bilder speichern, Teilen, Installieren, Sicherung und Lizenz stecken im zugeklappten Bereich „👪 Für Eltern“ (`details.parents`).
- Überschriften ohne Erklärtext: Erklärt wird über den Lautsprecher. Das Album zeigt groß „⭐ n / gesamt“.
- CSS-Reihenfolge beachten: Spätere `<style>`-Blöcke überschreiben frühere bei gleicher Spezifität (darum `#lexGrid` in der Handy-Regel).
- Quizfrage „Sortieren“ (`sortQ`): drei Tiere vom kleinsten zum größten antippen (Dinos nach Länge, Pokémon nach Größe); höchstens eine pro Quiz, weil gleiche Fragetexte aussortiert werden. Gesprochener Text steht in `q.say`.
- Puzzle: richtig gelegte Teile leuchten grün und klicken (`tick`); Memory klickt beim Umdrehen.
- Erste Schritte: Startkachel pulsiert (`.hint`) beim nächsten Schritt (Quiz → Album); im Album pulsiert das erste 🧩, solange nichts gepuzzelt ist. Album zeigt Gesammeltes zuerst (gold, dann normal), auf dem Handy drei Sticker pro Reihe.
- Alle Dino-Bilder (und Pokémon aus dem Album) werden 4 s nach dem Start im Hintergrund gespeichert. Die Dino-Frage „Wer war länger?“ kommt nur mit gespeicherten Bildern.
- 42 Dinos/Urzeit-Tiere (Dez. 2026: Baryonyx, Ouranosaurus, Kentrosaurus, Amargasaurus, Utahraptor, Deinonychus, Corythosaurus, Psittacosaurus, Mamenchisaurus, Plesiosaurus, Ichthyosaurus dazu). Beim Anhängen an `DINOS` auf das Komma am Ende der vorherigen Zeile achten; die Liste steht in `js/dinos.js`.

## Duell, Sand-Rätsel, Glückssträhne
- ⚔️ Duell: Karten aus dem Album (mindestens 3) gegen einen Gegner, 5 Runden; das Kind wählt 📏, ⚖️ oder 🕰️ (Alter nur bei Dinos). Goldene Karten gewinnen bei Gleichstand. Jeder Sieg = nächster Gegner (🐣🦊🐯🐲👑, zieht öfter neu und nimmt die stärkere Karte). Siege in `dino-duel`/`poke-duel`, mit in der Sicherung. Das Duell vergibt keine Sticker.
- Das Gewicht für das Duell wird aus dem Text `wt` gelesen (größte Zahl; „Tonne“ = x1000) – neue Dinos brauchen dort Kilogramm oder Tonnen.
- Quizfrage „Sand“ (`digQ`/`setupSand`): Bild mit dem Finger freiwischen. Dinos nur mit gespeicherten Bildern.
- Je 3 richtige Antworten in Folge (🔥) gibt es ein Überraschungs-Ei (`showEgg`, Pokéball in der Pokémon-Welt) mit einem noch fehlenden Tier; der Sticker ist sofort gespeichert.
- Updates laden auch nicht mitten im Duell neu.
- Quizfrage „Lupe“ (`zoomQ`): stark vergrößerter Ausschnitt, zoomt nach der Antwort heraus. „Wer ruft da?“ (`cryQ`, nur Pokémon): nur mit Netz und ogg-Unterstützung; bei Fehlern nie den Namen sagen.
- Der Quiz-Menüknopf springt erst nach einer Antwort weiter, sonst wiederholt er die offene Frage.
- Memory zu zweit: 👥 in der Memory-Kopfzeile (🦊 und 🐼); ein Paar = Punkt und nochmal dran.
- Steckbrief und Fenster legen einen History-Eintrag an (`pushOverlay`), damit die Zurück-Taste sie schließt.
- Dino-Lexikon = Zeitreise: nach Trias/Jura/Kreide gruppiert (älteste zuerst) mit drei Sprungknöpfen; es werden immer alle gezeigt. Pokémon bleiben nach Nummer.
- Updates laden auch nicht mitten in Memory oder Puzzle neu (`quizRunning`).
- Tile-Farben mit `background-color` setzen (der Glanz-Verlauf liegt in `background-image`).
- Testen mit echten Bildern: Wikimedia bremst viele Abrufe (429, `retry-after` beachten); für Durchläufe Ersatzbilder verwenden.
