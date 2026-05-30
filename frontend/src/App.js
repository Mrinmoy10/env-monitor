import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const API_URL = 'http://localhost:4000';

function MetricCard({ title, value, unit, color, status }) {
  return (
    <div style={{ background: '#1e1e2e', borderRadius: 12, padding: '20px', flex: 1, minWidth: 180, borderLeft: `4px solid ${color}` }}>
      <p style={{ color: '#888', margin: 0, fontSize: 13 }}>{title}</p>
      <h2 style={{ color, margin: '8px 0', fontSize: 32 }}>{value}<span style={{ fontSize: 14, marginLeft: 4 }}>{unit}</span></h2>
      <span style={{ fontSize: 12, color: status === 'Good' ? '#50fa7b' : status === 'Warning' ? '#ffb86c' : '#ff5555' }}>● {status}</span>
    </div>
  );
}

function getAirStatus(aqi) { return aqi < 50 ? 'Good' : aqi < 80 ? 'Warning' : 'Critical'; }
function getTempStatus(t) { return t < 24 ? 'Good' : t < 28 ? 'Warning' : 'Critical'; }
function getHumStatus(h) { return h >= 40 && h <= 60 ? 'Good' : 'Warning'; }

export default function App() {
  const [sensors, setSensors] = useState([]);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState('Room A');
  const [lastUpdated, setLastUpdated] = useState('');
  const [connected, setConnected] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch(`${API_URL}/api/sensors`);
      const data = await res.json();
      setSensors(data);
      setConnected(true);
      setLastUpdated(new Date().toLocaleTimeString());
      const reading = data.find(d => d.location === selected);
      if (reading) {
        setHistory(prev => [...prev.slice(-19), { time: new Date().toLocaleTimeString(), ...reading }]);
      }
    } catch { setConnected(false); }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
useEffect(() => { fetchData(); const i = setInterval(fetchData, 5000); return () => clearInterval(i); }, [selected]);

  const current = sensors.find(s => s.location === selected);

  return (
    <div style={{ background: '#13131f', minHeight: '100vh', color: '#fff', fontFamily: 'sans-serif', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, color: '#bd93f9' }}>🌿 Environmental Monitor</h1>
          <p style={{ margin: 0, fontSize: 12, color: '#666' }}>Cloud-Based Real-Time Dashboard</p>
        </div>
        <div style={{ textAlign: 'right', fontSize: 12 }}>
          <span style={{ color: connected ? '#50fa7b' : '#ff5555' }}>● {connected ? 'Connected' : 'Disconnected'}</span>
          <p style={{ margin: 0, color: '#666' }}>Updated: {lastUpdated}</p>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ color: '#888', fontSize: 13, marginRight: 10 }}>Location:</label>
        {['Room A', 'Room B', 'Office', 'Lab'].map(loc => (
          <button key={loc} onClick={() => setSelected(loc)}
            style={{ marginRight: 8, padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
              background: selected === loc ? '#bd93f9' : '#2a2a3e', color: '#fff', fontSize: 13 }}>
            {loc}
          </button>
        ))}
      </div>

      {current && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
          <MetricCard title="Temperature" value={current.temperature} unit="°C" color="#ff79c6" status={getTempStatus(current.temperature)} />
          <MetricCard title="Humidity" value={current.humidity} unit="%" color="#8be9fd" status={getHumStatus(current.humidity)} />
          <MetricCard title="Air Quality Index" value={current.airQuality} unit="AQI" color="#50fa7b" status={getAirStatus(current.airQuality)} />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', color: '#bd93f9', fontSize: 14 }}>📈 Live Trends — {selected}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#666' }} />
              <YAxis tick={{ fontSize: 10, fill: '#666' }} />
              <Tooltip contentStyle={{ background: '#1e1e2e', border: '1px solid #444' }} />
              <Legend />
              <Line type="monotone" dataKey="temperature" stroke="#ff79c6" dot={false} name="Temp °C" />
              <Line type="monotone" dataKey="humidity" stroke="#8be9fd" dot={false} name="Humidity %" />
              <Line type="monotone" dataKey="airQuality" stroke="#50fa7b" dot={false} name="AQI" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', color: '#bd93f9', fontSize: 14 }}>📊 All Locations Comparison</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sensors}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="location" tick={{ fontSize: 10, fill: '#666' }} />
              <YAxis tick={{ fontSize: 10, fill: '#666' }} />
              <Tooltip contentStyle={{ background: '#1e1e2e', border: '1px solid #444' }} />
              <Legend />
              <Bar dataKey="temperature" fill="#ff79c6" name="Temp °C" />
              <Bar dataKey="humidity" fill="#8be9fd" name="Humidity %" />
              <Bar dataKey="airQuality" fill="#50fa7b" name="AQI" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: '#1e1e2e', borderRadius: 12, padding: 16 }}>
        <h3 style={{ margin: '0 0 12px', color: '#bd93f9', fontSize: 14 }}>📋 All Sensor Readings</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ color: '#888' }}>
              {['Location', 'Temperature', 'Humidity', 'Air Quality', 'Status', 'Timestamp'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid #333' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sensors.map(s => (
              <tr key={s.location} style={{ borderBottom: '1px solid #222' }}>
                <td style={{ padding: '8px 12px' }}>{s.location}</td>
                <td style={{ padding: '8px 12px', color: '#ff79c6' }}>{s.temperature}°C</td>
                <td style={{ padding: '8px 12px', color: '#8be9fd' }}>{s.humidity}%</td>
                <td style={{ padding: '8px 12px', color: '#50fa7b' }}>{s.airQuality}</td>
                <td style={{ padding: '8px 12px' }}><span style={{ color: getAirStatus(s.airQuality) === 'Good' ? '#50fa7b' : '#ffb86c' }}>● {getAirStatus(s.airQuality)}</span></td>
                <td style={{ padding: '8px 12px', color: '#666', fontSize: 11 }}>{new Date(s.timestamp).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}