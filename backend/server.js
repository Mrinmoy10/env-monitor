const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Simulates realistic sensor readings
function generateSensorData(location) {
  return {
    location,
    timestamp: new Date().toISOString(),
    temperature: parseFloat((18 + Math.random() * 14).toFixed(1)),
    humidity: parseFloat((40 + Math.random() * 40).toFixed(1)),
    airQuality: parseFloat((20 + Math.random() * 80).toFixed(1)),
  };
}

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/api/sensors', (req, res) => {
  const locations = ['Room A', 'Room B', 'Office', 'Lab'];
  const data = locations.map(generateSensorData);
  res.json(data);
});

app.get('/api/sensors/:location', (req, res) => {
  const location = req.params.location;
  if (!location) {
    return res.status(400).json({ error: 'Location is required' });
  }
  res.json(generateSensorData(location));
});

// Prometheus-style metrics endpoint
app.get('/metrics', (req, res) => {
  const data = generateSensorData('server');
  res.set('Content-Type', 'text/plain');
  res.send(`
# HELP temperature_celsius Current temperature in Celsius
# TYPE temperature_celsius gauge
temperature_celsius ${data.temperature}

# HELP humidity_percent Current humidity percentage
# TYPE humidity_percent gauge
humidity_percent ${data.humidity}

# HELP air_quality_index Current air quality index
# TYPE air_quality_index gauge
air_quality_index ${data.airQuality}
  `.trim());
});

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app, server };