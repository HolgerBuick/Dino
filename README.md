# Dino-Entdecker

Lern-App für Kinder, die noch nicht lesen können: Lexikon mit Zeitreise, Quiz, Sticker-Album, Puzzle, Memory und Karten-Duell. HTML, CSS und JavaScript ohne Build-Schritt.

Online: https://holgerbuick.github.io/Dino/

Enthält zwei Welten: Dinosaurier (frei lizenzierte Lebend-Zeichnungen und Skelett-Fotos von Wikimedia Commons/Wikipedia; Urheber und Lizenz im Steckbrief) und Pokémon (Daten aus der PokeAPI, Bilder aus dem PokéAPI-Sprites-Projekt; Pokémon © Nintendo, Game Freak, Creatures). Schriften Fredoka und Nunito unter der SIL Open Font License (`fonts/`).

## Aufbau
| Ordner/Datei | Inhalt |
|---|---|
| `index.html` | Seitengerüst und Versionsnummer |
| `css/app.css` | Aussehen |
| `js/` | ein Skript je Bereich; `dinos.js` und `pokemon.js` sind die Daten, `start.js` kommt zuletzt |
| `sw.js` | Service Worker (offline) |
| `tests/run.js` | spielt die App automatisch durch |

## Prüfen
`node tests/run.js` (braucht Playwright mit Chromium). Lokal ansehen: `python3 -m http.server`.
