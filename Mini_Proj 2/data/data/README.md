# Morocco Hospitals Dashboard

## Installation rapide
1. Cloner le repo
2. Placer `data/hopitaux.json` et `data/regions.json` (ou TopoJSON) dans `data/`
3. Lancer un serveur local (recommandé) :
   - `python -m http.server 8000`
   - ouvrir `http://localhost:8000`

## Structure
- index.html — interface
- styles.css — styles
- index.js — logique D3, filtres, export
- data/ — hopitaux.json, regions.json (ou TopoJSON)

## Remarques
- Utiliser un TopoJSON de référence pour une carte précise des 12 régions (source officielle ou shapefile converti)
- Adapter la projection si nécessaire
- Pour de grandes quantités de points, envisager clustering ou virtualisation
