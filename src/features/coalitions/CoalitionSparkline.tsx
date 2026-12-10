import type { CoalitionMonthPoint } from '../../core/coalition/index.ts';

interface Props {
  months: CoalitionMonthPoint[];
  majority: number;
  /** Number of most recent months to draw */
  window?: number;
  width?: number;
  height?: number;
}

/** Smallest vertical span (in seats) so a nearly flat line does not look volatile. */
const MIN_SPAN = 12;

/**
 * Label-less seat trend: monthly averages as a line, a faint dashed majority line when it
 * falls within the range, and a dot on the latest month (green with a majority, red without).
 */
export function CoalitionSparkline({ months, majority, window = 24, width = 112, height = 30 }: Props) {
  const data = months.slice(-window);
  if (data.length < 2) return <span className="coalition-sparkline coalition-sparkline--empty">–</span>;

  const values = data.map((m) => m.seats);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (hi - lo < MIN_SPAN) {
    const mid = (hi + lo) / 2;
    lo = mid - MIN_SPAN / 2;
    hi = mid + MIN_SPAN / 2;
  }

  const pad = 3;
  const x = (i: number) => pad + (i / (data.length - 1)) * (width - 2 * pad);
  const y = (v: number) => pad + (1 - (v - lo) / (hi - lo)) * (height - 2 * pad);

  const path = data.map((m, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(m.seats).toFixed(1)}`).join(' ');
  const last = data[data.length - 1]!;
  const lastX = x(data.length - 1);
  const lastY = y(last.seats);
  const showMajority = majority >= lo && majority <= hi;

  return (
    <svg
      className="coalition-sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      {showMajority && (
        <line
          x1={pad}
          x2={width - pad}
          y1={y(majority)}
          y2={y(majority)}
          className="coalition-sparkline-majority"
        />
      )}
      <path d={path} className="coalition-sparkline-line" />
      <circle
        cx={lastX}
        cy={lastY}
        r={2.6}
        className={last.seats >= majority ? 'coalition-sparkline-dot--yes' : 'coalition-sparkline-dot--no'}
      />
    </svg>
  );
}
