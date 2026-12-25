#!/usr/bin/env python3
"""Erzeugt js/pokemon.js aus der PokeAPI (https://pokeapi.co). Aufruf: python3 tools/gen-pokemon.py [max_nr] [cache_ordner]
Nur Fakten (Name, Typen, Größe, Gewicht, Farbe, Entwicklung); Bilder werden zur Laufzeit geladen, nicht gespeichert."""
import json, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor

MAX = int(sys.argv[1]) if len(sys.argv) > 1 else 151
# Zusätzlich besonders bekannte Pokémon aus späteren Generationen
EXTRA = [172, 175, 196, 197, 249, 250, 384, 448, 470, 471, 658, 700, 778]  # Pichu, Togepi, Psiana, Nachtara, Lugia, Ho-Oh, Rayquaza, Lucario, Folipurba, Glaziola, Quajutsu, Feelinara, Mimigma
CACHE = sys.argv[2] if len(sys.argv) > 2 else '/tmp/pokeapi-cache'
os.makedirs(CACHE, exist_ok=True)
API = 'https://pokeapi.co/api/v2/'

TYPES_DE = {'normal':'Normal','fire':'Feuer','water':'Wasser','grass':'Pflanze','electric':'Elektro','ice':'Eis',
            'fighting':'Kampf','poison':'Gift','ground':'Boden','flying':'Flug','psychic':'Psycho','bug':'Käfer',
            'rock':'Gestein','ghost':'Geist','dragon':'Drache','dark':'Unlicht','steel':'Stahl','fairy':'Fee'}

def get(path):
    f = os.path.join(CACHE, path.replace('/', '_') + '.json')
    if not os.path.exists(f):
        out = subprocess.run(['curl', '-sS', '-m', '40', '--fail', '-o', f, API + path], capture_output=True, text=True)
        if out.returncode:
            raise SystemExit('Fehler bei ' + path + ': ' + out.stderr)
    return json.load(open(f))

def one(n):
    p, s = get(f'pokemon/{n}'), get(f'pokemon-species/{n}')
    de = lambda lst, k: next(x[k] for x in lst if x['language']['name'] == 'de')
    frm = s['evolves_from_species']
    return {'n': n, 'name': de(s['names'], 'name'), 'g': de(s['genera'], 'genus'),
            't': [TYPES_DE[t['type']['name']] for t in sorted(p['types'], key=lambda t: t['slot'])],
            'h': p['height'] / 10, 'w': p['weight'] / 10, 'col': s['color']['name'],
            'from': int(frm['url'].rstrip('/').split('/')[-1]) if frm else 0}

with ThreadPoolExecutor(6) as ex:
    mons = list(ex.map(one, sorted(set(range(1, MAX + 1)) | set(EXTRA))))
names = {m['n']: m['name'] for m in mons}
for m in mons:
    m['pre'] = names.get(m['from'], '')
    m['next'] = [names[x['n']] for x in mons if x['from'] == m['n']]
for m in mons:
    del m['from']
with open('js/pokemon.js', 'w', encoding='utf-8') as f:
    f.write('// Automatisch erzeugt mit tools/gen-pokemon.py aus der PokeAPI. Nicht von Hand ändern.\n')
    f.write('const POKEMON=[\n' + ',\n'.join(json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in mons) + '\n];\n')
print(len(mons), 'Pokémon geschrieben')
