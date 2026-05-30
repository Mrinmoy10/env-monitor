const request = require('supertest');
const { app, server } = require('../server');

afterAll(() => {
  server.close();
});

describe('Health Check', () => {
  test('GET /health should return status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('uptime');
  });
});

describe('Sensor Data Endpoints', () => {
  test('GET /api/sensors should return array of 4 locations', async () => {
    const res = await request(app).get('/api/sensors');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(4);
  });

  test('Each sensor reading should have required fields', async () => {
    const res = await request(app).get('/api/sensors');
    res.body.forEach(sensor => {
      expect(sensor).toHaveProperty('location');
      expect(sensor).toHaveProperty('temperature');
      expect(sensor).toHaveProperty('humidity');
      expect(sensor).toHaveProperty('airQuality');
      expect(sensor).toHaveProperty('timestamp');
    });
  });

  test('Temperature should be within realistic range (18-32)', async () => {
    const res = await request(app).get('/api/sensors');
    res.body.forEach(sensor => {
      expect(sensor.temperature).toBeGreaterThanOrEqual(18);
      expect(sensor.temperature).toBeLessThanOrEqual(32);
    });
  });

  test('GET /api/sensors/:location should return single reading', async () => {
    const res = await request(app).get('/api/sensors/Office');
    expect(res.statusCode).toBe(200);
    expect(res.body.location).toBe('Office');
    expect(res.body).toHaveProperty('temperature');
    expect(res.body).toHaveProperty('humidity');
    expect(res.body).toHaveProperty('airQuality');
  });
});

describe('Metrics Endpoint', () => {
  test('GET /metrics should return prometheus format', async () => {
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('temperature_celsius');
    expect(res.text).toContain('humidity_percent');
    expect(res.text).toContain('air_quality_index');
  });
});