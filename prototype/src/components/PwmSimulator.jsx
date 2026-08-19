import { useState } from 'react';

const V_SUPPLY = 12;
const WAVE_W = 600;
const WAVE_H = 140;
const PAD = 20;

function buildWave(duty, cycles) {
  const period = WAVE_W / cycles;
  const high = (period * duty) / 100;
  const points = [];
  let x = 0;
  let level = 'high';
  points.push([0, high > 0 ? WAVE_H - PAD : WAVE_H - PAD]);
  for (let i = 0; i < cycles; i++) {
    const start = i * period;
    if (duty === 100) {
      points.push([start, WAVE_H - PAD]);
      points.push([start + period, WAVE_H - PAD]);
    } else if (duty === 0) {
      points.push([start, WAVE_H - PAD]);
      points.push([start + period, WAVE_H - PAD]);
    } else {
      points.push([start, WAVE_H - PAD]);
      points.push([start, WAVE_H - PAD]);
      points.push([start, PAD]);
      points.push([start + high, PAD]);
      points.push([start + high, WAVE_H - PAD]);
    }
    void level;
  }
  return points;
}

export default function PwmSimulator() {
  const [duty, setDuty] = useState(50);
  const [frequency, setFrequency] = useState(1000);
  const [cycles, setCycles] = useState(5);

  const avgVoltage = V_SUPPLY * (duty / 100);
  const periodMs = (1 / frequency) * 1000;
  const onTimeMs = periodMs * (duty / 100);

  const wave = buildWave(duty, cycles);
  const path = wave.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x},${y}`).join(' ');

  return (
    <div className="pwm-sim" style={{ border: '1px solid #3d444d', borderRadius: 8, padding: '1rem 1.2rem', background: '#0d1117' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>PWM Signal Simulator</h3>
        <span style={{ color: '#8b949e', fontSize: '0.8rem' }}>React island · hydrated with client:load</span>
      </div>

      <svg width="100%" viewBox={`0 0 ${WAVE_W} ${WAVE_H}`} style={{ marginTop: '0.8rem', background: '#0d1117' }} aria-label="PWM waveform">
        <line x1={PAD - 10} y1={WAVE_H - PAD} x2={WAVE_W} y2={WAVE_H - PAD} stroke="#3d444d" strokeWidth="1" />
        <line x1={PAD - 10} y1={PAD} x2={WAVE_W} y2={PAD} stroke="#3d444d" strokeWidth="1" strokeDasharray="4 4" />
        <text x={4} y={PAD + 4} fill="#8b949e" fontSize="11">12 V</text>
        <text x={4} y={WAVE_H - PAD + 14} fill="#8b949e" fontSize="11">0 V</text>
        <path d={path} fill="none" stroke="#58a6ff" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x={0} y={PAD} width={WAVE_W} height={WAVE_H - PAD * 2} fill="#1f6feb" opacity={duty > 0 && duty < 100 ? 0.08 : 0} />
      </svg>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
        <div>
          <label htmlFor="duty" style={{ color: '#8b949e', fontSize: '0.8rem' }}>Duty cycle</label>
          <input id="duty" type="range" min="0" max="100" value={duty} onChange={(e) => setDuty(Number(e.target.value))} style={{ width: '100%' }} />
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{duty}%</div>
        </div>
        <div>
          <label htmlFor="freq" style={{ color: '#8b949e', fontSize: '0.8rem' }}>Frequency</label>
          <select id="freq" value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} style={{ width: '100%', padding: '0.3rem', background: '#161b22', color: '#e6edf3', borderRadius: 6 }}>
            <option value={100}>100 Hz</option>
            <option value={1000}>1 kHz</option>
            <option value={10000}>10 kHz</option>
            <option value={20000}>20 kHz</option>
          </select>
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{frequency} Hz</div>
        </div>
        <div>
          <label htmlFor="cycles" style={{ color: '#8b949e', fontSize: '0.8rem' }}>Cycles on screen</label>
          <input id="cycles" type="range" min="1" max="10" value={cycles} onChange={(e) => setCycles(Number(e.target.value))} style={{ width: '100%' }} />
          <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{cycles}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', padding: '0.7rem 1rem', background: '#161b22', borderRadius: 8 }}>
        <div>
          <div style={{ color: '#8b949e', fontSize: '0.75rem' }}>Average voltage</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{avgVoltage.toFixed(1)} V</div>
        </div>
        <div>
          <div style={{ color: '#8b949e', fontSize: '0.75rem' }}>Period</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{periodMs.toFixed(2)} ms</div>
        </div>
        <div>
          <div style={{ color: '#8b949e', fontSize: '0.75rem' }}>ON time</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{onTimeMs.toFixed(2)} ms</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ color: '#8b949e', fontSize: '0.75rem' }}>Effective fan speed</div>
          <div style={{ height: '1.1rem', background: '#0d1117', borderRadius: 4, border: '1px solid #3d444d' }}>
            <div style={{ width: `${duty}%`, height: '100%', background: duty > 66 ? '#3fb950' : duty > 33 ? '#e3b341' : '#f85149', borderRadius: 4 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
