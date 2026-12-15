# AirScope India
### Air Quality Monitoring and Pollution Trend Analyzer

AirScope India is a web-based air-quality monitoring and analysis dashboard developed to organize and visualize pollutant measurements from monitoring stations across different Indian cities.

The project uses a downloaded dataset published through the Government of India's data.gov.in portal by the Central Pollution Control Board (CPCB). It combines C programming, Node.js and modern web technologies to process and present environmental data through an interactive dashboard.

## Live Project

**Frontend Website:** https://airscope-india.vercel.app

**Backend Server:** https://airscope-india.onrender.com

The frontend is hosted on Vercel, while the backend is deployed on Render. Both communicate through API endpoints.

## Features

- Processes a downloaded CPCB air-quality dataset in JSON format.
- Groups pollutant records by state, city and monitoring station.
- Supports six pollutant categories: PM2.5, PM10, NO2, SO2, CO and O3.
- Uses available average pollutant measurements (`avg_value`).
- Generates a structured CSV file for C-based processing.
- Displays the total number of monitoring stations and cities covered.
- Presents average PM2.5 and PM10 measurements.
- Provides a city-wise particulate matter comparison chart.
- Includes a searchable monitoring-station table.
- Provides a publicly accessible web dashboard.

## Technologies Used

| Technology | Purpose |
|---|---|
| C | Data processing and summary generation |
| Node.js | Backend server and API handling |
| HTML | Frontend structure |
| CSS | Dashboard styling |
| JavaScript | Frontend functionality and API communication |
| JSON | Source dataset format |
| CSV | Prepared station-level data |
| GCC | C compiler |
| Git and GitHub | Version control and source-code management |
| Render | Backend deployment |
| Vercel | Frontend deployment |

## Dataset Source

The project uses the Government of India's data.gov.in resource titled:

**Real time Air Quality Index from various locations**

Published through the Central Pollution Control Board (CPCB), under the Ministry of Environment, Forest and Climate Change.

**Source:** https://data.gov.in/resource/real-time-air-quality-index-various-locations

The downloaded dataset is stored in:

`data/cpcb_air_quality.json`

The dataset contains station-level pollutant records, including state, city, station, pollutant identifier, average value and reporting timestamp.

## System Architecture

The application follows a data-processing pipeline:

1. **Dataset Input:** Node.js reads the downloaded CPCB JSON dataset.
2. **Data Validation:** Records are checked and entries without required station information are skipped.
3. **Data Grouping:** Records are grouped by state, city and monitoring station.
4. **Pollutant Mapping:** Available pollutant measurements are organized into separate fields.
5. **CSV Generation:** The prepared station-level data is written into `data/live_data.csv`.
6. **C Processing:** The C program processes the CSV file and generates summary information in JSON format.
7. **API Communication:** Node.js exposes the processed information through API endpoints.
8. **Dashboard Display:** The frontend retrieves and displays the information through charts, summary cards and a searchable table.

## Project Structure

```text
AirScope-India/
│
├── backend/
│   ├── main.c
│   └── air_quality.exe
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── data/
│   ├── cpcb_air_quality.json
│   └── live_data.csv
│
├── server.js
├── README.md
├── PROJECT_NOTES.md
└── .gitignore
```

Note: The compiled executable may differ between Windows and Linux deployment environments. The `.exe` file is used for local Windows development, while Render builds the Linux executable during deployment.

## Backend API Endpoints

The Node.js backend provides the following endpoints:

| Endpoint | Function |
|---|---|
| `/api/data` | Processes the saved dataset and returns dashboard information |
| `/api/refresh` | Reprocesses the locally stored dataset |
| `/api/last-data` | Returns the most recently processed summary held in server memory |

## Deployment

The project is deployed using three platforms:

**GitHub – Source Code Management**

GitHub is used to store and manage the project's source code and maintain version history.

**Render – Backend Hosting**

The Node.js server and C program are deployed as a web service on Render. The C source code is compiled during deployment.

**Vercel – Frontend Hosting**

The frontend files are deployed on Vercel and configured to communicate with the backend hosted on Render.

## Important Data Limitations

- The application uses a downloaded CPCB JSON snapshot and does not automatically retrieve new readings from CPCB.
- The Refresh Dashboard feature reprocesses the locally stored dataset; it does not download fresh readings.
- The displayed measurements depend on the contents and reporting timestamps of the downloaded dataset.
- The source dataset used in this implementation does not contain a ready-made AQI field. Therefore, the application does not claim to calculate official CPCB AQI.
- Long-term historical data storage and historical trend analysis are not implemented in the current version.
- A separate database is not used; the JSON file acts as the stored source dataset.

## Future Enhancements

- Integration of an authorized data.gov.in API workflow for automatic data retrieval.
- Database integration for storing dated pollutant measurements.
- Historical pollutant trend analysis and visualization.
- Interactive geographical map of monitoring stations.
- Weather information integration through a reliable external data source.
- Official AQI calculation using the applicable CPCB methodology.
- Improved data validation and accessibility.

## Conclusion

AirScope India demonstrates how publicly available environmental data can be processed and presented through a web-based application. By combining C programming, Node.js and frontend technologies, the project transforms raw pollutant records into organized information and visual comparisons.

The application provides a publicly accessible dashboard through Vercel, with its backend processing hosted on Render.

## Author

**Aishika Majumder**

B.Tech – Computer Science and Engineering (Artificial Intelligence)  
Amrita Vishwa Vidyapeetham, Haridwar  
Academic Year: 2026–2027