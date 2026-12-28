import React, { useState } from 'react';

export function VisitorGrowthChart({ history = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!history.length) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--btb-text-soft, #7b8e86)' }}>
        No visitor history recorded yet.
      </div>
    );
  }

  const width = 620;
  const height = 210;
  const padLeft = 36;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = history.map((d) => d.visitors);
  const maxVal = Math.max(10, ...values);
  const minVal = 0;

  const points = history.map((d, i) => {
    const x = padLeft + (history.length === 1 ? plotW / 2 : (i / (history.length - 1)) * plotW);
    const y = padTop + plotH - ((d.visitors - minVal) / (maxVal - minVal || 1)) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gridTicks = [0, 0.5, 1].map((frac) => Math.round(maxVal * frac));

  return (
    <div style={{ position: 'relative' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
        role="img"
        aria-label="Daily website visitor growth graph"
      >
        <defs>
          <linearGradient id="visitorAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#568773" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#B9D8C5" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {gridTicks.map((tick, idx) => {
          const y = padTop + plotH - (tick / (maxVal || 1)) * plotH;
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(37, 59, 50, 0.09)"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#7b8e86"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#visitorAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#568773"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((pt, idx) => {
          const isHovered = hoverIdx === idx;
          const showLabel = idx === 0 || idx === Math.floor(points.length / 2) || idx === points.length - 1;
          return (
            <g
              key={pt.date}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4}
                fill={isHovered ? '#253B32' : '#568773'}
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#7b8e86"
                >
                  {pt.date.slice(5)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoverIdx !== null && points[hoverIdx] && (
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 12,
            background: '#253B32',
            color: '#FFFFFF',
            padding: '0.42rem 0.8rem',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: 600,
            boxShadow: '0 8px 20px rgba(37, 59, 50, 0.18)',
          }}
        >
          {points[hoverIdx].date}: {points[hoverIdx].visitors} visitors
        </div>
      )}
    </div>
  );
}
