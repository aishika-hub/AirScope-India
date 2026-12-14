AIR SCOPE INDIA — CPCB DASHBOARD UPGRADE

WHAT THIS UPGRADE DOES
- Reads data/cpcb_air_quality.json (the CPCB/data.gov.in JSON snapshot).
- Groups pollutant records by city and monitoring station.
- Uses avg_value for PM2.5, PM10, NO2, SO2, CO and O3 where present.
- Writes a prepared CSV file and sends it to the C backend.
- Displays station counts, city counts, particulate averages, a city comparison chart and searchable station table.
- Does NOT invent AQI. The downloaded resource contains pollutant readings, not a ready-made AQI field.

IMPORTANT
The JSON file is a downloaded snapshot. The Refresh dashboard button reprocesses that local snapshot; it does not fetch new data from CPCB automatically. Download a fresh JSON snapshot to update it. Automatic API updates require the data.gov.in API endpoint/key and a separate secure configuration.

INSTALL THE UPGRADE
1. Make a backup copy of your whole project folder first.
2. Extract this ZIP.
3. Copy the files/folders from this ZIP into your existing project folder.
4. When Windows asks whether to replace files, choose Replace for:
   - server.js
   - backend/main.c
   - frontend/index.html
   - frontend/style.css
   - frontend/app.js
5. Do NOT replace or delete data/cpcb_air_quality.json.
6. In VS Code, open Terminal > New Terminal.
7. Run:
   gcc backend/main.c -o backend/air_quality.exe
8. If compilation succeeds, run:
   node server.js
9. Open:
   http://localhost:3000

If the gcc command reports an error, do not continue to node server.js. Copy the error text and ask for help.

FILES INCLUDED
- backend/main.c
- server.js
- frontend/index.html
- frontend/style.css
- frontend/app.js

The existing data/cpcb_air_quality.json remains in your project and is not included in this upgrade ZIP.
