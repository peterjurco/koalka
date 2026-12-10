import { useEffect, type ReactNode } from 'react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CoalitionTrend } from '../../core/coalition/index.ts';
import { formatMonthLabel } from '../../utils/index.ts';
import { useIsMobile } from '../../utils/useMediaQuery.ts';
import { XIcon } from '../../icons/XIcon.tsx';

interface Props {
  /** Coalition name, e.g. the party chips */
  title: ReactNode;
  trend: CoalitionTrend;
  majority: number;
  constitutional: number;
  onClose: () => void;
}

interface Point {
  t: number;
  /** Monthly average (line) */
  avg?: number;
  /** One poll (dot) */
  seats?: number;
  label: string;
  pollCount?: number;
}

/** Middle of the month, so a month's average sits among that month's polls. */
function monthTime(monthKey: string): number {
  const [y, m] = monthKey.split('-').map(Number);
  return Date.UTC(y!, m! - 1, 15);
}

function shortMonth(t: number): string {
  return new Date(t).toLocaleDateString('sk-SK', { month: 'short', year: '2-digit', timeZone: 'UTC' });
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric' });
}

function TrendTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload: Point }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0]!.payload;
  const isAvg = p.avg != null;
  const value = isAvg ? p.avg! : p.seats!;
  return (
    <div className="coalition-tooltip">
      <div className="coalition-tooltip-title">{p.label}</div>
      <div className="coalition-tooltip-row">
        <span className="coalition-tooltip-name">
          {isAvg ? `Priemer (${p.pollCount} ${p.pollCount === 1 ? 'prieskum' : p.pollCount! < 5 ? 'prieskumy' : 'prieskumov'})` : 'Mandáty'}
        </span>
        <span className="coalition-tooltip-val">{isAvg ? value.toFixed(1) : value}</span>
      </div>
    </div>
  );
}

export function CoalitionTrendModal({ title, trend, majority, constitutional, onClose }: Props) {
  const isMobile = useIsMobile();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const line: Point[] = trend.months.map((m) => ({
    t: monthTime(m.monthKey),
    avg: m.seats,
    label: formatMonthLabel(m.monthKey),
    pollCount: m.pollCount,
  }));
  const dots: Point[] = trend.polls.map((p) => ({
    t: Date.parse(p.date),
    seats: p.seats,
    label: `${p.agency}, ${formatDay(p.date)}`,
  }));

  const all = [...trend.polls.map((p) => p.seats), majority, constitutional];
  const yMin = Math.max(0, Math.floor((Math.min(...all) - 5) / 10) * 10);
  const yMax = Math.min(150, Math.ceil((Math.max(...all) + 5) / 10) * 10);
  const tick = { fill: 'var(--chart-axis-tick-fill)', fontSize: 12 };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content coalition-trend-modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="coalition-trend-modal-header">
          <div>
            <h3 className="modal-title">Vývoj mandátov</h3>
            <div className="coalition-trend-modal-name">{title}</div>
          </div>
          <button type="button" className="trendy-sum-remove" onClick={onClose} aria-label="Zavrieť">
            <XIcon />
          </button>
        </div>
        <ResponsiveContainer width="100%" height={isMobile ? 260 : 340}>
          <ComposedChart margin={{ top: 10, right: isMobile ? 8 : 16, left: isMobile ? -18 : -8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="t"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={shortMonth}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: 'var(--chart-axis)' }}
              tickMargin={8}
              minTickGap={28}
              allowDuplicatedCategory={false}
            />
            <YAxis
              dataKey="seats"
              type="number"
              domain={[yMin, yMax]}
              tick={tick}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <ReferenceLine
              y={majority}
              stroke="var(--majority-line)"
              strokeDasharray="4 4"
              label={{ value: `Väčšina ${majority}`, position: 'insideTopLeft', fill: 'var(--majority-line)', fontSize: 11, fontWeight: 600 }}
            />
            <ReferenceLine
              y={constitutional}
              stroke="var(--text-subtle)"
              strokeDasharray="2 4"
              label={{ value: `Ústavná ${constitutional}`, position: 'insideTopLeft', fill: 'var(--text-subtle)', fontSize: 11, fontWeight: 600 }}
            />
            <Scatter data={dots} dataKey="seats" fill="var(--text-subtle)" fillOpacity={0.45} shape="circle" isAnimationActive={false} />
            <Line
              data={line}
              dataKey="avg"
              type="monotone"
              stroke="var(--text)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            <Tooltip content={<TrendTooltip />} cursor={{ stroke: 'var(--chart-axis)' }} />
          </ComposedChart>
        </ResponsiveContainer>
        <p className="coalition-trend-modal-hint">
          Čiara: mesačný priemer mandátov zo všetkých prieskumov. Body: jednotlivé prieskumy.
        </p>
      </div>
    </div>
  );
}
