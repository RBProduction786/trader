import React, { useId } from 'react';
import type { VisualConfig } from '../types';

interface CalculatorVisualProps {
  config: VisualConfig;
  className?: string;
  alt?: string;
}

function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function getKeyLabels(mode: VisualConfig['screenMode'], rows: number, cols: number): string[] {
  if (mode === 'graph') {
    return ['Y=', 'WIN', 'ZOOM', 'TRCE', 'GRPH', '2nd', 'MODE', 'DEL', '▲', 'STAT', 'MATH', 'APPS', '◄', '►', 'VARS', 'x²', 'SIN', 'COS', 'TAN', '▼', 'LOG', '7', '8', '9', '÷', 'LN', '4', '5', '6', '×', '(', '1', '2', '3', '−', ')', '0', '.', '(-)', 'EXE'];
  }
  if (mode === 'financial') {
    return ['N', 'I/Y', 'PV', 'PMT', 'FV', 'CPT', 'ENTER', 'CF', 'NPV', 'IRR', 'BGN', 'AMORT', 'x²', '√x', '÷', 'STO', '7', '8', '9', '×', 'RCL', '4', '5', '6', '−', 'CE/C', '1', '2', '3', '+', 'ON', '0', '.', '+/−', '='];
  }
  if (mode === 'formula' || mode === 'electrical' || mode === 'stats') {
    return ['SHF', 'ALP', '▲', 'MOD', 'ON', 'x⁻¹', '√x', 'x²', 'log', 'ln', 'sin', 'cos', 'tan', '(', ')', 'STO', 'ENG', 'M+', 'DEL', 'AC', '7', '8', '9', '×', '÷', '4', '5', '6', '+', '−', '1', '2', '3', 'Ans', '=', '0', '.', '×10', 'S⇔D', 'EXE'];
  }
  if (mode === 'construction') {
    return ['FT', 'IN', 'FRAC', 'CONV', 'OFF', 'PITCH', 'RISE', 'RUN', 'DIAG', '÷', '7', '8', '9', 'L×W', '×', '4', '5', '6', 'VOL', '−', '1', '2', '3', 'M+', '+', '0', '.', 'C', 'AC', '='];
  }
  if (mode === 'tax' || mode === 'currency' || mode === 'dual') {
    return ['RATE', 'TAX+', 'TAX−', 'GT', 'AC', 'C1', 'C2', 'C3', 'MU', '÷', '7', '8', '9', '√', '×', '4', '5', '6', '%', '−', '1', '2', '3', 'M−', '+', '0', '00', '.', 'M+', '='];
  }
  if (mode === 'mechanical') {
    return ['9', '9', '9', '9', '9', '8', '8', '8', '8', '8', '7', '7', '7', '7', '7', '6', '6', '6', '6', '6', '5', '5', '5', '5', '5', '4', '4', '4', '4', '4', '3', '3', '3', '3', '3', '2', '2', '2', '2', '2', '1', '1', '1', '1', '1'];
  }
  if (rows <= 4 && cols <= 4) {
    return ['MRC', 'M−', 'M+', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+'];
  }
  return ['MC', 'MR', 'M−', 'M+', 'AC', '7', '8', '9', '%', '÷', '4', '5', '6', '√', '×', '1', '2', '3', '+/−', '−', '0', '00', '.', 'C', '=', 'GT', 'MU', 'CE', 'TAX', '→'];
}

export const CalculatorVisual: React.FC<CalculatorVisualProps> = ({ config, className = '', alt }) => {
  const uid = useId().replace(/:/g, '');
  const {
    chassis,
    bodyColor,
    bezelColor,
    screenBg,
    screenFg,
    screenMode,
    screenText,
    screenSubtext,
    keyColor,
    keyTextColor,
    accentColor,
    secondaryAccent,
    solarCells,
    rows,
    cols,
    labelTop,
    labelModel,
    paperText,
    metalFinish,
    rubberBumper,
    roundKeys,
  } = config;

  const isWide = chassis === 'desktop' || chassis === 'desktop_tilted' || chassis === 'dual_display' || chassis === 'printing' || chassis === 'mechanical' || chassis === 'adding';
  const bodyW = isWide ? (chassis === 'printing' || chassis === 'adding' ? 210 : 226) : chassis === 'pocket' || chassis === 'slim_solar' ? 142 : 164;
  const bodyH = chassis === 'printing' || chassis === 'adding' ? 202 : chassis === 'desktop' || chassis === 'desktop_tilted' || chassis === 'dual_display' ? 204 : chassis === 'mechanical' ? 196 : chassis === 'pocket' ? 210 : 236;
  const bx = (400 - bodyW) / 2;
  const by = chassis === 'printing' || chassis === 'adding' ? 76 : (300 - bodyH) / 2 - 2;
  const rx = chassis === 'mechanical' ? 12 : chassis === 'pocket' ? 18 : chassis === 'construction' ? 18 : 14;

  const bodyLight = adjustHex(bodyColor, metalFinish ? 42 : 22);
  const bodyDark = adjustHex(bodyColor, -28);
  const keyLight = adjustHex(keyColor, 18);
  const keyDark = adjustHex(keyColor, -22);

  const screenX = bx + (isWide ? 18 : 15);
  const screenW = bodyW - (isWide ? 36 : 30);
  const screenY = by + (chassis === 'printing' || chassis === 'adding' ? 34 : 30);
  const screenH =
    screenMode === 'graph'
      ? 72
      : screenMode === 'financial' || screenMode === 'formula' || screenMode === 'stats'
        ? 50
        : chassis === 'desktop_tilted' || chassis === 'dual_display'
          ? 44
          : chassis === 'mechanical'
            ? 32
            : 38;

  const keyAreaY = screenY + screenH + (chassis === 'printing' || chassis === 'adding' ? 22 : solarCells > 0 && !isWide ? 18 : 20);
  const keyAreaH = by + bodyH - keyAreaY - 14;
  const keyPadX = bx + 15;
  const keyPadW = bodyW - 30;
  const gap = 4.5;
  const cellW = (keyPadW - gap * (cols - 1)) / cols;
  const cellH = Math.min(22, (keyAreaH - gap * (rows - 1)) / rows);
  const actualRowsH = rows * cellH + (rows - 1) * gap;
  const keyStartY = keyAreaY + Math.max(0, (keyAreaH - actualRowsH) / 2);

  const labels = getKeyLabels(screenMode, rows, cols);

  return (
    <svg
      viewBox="0 0 400 300"
      className={`w-full h-full select-none ${className}`}
      role="img"
      aria-label={alt || `${labelTop} ${labelModel} calculator render`}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3F5F8" />
          <stop offset="100%" stopColor="#E6EBF1" />
        </linearGradient>
        <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bodyLight} />
          <stop offset="48%" stopColor={bodyColor} />
          <stop offset="100%" stopColor={bodyDark} />
        </linearGradient>
        <linearGradient id={`key-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={keyLight} />
          <stop offset="100%" stopColor={keyDark} />
        </linearGradient>
        <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={`paper-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E5E7EB" />
          <stop offset="18%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <filter id={`shadow-${uid}`} x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#0F172A" floodOpacity="0.20" />
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.10" />
        </filter>
        <filter id={`keyshadow-${uid}`} x="-10%" y="-10%" width="120%" height="135%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="0.8" floodColor="#000000" floodOpacity="0.28" />
        </filter>
      </defs>

      {/* Studio backdrop */}
      <rect x="0" y="0" width="400" height="300" fill={`url(#bg-${uid})`} />
      {/* Subtle studio floor horizon */}
      <ellipse cx="200" cy={by + bodyH + 8} rx={bodyW * 0.54} ry="10" fill="#0F172A" opacity="0.10" />

      {/* Mechanical side crank handle */}
      {chassis === 'mechanical' && (
        <g>
          <rect x={bx + bodyW - 2} y={by + 74} width="24" height="10" rx="3" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
          <rect x={bx + bodyW + 18} y={by + 30} width="10" height="54" rx="4" fill="#64748B" />
          <rect x={bx + bodyW + 16} y={by + 20} width="16" height="22" rx="6" fill={accentColor} />
          <line x1={bx + bodyW + 20} y1={by + 24} x2={bx + bodyW + 20} y2={by + 38} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
        </g>
      )}

      {/* Paper roll for printing & adding machines */}
      {(chassis === 'printing' || chassis === 'adding') && (
        <g>
          {/* Metal cradle arms */}
          <path d={`M${bx + 42} ${by + 8} L${bx + 42} ${by - 40} L${bx + bodyW - 42} ${by - 40} L${bx + bodyW - 42} ${by + 8}`} fill="none" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Roll cylinder */}
          <rect x={bx + 48} y={by - 58} width={bodyW - 96} height="40" rx="6" fill="#E2E8F0" />
          <ellipse cx={bx + 48} cy={by - 38} rx="5" ry="18" fill="#CBD5E1" />
          <ellipse cx={bx + bodyW - 48} cy={by - 38} rx="5" ry="18" fill="#F1F5F9" />
          {/* Emerging tape */}
          <rect x={bx + 54} y={by - 44} width={bodyW - 108} height="66" fill={`url(#paper-${uid})`} stroke="#CBD5E1" strokeWidth="0.7" />
          {(paperText || ['12.04  1,250.00 +', '       480.50 +', '       195.00 −', '       1,535.50 *']).map((line, i) => (
            <text
              key={i}
              x={bx + bodyW - 60}
              y={by - 28 + i * 11}
              textAnchor="end"
              fontFamily="JetBrains Mono, monospace"
              fontSize="7.2"
              fill={line.includes('−') ? '#B91C1C' : '#334155'}
            >
              {line}
            </text>
          ))}
          {/* Serrated tear bar */}
          <rect x={bx + 40} y={by + 12} width={bodyW - 80} height="12" rx="2" fill="#334155" />
          <rect x={bx + 50} y={by + 14} width={bodyW - 100} height="3" fill="#94A3B8" opacity="0.5" />
        </g>
      )}

      {/* Main calculator body */}
      <g filter={`url(#shadow-${uid})`}>
        <rect
          x={bx}
          y={by}
          width={bodyW}
          height={bodyH}
          rx={rx}
          fill={`url(#body-${uid})`}
          stroke={rubberBumper ? accentColor : adjustHex(bodyColor, -40)}
          strokeWidth={rubberBumper ? 4.5 : 1.2}
        />
        {/* Outer bevel highlight */}
        <rect
          x={bx + 1.5}
          y={by + 1.5}
          width={bodyW - 3}
          height={bodyH - 3}
          rx={Math.max(4, rx - 1.5)}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={metalFinish ? 0.42 : 0.18}
          strokeWidth="1"
        />
      </g>

      {/* Tilted LCD upper lip accent for desktop_tilted */}
      {chassis === 'desktop_tilted' && (
        <rect
          x={bx + 4}
          y={by + 4}
          width={bodyW - 8}
          height={screenH + 34}
          rx="10"
          fill={bezelColor}
          opacity="0.92"
        />
      )}

      {/* Subtle brushed metal texture lines */}
      {metalFinish && (
        <g opacity="0.12">
          {Array.from({ length: 18 }).map((_, i) => (
            <line
              key={i}
              x1={bx + 4}
              y1={by + 10 + i * (bodyH / 19)}
              x2={bx + bodyW - 4}
              y2={by + 10 + i * (bodyH / 19)}
              stroke="#FFFFFF"
              strokeWidth="0.6"
            />
          ))}
        </g>
      )}

      {/* Top silkscreen brand + model */}
      <text
        x={screenX}
        y={by + 20}
        fontFamily="Outfit, sans-serif"
        fontWeight="700"
        fontSize="8.5"
        letterSpacing="0.08em"
        fill={adjustHex(bodyColor, 140) === '#ffffff' || parseInt(bodyColor.replace('#', '').slice(0, 2), 16) < 120 ? '#F1F5F9' : '#1E293B'}
        opacity="0.88"
      >
        {labelTop}
      </text>
      <text
        x={screenX + screenW}
        y={by + 20}
        textAnchor="end"
        fontFamily="JetBrains Mono, monospace"
        fontSize="6.8"
        fill={parseInt(bodyColor.replace('#', '').slice(0, 2), 16) < 120 ? '#CBD5E1' : '#475569'}
        opacity="0.8"
      >
        {labelModel}
      </text>

      {/* Bezel around LCD */}
      <rect
        x={screenX - 4}
        y={screenY - 4}
        width={screenW + 8}
        height={screenH + 8}
        rx="6"
        fill={bezelColor}
      />

      {/* LCD Display Screen */}
      <rect x={screenX} y={screenY} width={screenW} height={screenH} rx="3.5" fill={screenBg} />

      {/* Screen Content based on mode */}
      {screenMode === 'graph' && (
        <g>
          {/* Grid lines */}
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={`v${f}`} x1={screenX + screenW * f} y1={screenY + 3} x2={screenX + screenW * f} y2={screenY + screenH - 3} stroke={screenFg} strokeOpacity="0.14" strokeWidth="0.6" />
          ))}
          {[0.33, 0.66].map((f) => (
            <line key={`h${f}`} x1={screenX + 3} y1={screenY + screenH * f} x2={screenX + screenW - 3} y2={screenY + screenH * f} stroke={screenFg} strokeOpacity="0.14" strokeWidth="0.6" />
          ))}
          <line x1={screenX + 4} y1={screenY + screenH / 2 + 2} x2={screenX + screenW - 4} y2={screenY + screenH / 2 + 2} stroke={screenFg} strokeOpacity="0.45" strokeWidth="0.9" />
          <line x1={screenX + screenW / 2} y1={screenY + 4} x2={screenX + screenW / 2} y2={screenY + screenH - 4} stroke={screenFg} strokeOpacity="0.45" strokeWidth="0.9" />
          <path
            d={`M ${screenX + 8} ${screenY + screenH * 0.55} Q ${screenX + screenW * 0.25} ${screenY + 12}, ${screenX + screenW * 0.5} ${screenY + screenH * 0.52} T ${screenX + screenW - 8} ${screenY + screenH * 0.45}`}
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text x={screenX + 7} y={screenY + 12} fontFamily="JetBrains Mono, monospace" fontSize="6.5" fill={screenFg} opacity="0.8">
            {screenText}
          </text>
        </g>
      )}

      {(screenMode === 'formula' || screenMode === 'financial' || screenMode === 'stats' || screenMode === 'electrical' || screenMode === 'construction') && (
        <g>
          <text x={screenX + 6} y={screenY + 10} fontFamily="JetBrains Mono, monospace" fontSize="5.6" fill={screenFg} opacity="0.58">
            {screenMode === 'financial' ? 'TVM · END · 2nd' : screenMode === 'electrical' ? 'Ω · RMS · ENG' : screenMode === 'stats' ? 'STAT · σ · n=42' : screenMode === 'construction' ? 'FEET · INCH · FRAC' : 'MATH · DEG · D'}
          </text>
          <text x={screenX + 6} y={screenY + 25} fontFamily="JetBrains Mono, monospace" fontSize="8.8" fill={screenFg} opacity="0.88">
            {screenSubtext || screenText}
          </text>
          <text x={screenX + screenW - 6} y={screenY + screenH - 8} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontWeight="600" fontSize="13.5" fill={screenFg}>
            {screenText}
          </text>
        </g>
      )}

      {(screenMode === 'dual' || screenMode === 'currency' || screenMode === 'tax') && (
        <g>
          <line x1={screenX + 4} y1={screenY + screenH * 0.42} x2={screenX + screenW - 4} y2={screenY + screenH * 0.42} stroke={screenFg} strokeOpacity="0.2" strokeWidth="0.7" />
          <text x={screenX + 6} y={screenY + 12} fontFamily="JetBrains Mono, monospace" fontSize="7" fill={screenFg} opacity="0.75">
            {screenSubtext || (screenMode === 'currency' ? 'USD→PKR 278.50' : 'TAX+ 18.0%')}
          </text>
          <text x={screenX + screenW - 6} y={screenY + screenH - 7} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontWeight="600" fontSize="14.5" fill={screenFg}>
            {screenText}
          </text>
        </g>
      )}

      {(screenMode === 'digits' || screenMode === 'mechanical') && (
        <g>
          <text x={screenX + 6} y={screenY + 10} fontFamily="JetBrains Mono, monospace" fontSize="5.4" fill={screenFg} opacity="0.55">
            {screenMode === 'mechanical' ? 'REG · CARRY · REV' : 'M · GT · K'}
          </text>
          <text x={screenX + screenW - 6} y={screenY + screenH - 8} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontWeight="600" fontSize={screenMode === 'mechanical' ? '13' : '15.5'} letterSpacing="0.03em" fill={screenFg}>
            {screenText}
          </text>
        </g>
      )}

      {/* Subtle glass reflection overlay */}
      <rect x={screenX} y={screenY} width={screenW} height={screenH} rx="3.5" fill={`url(#glass-${uid})`} />

      {/* Solar panel strip */}
      {solarCells > 0 && (
        <g>
          <rect
            x={screenX + screenW - (solarCells * 11 + 8)}
            y={screenY + screenH + 7}
            width={solarCells * 11 + 6}
            height="9.5"
            rx="1.5"
            fill="#3B2F2F"
            stroke="#1E293B"
            strokeWidth="0.7"
          />
          {Array.from({ length: solarCells }).map((_, i) => (
            <rect
              key={i}
              x={screenX + screenW - (solarCells * 11 + 5) + i * 11}
              y={screenY + screenH + 8.5}
              width="9"
              height="6.5"
              rx="0.5"
              fill="#5A433C"
              opacity="0.75"
            />
          ))}
        </g>
      )}

      {/* Printing slide switches */}
      {(chassis === 'printing' || chassis === 'adding') && (
        <g>
          {[0, 1, 2].map((s) => (
            <g key={s}>
              <rect x={screenX + 4 + s * 32} y={screenY + screenH + 9} width="22" height="5" rx="2.5" fill="#1E293B" />
              <rect x={screenX + 6 + s * 32 + (s === 1 ? 8 : 0)} y={screenY + screenH + 7.5} width="8" height="8" rx="1.5" fill={s === 2 ? accentColor : '#94A3B8'} />
            </g>
          ))}
        </g>
      )}

      {/* Keypad Matrix */}
      <g filter={`url(#keyshadow-${uid})`}>
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((_, c) => {
            const idx = r * cols + c;
            const kx = keyPadX + c * (cellW + gap);
            const ky = keyStartY + r * (cellH + gap);
            const rawLabel = labels[idx] || '';
            const isPrimaryAccent =
              rawLabel === '=' ||
              rawLabel === 'EXE' ||
              rawLabel === 'SHF' ||
              rawLabel === '2nd' ||
              rawLabel === 'CPT' ||
              (r === rows - 1 && c === cols - 1);
            const isSecondaryAccent =
              Boolean(secondaryAccent) &&
              (rawLabel === 'AC' || rawLabel === 'ON' || rawLabel === 'DEL' || rawLabel === 'TAX+' || rawLabel === 'CE/C');
            const fill = isPrimaryAccent
              ? accentColor
              : isSecondaryAccent
                ? secondaryAccent!
                : `url(#key-${uid})`;
            const textFill = isPrimaryAccent || isSecondaryAccent ? '#FFFFFF' : keyTextColor;
            const radius = roundKeys ? Math.min(cellW, cellH) / 2 : 3.2;

            return (
              <g key={`${r}-${c}`}>
                <rect x={kx} y={ky} width={cellW} height={cellH} rx={radius} fill={fill} />
                <line
                  x1={kx + radius}
                  y1={ky + 1}
                  x2={kx + cellW - radius}
                  y2={ky + 1}
                  stroke="#FFFFFF"
                  strokeOpacity="0.24"
                  strokeWidth="0.7"
                />
                {rawLabel && (
                  <text
                    x={kx + cellW / 2}
                    y={ky + cellH / 2 + 2.2}
                    textAnchor="middle"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="600"
                    fontSize={rawLabel.length > 3 ? 5.2 : rawLabel.length > 2 ? 5.8 : 7.0}
                    fill={textFill}
                  >
                    {rawLabel}
                  </text>
                )}
              </g>
            );
          })
        )}
      </g>
    </svg>
  );
};
