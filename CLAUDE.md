# Tappni – pravidla pro úpravy

- Zdrojáky jsou v `src/`, `index.html` se generuje `python3 build.py`.
- **Před každým nahráním na GitHub spusť `tests/run.sh`.** Nahrávej jen když projde všech N kontrol.
  Když přidáš novou funkci, přidej do `tests/regrese.mjs` kontrolu, aby se později nerozbila.
- Při úpravách měň jen to, o co Tom žádá; stávající grafiku a postupy zachovej.
- Barvy brandu: přechod #3B5BFF → #6A3CF5 → #C042E8, tmavé pozadí #0F0B22.
- Mapa: Leaflet + Esri World Street Map (OSM blokuje bez Refereru, CARTO chce klíč).
