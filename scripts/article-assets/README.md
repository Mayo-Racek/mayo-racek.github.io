# Article assets

Charts and diagrams used in the agent series.

- `compute.py` rebuilds two Scout marts (PPDA, England zone control) in pandas from the
  StatsBomb Euro 2024 open data, using the same logic as the Dataform SQL in
  [scout-euro-2024-intelligence](https://github.com/Mayo-Racek/scout-euro-2024-intelligence).
  Set `STATSBOMB_OPEN_DATA` to `<clone of statsbomb/open-data>/data`.
- `charts.py` draws the two charts into `public/images/articles/scout/`.
- `diagrams.py` writes the SVG diagrams for all three articles.

Data: StatsBomb / Hudl open data, credited on every chart.
