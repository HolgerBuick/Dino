# Dino-Entdecker – Hinweise

- Zielgruppe: Kinder, die **nicht lesen können**. Alles Wichtige braucht ein Symbol und einen Lautsprecher-Knopf (`spBtn(text)` bzw. `<span data-spk="...">`); Fragen und Rückmeldungen im Quiz werden automatisch vorgelesen.
- **Bei jeder Änderung**: `APP_VERSION` in `index.html` und `V` in `sw.js` erhöhen. Die App prüft beim Öffnen, beim Zurückkehren und alle 15 Minuten, ob es eine neue Version gibt, und lädt sie dann neu (mitten im Quiz erst am Ende).
- Live über GitHub Pages von `main`: https://holgerbuick.github.io/Dino/
