# Dino-Entdecker – Hinweise

- Zielgruppe: Kinder, die **nicht lesen können**. Alles Wichtige braucht ein Symbol und einen Lautsprecher-Knopf (`spBtn(text)` bzw. `<span data-spk="...">`); Fragen und Rückmeldungen werden automatisch vorgelesen.
- Bereiche (Menü): Lexikon, Quiz (einziger Weg ins Album; fehlende Dinos kommen öfter dran), Memory (alle goldenen = gepuzzelten Dinos, höchstens 12 Paare = 4x6 Karten, Karten passen auf den Bildschirm), Album. Puzzle hat KEINEN Menüpunkt: nur über 🧩 am Sticker im Album erreichbar; immer 9 Teile (3x3), Vorlage so groß wie das Puzzle, kein Vorlesen/Lautsprecher/Zurück-Knopf im Puzzle; geschafft = goldener Rahmen + 🏅 (localStorage `dino-gold`).
- **Bei jeder Änderung**: die Zeile `const APP_VERSION='…'` in `index.html` und `V` in `sw.js` erhöhen. Nur diese Zeile ändern – die Update-Prüfung enthält ebenfalls den Text `APP_VERSION='` in einem regulären Ausdruck, der nicht verändert werden darf. Die App prüft beim Öffnen, beim Zurückkehren und alle 15 Minuten auf Updates und lädt dann neu (mitten im Quiz erst am Ende).
- Live über GitHub Pages von `main`: https://holgerbuick.github.io/Dino/ (großes D!)
