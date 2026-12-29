'use client';

import { useEffect, useRef, useState } from 'react';

const CITIES = [
  { name: 'Mumbai', coords: [72.87, 19.07] },
  { name: 'Delhi', coords: [77.2, 28.61] },
  { name: 'Bengaluru', coords: [77.59, 12.97] },
  { name: 'London', coords: [-0.12, 51.5] },
  { name: 'New York', coords: [-74.0, 40.71] },
  { name: 'San Francisco', coords: [-122.4, 37.77] },
  { name: 'Dubai', coords: [55.27, 25.2] },
  { name: 'Singapore', coords: [103.82, 1.35] },
  { name: 'Toronto', coords: [-79.38, 43.65] },
  { name: 'Sydney', coords: [151.2, -33.86] }
];

const ORIGIN = [81.8463, 25.4358];

function FallbackGlobe() {
  return (
    <div className="globe-fallback">
      <svg viewBox="0 0 640 420" role="img" aria-label="Prayagraj connected to global cities">
        <circle cx="320" cy="210" r="170" fill="none" stroke="#d97706" strokeOpacity="0.45" strokeWidth="1.5" />
        <ellipse cx="320" cy="210" rx="80" ry="170" fill="none" stroke="#d97706" strokeOpacity="0.25" />
        <line x1="150" y1="210" x2="490" y2="210" stroke="#d97706" strokeOpacity="0.25" />
        <path d="M320 210c-40-70 20-120 70-140M320 210c-70-40-120-10-150 40M320 210c-50 60-10 130 60 160M320 210c80-20 130 10 150 70" fill="none" stroke="#9b111e" strokeWidth="2" strokeDasharray="6 6" />
        <circle cx="320" cy="210" r="14" fill="#d97706" stroke="#5c0a1b" strokeWidth="3" />
        <text x="320" y="240" textAnchor="middle" fill="#5c0a1b" fontSize="15" fontWeight="700">Prayagraj</text>
        <circle cx="250" cy="130" r="6" fill="#9b111e" />
        <circle cx="430" cy="120" r="6" fill="#9b111e" />
        <circle cx="470" cy="250" r="6" fill="#9b111e" />
        <circle cx="190" cy="280" r="6" fill="#9b111e" />
        <text x="320" y="30" textAnchor="middle" fill="#5c0a1b" fontSize="13" fontWeight="800" letterSpacing="2">GLOBAL VEDIC GUIDANCE</text>
      </svg>
    </div>
  );
}

export default function Globe3D() {
  const containerRef = useRef(null);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    let cancelled = false;
    let globe = null;
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || status !== 'idle' || cancelled) return;
        setStatus('loading');
        try {
          const module = await import('globe.gl');
          const Globe = module.default;
          if (cancelled) return;

          globe = new Globe(container, {
            globeImageUrl: 'https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png',
            backgroundColor: 'rgba(0,0,0,0)',
            showAtmosphere: true,
            atmosphereColor: '#F59E0B',
            atmosphereAltitude: 0.18,
            height: 2.1,
            defaultColor: '#f8efe2',
            pointsData: [
              { name: 'Prayagraj', coords: ORIGIN, size: 0.35 },
              ...CITIES.map((city) => ({ name: city.name, coords: city.coords, size: 0.12 }))
            ],
            pointColor: (d) => (d.name === 'Prayagraj' ? '#9B111E' : '#D97706'),
            pointRadius: 1.1,
            pointLabel: 'name',
            arcsData: CITIES.map((city) => ({
              from: ORIGIN,
              to: city.coords,
              label: city.name
            })),
            arcColor: () => ['#D97706', '#9B111E'],
            arcAltitude: 0.25,
            arcAltitudeAutoScale: 0.35,
            arcDashLength: 0.4,
            arcDashGap: 0.2,
            arcDashAnimateTime: 2000,
            arcStroke: 0.5,
            labelsData: CITIES.map((city) => ({ name: city.name, coords: city.coords })),
            labelText: 'name',
            labelSize: 1.1,
            labelColor: '#5c0a1b'
          });

          const renderer = globe.renderer?.();
          renderer?.setPixelRatio?.(Math.min(window.devicePixelRatio || 1, 1.5));

          const controls = globe.controls?.();
          if (controls) {
            controls.autoRotate = true;
            controls.autoRotateSpeed = 0.6;
            controls.enablePan = false;
          }

          const resize = () => {
            globe.width?.(container.clientWidth);
            globe.height?.(container.clientHeight);
          };
          window.addEventListener('resize', resize);

          if (cancelled) {
            window.removeEventListener('resize', resize);
            return;
          }
          setStatus('ready');
        } catch {
          if (!cancelled) setStatus('fallback');
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      try {
        globe?._destructor?.();
      } catch {
        // Ignore teardown errors.
      }
    };
  }, []);

  return (
    <div className="globe-shell">
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} aria-label="Interactive 3D rotating Earth connecting Prayagraj to global cities" />
      {status !== 'ready' && <FallbackGlobe />}
      <div className="globe-overlay">
        <span className="badge">Live 3D · Drag to Rotate</span>
        <span className="badge badge-gold">Origin: Prayagraj 25.44°N, 81.85°E</span>
      </div>
    </div>
  );
}