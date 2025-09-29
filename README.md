# Real‑Time Performance Monitoring Dashboard

This project is a **real‑time monitoring dashboard** built with **React** and **TypeScript**. It simulates a generic monitoring system (e.g. servers, networks or IoT devices) and displays live metrics in an interactive dashboard. The goal is to showcase advanced front‑end skills, TypeScript proficiency and data‑visualisation expertise in a way that is completely independent from any employer or proprietary product.

The application demonstrates:

* **Dynamic data visualisation** using custom charts powered by D3.js. It includes a real‑time line chart, a live updating donut chart and a comparative bar chart.
* **Streaming data** via a lightweight Node.js WebSocket server. The client connects to `ws://localhost:8080` and receives new metrics every second.
* **Interactive controls** for selecting the time window, metric to visualise and toggling live updates. An anomaly highlighter and play/pause toggle are also provided.
* **Responsive layout** with a clean, modern design built using Tailwind CSS. The dashboard looks great on both desktop and mobile screens.
* **Type safety** through extensive use of TypeScript interfaces and generics. All data passed between components is strongly typed.
* **Testability** using Vitest and React Testing Library. A sample unit test is included to verify the data provider hook.

This repository includes both the front‑end and a simple back‑end simulator for the data feed. See below for installation and usage instructions.

## Features

* **Real‑Time Line Chart** – Continuously plots the selected metric over the chosen time window. New data points animate smoothly onto the chart.
* **Live Donut Chart** – Shows the current CPU usage relative to idle CPU, updating in real time.
* **Comparative Bar Chart** – Displays the latest values of CPU, memory and throughput relative to their configured maximums.
* **Stats Cards** – At‑a‑glance cards summarising the latest CPU, memory, latency and throughput values. Cards change colour when values exceed thresholds.
* **Interactive Controls** – Buttons to select the time window (1 minute, 5 minutes, 1 hour), a dropdown to choose the metric for the line chart, a play/pause toggle and a high‑threshold toggle to highlight anomalies.
* **WebSocket Data Service** – A Node.js server (`server.js`) that emits random metric samples every second over WebSockets. The client auto‑reconnects if the connection drops.
* **Responsive Design** – The dashboard uses CSS grid and flexbox (via Tailwind) to adjust gracefully across screen sizes.

## Getting Started

### Prerequisites

* **Node.js** version 18 or newer

### Installation

1. Clone or download this repository.
2. Install dependencies:

   ```bash
   npm install
   ```
3. Start the data server and the front‑end in separate terminals:

   **Terminal A** (data server):

   ```bash
   npm run start
   ```

   **Terminal B** (front‑end development server):

   ```bash
   npm run dev
   ```

4. Open your browser to the URL printed by Vite (usually `http://localhost:5173`). You should see the dashboard with live updating charts.

### Building for Production

To build a production bundle of the front‑end:

```bash
npm run build
# optionally preview the built site
npm run serve
```

### Running Tests

This project uses **Vitest** for unit tests. To run the tests:

```bash
npm test
```

## License

This project is provided for demonstration purposes under the MIT license. Feel free to adapt it for your own use.
