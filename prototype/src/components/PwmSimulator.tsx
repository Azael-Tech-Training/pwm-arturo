import { useEffect, useRef, useState } from 'react';

const SOURCE_VOLTAGE = 12;

export default function PwmSimulator() {
  const [duty, setDuty] = useState(50);
  const [freq, setFreq] = useState(20);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fanBladesRef = useRef<SVGGElement | null>(null);
  const bulbRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let animationId = 0;
    let fanAngle = 0;
    let lastTime = performance.now();

    const setupCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = 150 * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const animate = (now: number) => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = '#0a220b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 10; i++) {
        const x = (w / 10) * i;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let i = 1; i < 6; i++) {
        const y = (h / 6) * i;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const dutyFrac = duty / 100;
      const yLow = h * 0.8;
      const yHigh = h * 0.2;
      const periodSec = 1 / freq;

      ctx.strokeStyle = '#10b981';
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#10b981';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      ctx.beginPath();

      let lastY: number | null = null;
      for (let x = 0; x < w; x++) {
        const t = (x / w) * 0.05;
        const cycleFraction = (t / periodSec) % 1.0;
        const val = cycleFraction < dutyFrac ? 1 : 0;
        const y = val === 1 ? yHigh : yLow;
        if (x === 0) ctx.moveTo(x, y);
        else {
          if (lastY !== null && lastY !== y) ctx.lineTo(x, lastY);
          ctx.lineTo(x, y);
        }
        lastY = y;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      const deltaTime = (now - lastTime) / 1000;
      lastTime = now;

      let pulseFactor = 1.0;
      if (freq < 15) {
        const wave = Math.sin((2 * Math.PI * freq * now) / 1000);
        pulseFactor = wave > 1 - (2 * duty) / 100 ? 1.2 : 0.2;
        if (duty === 0) pulseFactor = 0;
      }
      const speed = (duty / 100) * 720 * pulseFactor;
      fanAngle = (fanAngle + speed * deltaTime) % 360;
      fanBladesRef.current?.setAttribute('transform', `rotate(${fanAngle} 30 30)`);

      const intensity = duty / 100;
      if (bulbRef.current) {
        if (intensity > 0) {
          bulbRef.current.style.opacity = String(0.25 + intensity * 0.75);
        } else {
          bulbRef.current.style.opacity = '0';
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    lastTime = performance.now();
    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', setupCanvas);
    };
  }, [duty, freq]);

  const avgVoltage = ((SOURCE_VOLTAGE * duty) / 100).toFixed(2);
  const speedLabel = duty === 0 ? 'Off' : duty > 75 ? 'High' : duty > 45 ? 'Medium' : 'Low';

  return (
    <div class="widget">
      <div class="widget-title">
        <span>Interactive PWM Simulator</span>
        <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>
          V_source = {SOURCE_VOLTAGE} V
        </span>
      </div>

      <div class="sim-controls">
        <div class="control-group">
          <label htmlFor="dutySlider">Duty Cycle (Pulse Width)</label>
          <div class="slider-container">
            <input
              id="dutySlider"
              type="range"
              min="0"
              max="100"
              value={duty}
              onChange={(e) => setDuty(Number(e.target.value))}
            />
            <span class="control-val">{duty}%</span>
          </div>
        </div>
        <div class="control-group">
          <label htmlFor="freqSlider">Frequency (Cycles/Sec)</label>
          <div class="slider-container">
            <input
              id="freqSlider"
              type="range"
              min="1"
              max="100"
              value={freq}
              onChange={(e) => setFreq(Number(e.target.value))}
            />
            <span class="control-val">{freq} Hz</span>
          </div>
        </div>
      </div>

      <div class="sim-output">
        <div class="scope-container">
          <canvas ref={canvasRef} class="scope-screen" />
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'var(--accent-success)',
              marginTop: '5px',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>Average V: {avgVoltage} V</span>
            <span>Scale: 5ms/div</span>
          </div>
        </div>

        <div class="demo-component">
          <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
            Actuator Status
          </div>
          <svg class="fan-icon" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="28" fill="none" stroke="#374151" strokeWidth="2" />
            <g ref={fanBladesRef}>
              <path d="M30 30 Q35 15 30 5 Q25 15 30 30" fill="#3b82f6" />
              <path d="M30 30 Q45 35 55 30 Q45 25 30 30" fill="#3b82f6" />
              <path d="M30 30 Q35 45 30 55 Q25 45 30 30" fill="#3b82f6" />
              <path d="M30 30 Q15 35 5 30 Q15 25 30 30" fill="#3b82f6" />
            </g>
            <circle cx="30" cy="30" r="4" fill="#1e3a5f" />
          </svg>
          <svg class="bulb-icon" viewBox="0 0 24 24">
            <path
              d="M12 2C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"
              fill="#f59e0b"
            />
            <circle ref={bulbRef} cx="12" cy="9" r="2.5" fill="#fff" opacity="0.7" />
          </svg>
          <div
            style={{
              fontSize: '0.75rem',
              textAlign: 'center',
              color: 'var(--text-secondary)',
            }}
          >
            Duty: {duty}% | Motor: {speedLabel}
          </div>
        </div>
      </div>
    </div>
  );
}