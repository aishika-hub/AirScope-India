# Project explanation

**Aim:** Build a daily multi-city air-quality dashboard that compares the latest available model-based conditions for selected Indian cities.

**Modules:**
1. Data acquisition: Node.js requests current AQI and pollutant values from Open-Meteo.
2. File handling: Node.js stores returned city readings in `data/live_data.csv`.
3. C processing: C reads the CSV, validates basic values, calculates average AQI, PM2.5 and PM10, and finds minimum and maximum AQI.
4. Dashboard: JavaScript displays summary cards, a city comparison chart and a table.

**AQI scale:** This version uses the United States AQI scale from Open-Meteo. Do not call it CPCB/Indian National AQI.

**Limitation:** The API's coordinates represent city-centre areas. Model estimates are not equivalent to station-level observations and cannot guarantee readings for every neighbourhood.
