# Dino-Entdecker – Hinweise

- Zielgruppe: Kinder, die **nicht lesen können**. Alles Wichtige braucht ein Symbol und einen Lautsprecher-Knopf (`spBtn(text)` bzw. `<span data-spk="...">`); Fragen und Rückmeldungen werden automatisch vorgelesen.
- Bereiche (Menü, immer oben): 🏠 Start (Startseite mit Teilen/Installieren/Bilder speichern, nur in diesem Tab sichtbar), Lexikon, Quiz (einziger Weg ins Album; fehlende Dinos kommen öfter dran), Memory (alle goldenen = gepuzzelten Dinos, höchstens 12 Paare = 4x6 Karten, Karten passen auf den Bildschirm), Album. Puzzle hat KEINEN Menüpunkt: nur über 🧩 am Sticker im Album erreichbar; immer 9 Teile (3x3), Vorlage so groß wie das Puzzle, kein Vorlesen/Lautsprecher/Zurück-Knopf im Puzzle; geschafft = goldener Rahmen + 🏅 (localStorage `dino-gold`).
- **Bei jeder Änderung**: die Zeile `const APP_VERSION='…'` in `index.html` und `V` in `sw.js` erhöhen. Nur diese Zeile ändern – die Update-Prüfung enthält ebenfalls den Text `APP_VERSION='` in einem regulären Ausdruck, der nicht verändert werden darf. Die App prüft beim Öffnen, beim Zurückkehren und alle 15 Minuten auf Updates und lädt dann neu (mitten im Quiz erst am Ende).
- Live über GitHub Pages von `main`: https://holgerbuick.github.io/Dino/ (großes D!)

## Nur Dinos und Urzeit-Tiere
- Die frühere zweite Welt mit geschützten Figuren wurde aus rechtlichen Gründen entfernt; nicht wieder einbauen. Ihre Sticker (`OLD_KEYS` in `index.html`) bleiben gespeichert und dürfen nicht gelöscht werden.

## Fortschritt schützen
- Album und Gold stehen in localStorage (`dino-album`, `dino-gold`) und zusätzlich als Kopie unter dem Schlüssel `__progress` in der IndexedDB. Beim Start wird die Kopie zurückgeholt, falls localStorage leer geworden ist.
- Start → 🔒 Sicherung: Eltern speichern den Fortschritt als JSON-Datei und laden ihn wieder. Laden führt zusammen und löscht nie etwas.

## Rufe und Pokale
- Steckbrief hat einen Ruf-Knopf: Dinos brüllen (WebAudio-Synthese in `roar`, Tonhöhe nach Größe).
- Album zeigt Pokale für 5/10/20/… Sticker (`trophySteps`); ein neuer Pokal wird am Quiz-Ende gefeiert.

## Aussehen (Stand Dez. 2026)
- Startseite: vier große bunte Spiel-Kacheln (`.tile[data-go]`); Bilder speichern, Teilen, Installieren, Sicherung und Lizenz stecken im zugeklappten Bereich „👪 Für Eltern“ (`details.parents`).
- Überschriften ohne Erklärtext: Erklärt wird über den Lautsprecher. Das Album zeigt groß „⭐ n / gesamt“.
- CSS-Reihenfolge beachten: Spätere `<style>`-Blöcke überschreiben frühere bei gleicher Spezifität (darum `#lexGrid` in der Handy-Regel).
- Quizfrage „Sortieren“ (`sortQ`): drei Tiere vom kleinsten zum größten antippen (nach Länge); höchstens eine pro Quiz, weil gleiche Fragetexte aussortiert werden. Gesprochener Text steht in `q.say`.
- Puzzle: richtig gelegte Teile leuchten grün und klicken (`tick`); Memory klickt beim Umdrehen.
- Erste Schritte: Startkachel pulsiert (`.hint`) beim nächsten Schritt (Quiz → Album); im Album pulsiert das erste 🧩, solange nichts gepuzzelt ist. Album zeigt Gesammeltes zuerst (gold, dann normal), auf dem Handy drei Sticker pro Reihe.
- Alle Dino-Bilder werden 4 s nach dem Start im Hintergrund gespeichert. Die Dino-Frage „Wer war länger?“ kommt nur mit gespeicherten Bildern.
- 42 Dinos/Urzeit-Tiere (Dez. 2026: Baryonyx, Ouranosaurus, Kentrosaurus, Amargasaurus, Utahraptor, Deinonychus, Corythosaurus, Psittacosaurus, Mamenchisaurus, Plesiosaurus, Ichthyosaurus dazu). Beim Anhängen an `DINOS` auf das Komma am Ende der vorherigen Zeile achten; vor dem Hochladen die Script-Syntax prüfen (Skript aus index.html ziehen, `node --check`).
