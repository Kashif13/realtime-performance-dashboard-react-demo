// Simple WebSocket data generator server
// Run `npm run start` to launch this server on port 8080.

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Utility to generate pseudo‑random metrics with smooth variations
let lastCpu = 50;
let lastMem = 8000; // MB
let lastLatency = 50; // ms
let lastThroughput = 50; // Mbps

function generateMetrics() {
  // Generate values with random walk behaviour for more realistic trends
  lastCpu = Math.min(100, Math.max(0, lastCpu + (Math.random() - 0.5) * 10));
  lastMem = Math.min(20000, Math.max(0, lastMem + (Math.random() - 0.5) * 1000));
  lastLatency = Math.min(200, Math.max(0, lastLatency + (Math.random() - 0.5) * 20));
  lastThroughput = Math.min(100, Math.max(0, lastThroughput + (Math.random() - 0.5) * 10));
  return {
    timestamp: Date.now(),
    cpuUsage: parseFloat(lastCpu.toFixed(2)),
    memoryUsage: parseFloat(lastMem.toFixed(0)),
    networkLatency: parseFloat(lastLatency.toFixed(2)),
    throughput: parseFloat(lastThroughput.toFixed(2)),
  };
}

wss.on('connection', (ws) => {
  console.log('Client connected');
  // Immediately send initial metric to new client
  ws.send(JSON.stringify(generateMetrics()));
  // Send updates every second
  const interval = setInterval(() => {
    const data = generateMetrics();
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }, 1000);
  ws.on('close', () => {
    clearInterval(interval);
    console.log('Client disconnected');
  });
});

// Provide a simple health check route
app.get('/', (req, res) => {
  res.send('Real‑Time Data Server is running');
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`WebSocket data server running on port ${PORT}`);
});