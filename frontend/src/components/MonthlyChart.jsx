import { useLayoutEffect, useRef, useState } from "react";
import { formatCurrency } from "../lib/finance.js";

// Glowing line chart for the Stats page. `points` are { key, label, longLabel,
// value }. Hover, tap or use the arrow keys to read a point; the selected
// point gets a marker, a highlight column and a value bubble.

const HEIGHT = 220;
const PAD = { top: 44, right: 12, bottom: 28, left: 12 };

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(320);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    setWidth(Math.max(240, Math.floor(element.clientWidth)));
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(240, Math.floor(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export default function MonthlyChart({ points, labelEvery = 1, title }) {
  const [wrapRef, width] = useWidth();
  const lastWithValue = points.reduce((found, point, index) => (point.value > 0 ? index : found), points.length - 1);
  const [active, setActive] = useState(null);
  const current = active ?? lastWithValue;

  const max = Math.max(...points.map((point) => point.value), 1) * 1.15;
  const plotWidth = width - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const step = points.length > 1 ? plotWidth / (points.length - 1) : 0;
  const x = (index) => PAD.left + index * step;
  const y = (value) => PAD.top + plotHeight - (value / max) * plotHeight;

  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(point.value)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${PAD.top + plotHeight} L${x(0)},${PAD.top + plotHeight} Z`;
  const average = points.reduce((sum, point) => sum + point.value, 0) / points.length;

  function pick(clientX) {
    const rect = wrapRef.current.getBoundingClientRect();
    const index = Math.round((clientX - rect.left - PAD.left) / (step || 1));
    setActive(Math.max(0, Math.min(points.length - 1, index)));
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActive(Math.max(0, current - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setActive(Math.min(points.length - 1, current + 1));
    }
  }

  const point = points[current];
  const bubbleWidth = 104;
  const bubbleX = Math.min(Math.max(x(current) - bubbleWidth / 2, 0), width - bubbleWidth);
  const columnWidth = Math.max(10, Math.min(24, step * 0.6));

  return (
    <div className="line-chart" ref={wrapRef}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={`${title}. Selected ${point.longLabel}: ${formatCurrency(point.value)}. Use left and right arrow keys to move.`}
        tabIndex="0"
        onKeyDown={handleKeyDown}
        onPointerMove={(event) => pick(event.clientX)}
        onPointerDown={(event) => pick(event.clientX)}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#59e1f2" stopOpacity="0.28" />
            <stop offset="1" stopColor="#59e1f2" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="chart-column" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#59e1f2" stopOpacity="0.35" />
            <stop offset="1" stopColor="#59e1f2" stopOpacity="0" />
          </linearGradient>
          <filter id="chart-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <line
          x1={PAD.left}
          x2={width - PAD.right}
          y1={y(average)}
          y2={y(average)}
          className="chart-average"
        />
        <rect
          x={x(current) - columnWidth / 2}
          y={y(point.value)}
          width={columnWidth}
          height={PAD.top + plotHeight - y(point.value)}
          fill="url(#chart-column)"
        />
        <path d={area} fill="url(#chart-fill)" />
        <path d={line} className="chart-line" filter="url(#chart-glow)" />
        <circle cx={x(current)} cy={y(point.value)} r="9" className="chart-halo" />
        <circle cx={x(current)} cy={y(point.value)} r="4.5" className="chart-dot" />

        <g transform={`translate(${bubbleX}, ${Math.max(4, y(point.value) - 40)})`}>
          <rect width={bubbleWidth} height="28" rx="6" className="chart-bubble" />
          <text x={bubbleWidth / 2} y="18.5" textAnchor="middle" className="chart-bubble-text">
            {formatCurrency(point.value)}
          </text>
        </g>

        {points.map((item, index) =>
          index % labelEvery === 0 || index === points.length - 1 ? (
            <text
              key={item.key}
              x={x(index)}
              y={HEIGHT - 6}
              textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
              className={`chart-label${index === current ? " on" : ""}`}
            >
              {item.label}
            </text>
          ) : null
        )}
      </svg>
      <p className="chart-caption muted small" aria-live="polite">
        {point.longLabel}
      </p>

      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {points.map((item) => (
            <tr key={item.key}>
              <th scope="row">{item.longLabel}</th>
              <td>{formatCurrency(item.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
