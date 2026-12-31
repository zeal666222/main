'use client';

import { useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  CircleDollarSign,
  Eye,
  MessageSquare,
  Sparkles,
  Target,
  TrendingUp,
  Users
} from 'lucide-react';

const RANGES = [
  { value: 7, label: '7 days' },
  { value: 14, label: '14 days' },
  { value: 30, label: '30 days' },
  { value: 'all', label: 'All time' }
];

const PALETTE = ['#5c0a1b', '#d97706', '#f59e0b', '#9b111e', '#b45309', '#c9a227', '#7c2d12'];

function Delta({ value, suffix = '%' }) {
  const positive = value >= 0;
  return (
    <span className={`an-delta ${positive ? 'is-up' : 'is-down'}`}>
      {positive ? <ArrowUpRight size={13} aria-hidden="true" /> : <ArrowDownRight size={13} aria-hidden="true" />}
      {Math.abs(value)}{suffix} vs prev
    </span>
  );
}

function KpiCard({ icon: Icon, label, value, sub, delta, accent = 'gold' }) {
  return (
    <div className={`an-kpi an-kpi--${accent}`}>
      <div className="an-kpi-top">
        <span className="an-kpi-label">{label}</span>
        <span className="an-kpi-icon"><Icon size={16} aria-hidden="true" /></span>
      </div>
      <strong className="an-kpi-value">{value}</strong>
      <div className="an-kpi-foot">{delta !== undefined ? <Delta value={delta} /> : null}{sub ? <span>{sub}</span> : null}</div>
    </div>
  );
}

function TrendChart({ data }) {
  const [active, setActive] = useState(null);
  const width = 760;
  const height = 270;
  const pad = { top: 22, right: 18, bottom: 34, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(2, ...data.flatMap((point) => [point.sessions, point.leads, point.concierge]));
  const step = plotW / Math.max(1, data.length);
  const barW = Math.min(26, step * 0.52);
  const xAt = (index) => pad.left + step * index + step / 2;
  const yAt = (value) => pad.top + plotH - (value / max) * plotH;

  const linePath = (key) =>
    data.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xAt(index).toFixed(1)} ${yAt(point[key]).toFixed(1)}`).join(' ');
  const areaPath = `${linePath('leads')} L ${xAt(data.length - 1).toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${xAt(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(max * ratio));
  const labelEvery = Math.max(1, Math.ceil(data.length / 8));
  const activePoint = active !== null ? data[active] : null;

  return (
    <div className="an-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="an-chart-svg" role="img" aria-label="Daily sessions, leads and Ananya events">
        <defs>
          <linearGradient id="an-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="an-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5c0a1b" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#9b111e" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => {
          const y = yAt(tick);
          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} className="an-grid-line" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="an-axis-text">{tick}</text>
            </g>
          );
        })}

        {data.map((point, index) => {
          const barH = (point.sessions / max) * plotH;
          return (
            <rect
              key={`bar-${point.date}`}
              x={xAt(index) - barW / 2}
              y={pad.top + plotH - barH}
              width={barW}
              height={Math.max(barH, point.sessions > 0 ? 2 : 0)}
              rx="4"
              fill="url(#an-bar)"
              opacity={active === null || active === index ? 1 : 0.45}
            >
              <title>{`${point.label}: ${point.sessions} sessions, ${point.leads} leads, ${point.concierge} Ananya events`}</title>
            </rect>
          );
        })}

        <path d={areaPath} fill="url(#an-area)" />
        <path d={linePath('leads')} className="an-line an-line--leads" />
        <path d={linePath('concierge')} className="an-line an-line--concierge" />

        {data.map((point, index) => (
          <circle key={`dot-${point.date}`} cx={xAt(index)} cy={yAt(point.leads)} r={active === index ? 5 : 3} className="an-dot" />
        ))}

        {active !== null && (
          <line x1={xAt(active)} x2={xAt(active)} y1={pad.top} y2={pad.top + plotH} className="an-guide" />
        )}

        {data.map((point, index) =>
          index % labelEvery === 0 || index === data.length - 1 ? (
            <text key={`label-${point.date}`} x={xAt(index)} y={height - 10} textAnchor="middle" className="an-axis-text">
              {point.label}
            </text>
          ) : null
        )}

        {data.map((point, index) => (
          <rect
            key={`hit-${point.date}`}
            x={pad.left + step * index}
            y={pad.top}
            width={step}
            height={plotH}
            fill="transparent"
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
      </svg>

      {activePoint && (
        <div className="an-tooltip" style={{ left: `${Math.min(82, Math.max(6, (active / Math.max(1, data.length - 1)) * 88))}%` }}>
          <strong>{activePoint.label}</strong>
          <span><i className="an-swatch an-swatch--sessions" /> {activePoint.sessions} sessions</span>
          <span><i className="an-swatch an-swatch--leads" /> {activePoint.leads} leads</span>
          <span><i className="an-swatch an-swatch--concierge" /> {activePoint.concierge} Ananya events</span>
        </div>
      )}

      <div className="an-legend">
        <span><i className="an-swatch an-swatch--sessions" /> Sessions</span>
        <span><i className="an-swatch an-swatch--leads" /> Leads</span>
        <span><i className="an-swatch an-swatch--concierge" /> Ananya events</span>
      </div>
    </div>
  );
}

function DonutChart({ rows, totalLabel = 'Total' }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="an-donut-layout">
      <svg viewBox="0 0 140 140" className="an-donut" role="img" aria-label={`${totalLabel} breakdown`}>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--line-soft)" strokeWidth="18" />
        {rows.map((row, index) => {
          const length = total ? (row.value / total) * circumference : 0;
          const dash = `${Math.max(length - 2, 0)} ${circumference}`;
          const segment = (
            <circle
              key={row.key}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={PALETTE[index % PALETTE.length]}
              strokeWidth="18"
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              transform="rotate(-90 70 70)"
            >
              <title>{`${row.label}: ${row.value} (${total ? Math.round((row.value / total) * 100) : 0}%)`}</title>
            </circle>
          );
          offset += length;
          return segment;
        })}
        <text x="70" y="67" textAnchor="middle" className="an-donut-total">{total}</text>
        <text x="70" y="84" textAnchor="middle" className="an-donut-caption">{totalLabel}</text>
      </svg>
      <ul className="an-legend-list">
        {rows.length === 0 && <li className="muted tiny">No data yet.</li>}
        {rows.map((row, index) => (
          <li key={row.key}>
            <i className="an-dot-swatch" style={{ background: PALETTE[index % PALETTE.length] }} />
            <span>{row.label}</span>
            <strong>{row.value}</strong>
            <small>{total ? Math.round((row.value / total) * 100) : 0}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HorizontalBars({ rows, empty = 'No data yet.' }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="an-bars">
      {rows.length === 0 && <p className="small muted">{empty}</p>}
      {rows.map((row, index) => (
        <div key={row.key} className="an-bar-row">
          <div className="an-bar-head">
            <span>{row.label}</span>
            <strong>{row.value}</strong>
          </div>
          <div className="an-bar-track">
            <div
              className="an-bar-fill"
              style={{ width: `${(row.value / max) * 100}%`, background: PALETTE[index % PALETTE.length] }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Pipeline({ stages }) {
  const total = stages.reduce((sum, stage) => sum + stage.value, 0);
  const max = Math.max(1, ...stages.map((stage) => stage.value));
  return (
    <div className="an-pipeline">
      {stages.map((stage) => (
        <div key={stage.key} className="an-pipeline-row">
          <span className="an-pipeline-label">{stage.label}</span>
          <div className="an-pipeline-track">
            <div className="an-pipeline-fill" style={{ width: `${(stage.value / max) * 100}%` }} />
          </div>
          <strong>{stage.value}</strong>
          <small>{total ? Math.round((stage.value / total) * 100) : 0}%</small>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsDashboard({ analytics, range, onRangeChange }) {
  const { kpis, trend, concierge } = analytics;
  const revenue = `₹${kpis.bookedRevenue.toLocaleString('en-IN')}`;

  return (
    <>
      <div className="an-header">
        <div>
          <span className="badge badge-gold"><Sparkles size={13} aria-hidden="true" /> Executive Intelligence</span>
          <h2 className="an-title">Performance <em>Overview</em></h2>
          <p className="small muted">Sessions, lead flow and Ananya engagement — computed live from Supabase activity and CRM records.</p>
        </div>
        <div className="an-range" role="group" aria-label="Analytics date range">
          {RANGES.map((item) => (
            <button
              key={String(item.value)}
              type="button"
              className={String(range) === String(item.value) ? 'active' : ''}
              onClick={() => onRangeChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="an-kpi-grid">
        <KpiCard icon={Target} label="Leads Captured" value={kpis.leads} delta={kpis.leadDelta} sub="all sources" accent="maroon" />
        <KpiCard icon={Users} label="Sessions" value={kpis.sessions} delta={kpis.sessionDelta} sub={`${kpis.visitors} unique visitors`} accent="gold" />
        <KpiCard icon={TrendingUp} label="Session → Lead" value={`${kpis.conversionRate}%`} sub={`${kpis.qualified} qualified`} accent="crimson" />
        <KpiCard icon={CircleDollarSign} label="Booked Value" value={revenue} sub="paid + closed (INR)" accent="maroon" />
      </div>

      <div className="an-stat-strip">
        <span><Eye size={15} aria-hidden="true" /> <strong>{kpis.pageViews}</strong> page views</span>
        <span><Activity size={15} aria-hidden="true" /> <strong>{kpis.avgPagesPerSession}</strong> pages / session</span>
        <span><CalendarDays size={15} aria-hidden="true" /> <strong>{kpis.avgSessionMinutes}m</strong> avg session</span>
        <span><MessageSquare size={15} aria-hidden="true" /> <strong>{kpis.totalEvents}</strong> tracked events</span>
      </div>

      <div className="an-grid an-grid--main">
        <article className="panel an-panel">
          <div className="an-panel-head">
            <div>
              <h3>Traffic &amp; Lead Velocity</h3>
              <p className="tiny muted">Daily sessions vs. leads and Ananya interactions</p>
            </div>
            <span className="badge badge-muted">{analytics.chartDays}-day window</span>
          </div>
          <TrendChart data={trend} />
        </article>

        <article className="panel an-panel">
          <div className="an-panel-head">
            <div>
              <h3>Lead Sources</h3>
              <p className="tiny muted">Where enquiries originate</p>
            </div>
          </div>
          <DonutChart rows={analytics.sources} totalLabel="Leads" />
        </article>
      </div>

      <div className="an-grid an-grid--three">
        <article className="panel an-panel">
          <div className="an-panel-head"><div><h3>Lead Pipeline</h3><p className="tiny muted">Status distribution</p></div></div>
          <Pipeline stages={analytics.pipeline} />
        </article>

        <article className="panel an-panel">
          <div className="an-panel-head"><div><h3>Top Services</h3><p className="tiny muted">Most requested readings</p></div></div>
          <HorizontalBars rows={analytics.topServices} empty="No service enquiries in this window." />
        </article>

        <article className="panel an-panel">
          <div className="an-panel-head"><div><h3>Top Pages</h3><p className="tiny muted">Visitor entry points</p></div></div>
          <HorizontalBars rows={analytics.topPages} empty="Page telemetry will appear as visitors browse." />
        </article>
      </div>

      <div className="an-grid an-grid--two">
        <article className="panel an-panel an-panel--ananya">
          <div className="an-panel-head">
            <div>
              <h3><Bot size={17} aria-hidden="true" /> Ananya Concierge Intelligence</h3>
              <p className="tiny muted">Real-time assistant funnel and chat-to-CRM conversion</p>
            </div>
            <span className="badge badge-gold">{concierge.conversion}% capture</span>
          </div>
          <div className="an-ananya-metrics">
            <div><span>Conversations</span><strong>{concierge.conversations}</strong></div>
            <div><span>Messages</span><strong>{concierge.messages}</strong></div>
            <div><span>Avg. turns</span><strong>{concierge.avgTurns}</strong></div>
            <div><span>Leads → CRM</span><strong>{concierge.handoffs}</strong></div>
          </div>
          <div className="an-funnel">
            {concierge.funnel.map((stage, index) => {
              const max = Math.max(1, concierge.funnel[0].value);
              return (
                <div key={stage.label} className="an-funnel-stage">
                  <div className="an-funnel-bar" style={{ width: `${Math.max(8, (stage.value / max) * 100)}%` }}>
                    <span>{stage.label}</span>
                    <strong>{stage.value}</strong>
                  </div>
                  {index > 0 && <small className="tiny muted">{concierge.funnel[index - 1].value ? Math.round((stage.value / Math.max(1, concierge.funnel[index - 1].value)) * 100) : 0}% of previous</small>}
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel an-panel">
          <div className="an-panel-head"><div><h3>Activity Breakdown</h3><p className="tiny muted">Logged intent signals</p></div></div>
          <HorizontalBars rows={analytics.actions} empty="No activity logged yet." />
        </article>
      </div>
    </>
  );
}
