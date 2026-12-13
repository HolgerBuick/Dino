# Dino-Entdecker – Hinweise

- Zielgruppe: Kinder, die **nicht lesen können**. Alles Wichtige braucht ein Symbol und einen Lautsprecher-Knopf (`spBtn(text)` bzw. `<span data-spk="...">`); Fragen und Rückmeldungen werden automatisch vorgelesen.
- Bereiche: Lexikon, Quiz (Dinos, die noch nicht im Album sind, kommen öfter dran), Memory (nur mit Album-Dinos), Puzzle (wenige Teile: 4/6/9; geschafft = Sticker), Album.
- **Bei jeder Änderung**: die Zeile `const APP_VERSION='…'` in `index.html` und `V` in `sw.js` erhöhen. Nur diese Zeile ändern – die Update-Prüfung enthält ebenfalls den Text `APP_VERSION='` in einem regulären Ausdruck, der nicht verändert werden darf. Die App prüft beim Öffnen, beim Zurückkehren und alle 15 Minuten auf Updates und lädt dann neu (mitten im Quiz erst am Ende).
- Live über GitHub Pages von `main`: https://holgerbuick.github.io/Dino/ (großes D!)
