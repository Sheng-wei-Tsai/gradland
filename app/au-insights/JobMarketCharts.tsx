'use client';
import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  IVI_QUARTERLY, IVI_BY_STATE,
  SALARIES_BY_ROLE,
  GRAD_EMPLOYMENT, GRAD_BY_FIELD,
} from './data/job-market';
import {
  OSL_2026_META, OSL_2026_ICT, OSL_RATING_LABEL, OSL_SHARE_IN_SHORTAGE,
  OSL_2025_TO_2026_CHANGES, OSL_ICT_PROFESSIONALS_PERSISTENT_2021_2026,
  isInShortage, type OslRating,
} from '@/lib/osl-2026';
import DigitalPulseCard from './DigitalPulseCard';

/* ─── responsive width hook ─────────────────────────────────────────── */
function useWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [w, setW] = useState(640);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(e => setW(e[0].contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

/* ─── shared label ──────────────────────────────────────────────────── */
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)',
      textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.8rem', marginTop: 0 }}>
      {children}
    </p>
  );
}

function Citation({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: '0.71rem', color: 'var(--text-muted)', marginTop: '0.6rem',
      lineHeight: 1.55, borderTop: '1px solid var(--parchment)', paddingTop: '0.5rem' }}>
      {children}
    </p>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   1. ABS IVI — vacancy index line chart
   ══════════════════════════════════════════════════════════════════════ */
function IVILineChart() {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const H = 220, MT = 20, MB = 30, ML = 40, MR = 12;
  const iW = w - ML - MR, iH = H - MT - MB;

  const [tooltip, setTooltip] = useState<{ x: number; y: number; d: typeof IVI_QUARTERLY[0] } | null>(null);

  useEffect(() => {
    const svg = d3.select(ref.current).select<SVGSVGElement>('svg');
    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${ML},${MT})`);
    const pts = IVI_QUARTERLY;

    const xScale = d3.scalePoint<string>()
      .domain(pts.map(d => d.quarter))
      .range([0, iW]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(pts, d => Math.max(d.ict, d.all))! * 1.1])
      .range([iH, 0]);

    // grid
    g.append('g').attr('class', 'grid')
      .call(d3.axisLeft(yScale).ticks(5).tickSize(-iW).tickFormat(() => ''))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('line').attr('stroke', 'var(--parchment)').attr('stroke-dasharray', '2,3'); });

    // axes
    const every = Math.ceil(pts.length / (w < 480 ? 4 : 6));
    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).tickValues(pts.filter((_, i) => i % every === 0).map(d => d.quarter)))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); gx.selectAll('line').remove(); });

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => String(d)))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); gx.selectAll('line').remove(); });

    // COVID annotation
    const covidQ = 'Q2 2020';
    const cx = xScale(covidQ);
    if (cx !== undefined) {
      g.append('line').attr('x1', cx).attr('x2', cx).attr('y1', 0).attr('y2', iH)
        .attr('stroke', 'var(--gold)').attr('stroke-dasharray', '3,3').attr('stroke-width', 1);
      g.append('text').attr('x', cx + 3).attr('y', 14)
        .style('font-size', '0.6rem').attr('fill', 'var(--gold)').text('COVID');
    }
    // peak annotation
    const peakQ = 'Q2 2022';
    const px = xScale(peakQ);
    if (px !== undefined) {
      g.append('text').attr('x', px - 24).attr('y', yScale(191) - 5)
        .style('font-size', '0.6rem').attr('fill', 'var(--vermilion)').text('Peak');
    }

    // line + area generators
    const lineICT = d3.line<typeof pts[0]>().x(d => xScale(d.quarter)!).y(d => yScale(d.ict)).curve(d3.curveCatmullRom);
    const lineAll = d3.line<typeof pts[0]>().x(d => xScale(d.quarter)!).y(d => yScale(d.all)).curve(d3.curveCatmullRom);
    const areaICT = d3.area<typeof pts[0]>().x(d => xScale(d.quarter)!).y0(iH).y1(d => yScale(d.ict)).curve(d3.curveCatmullRom);

    const defs = svg.append('defs');
    const grad = defs.append('linearGradient').attr('id', 'ivi-grad').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
    grad.append('stop').attr('offset', '0%').attr('stop-color', 'var(--vermilion)').attr('stop-opacity', 0.18);
    grad.append('stop').attr('offset', '100%').attr('stop-color', 'var(--vermilion)').attr('stop-opacity', 0);

    g.append('path').datum(pts).attr('d', areaICT).attr('fill', 'url(#ivi-grad)');
    g.append('path').datum(pts).attr('d', lineAll).attr('fill', 'none').attr('stroke', 'var(--parchment)').attr('stroke-width', 1.5);
    g.append('path').datum(pts).attr('d', lineICT).attr('fill', 'none').attr('stroke', 'var(--vermilion)').attr('stroke-width', 2);

    // hover overlay
    const bisect = d3.bisector((d: typeof pts[0]) => d.quarter).left;
    const overlay = g.append('rect').attr('width', iW).attr('height', iH).attr('fill', 'none').attr('pointer-events', 'all');

    overlay.on('mousemove', (event: MouseEvent) => {
      const [mx] = d3.pointer(event);
      const domain = pts.map(d => d.quarter);
      const step = iW / (domain.length - 1);
      const idx = Math.min(Math.round(mx / step), domain.length - 1);
      const d = pts[Math.max(0, idx)];
      setTooltip({ x: xScale(d.quarter)! + ML, y: MT + 10, d });
    }).on('mouseleave', () => setTooltip(null));

  }, [w]);

  return (
    <div style={{ position: 'relative' }}>
      <div ref={ref} style={{ width: '100%' }}>
        <svg width={w} height={H} />
      </div>
      {tooltip && (
        <div style={{
          position: 'absolute', left: Math.min(tooltip.x, w - 160), top: tooltip.y,
          background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '8px',
          padding: '0.5rem 0.75rem', fontSize: '0.75rem', pointerEvents: 'none',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 10,
        }}>
          <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{tooltip.d.quarter}</div>
          <div style={{ color: 'var(--vermilion)' }}>ICT: <strong>{tooltip.d.ict}</strong></div>
          <div style={{ color: 'var(--text-muted)' }}>All: <strong>{tooltip.d.all}</strong></div>
          {tooltip.d.est && <div style={{ color: 'var(--gold)', fontSize: '0.67rem', marginTop: '0.2rem' }}>* estimated</div>}
        </div>
      )}
      {/* legend */}
      <div style={{ display: 'flex', gap: '1.2rem', marginTop: '0.4rem', paddingLeft: `${40}px` }}>
        {([['ICT Professionals', 'var(--vermilion)'], ['All Occupations', 'var(--parchment)']] as [string, string][]).map(([label, color]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <div style={{ width: 20, height: 2, background: color }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   2. IVI by State bar chart
   ══════════════════════════════════════════════════════════════════════ */
function IVIStateChart() {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const H = 180, MT = 10, MB = 30, ML = 40, MR = 70;
  const iW = w - ML - MR, iH = H - MT - MB;

  useEffect(() => {
    const svg = d3.select(ref.current).select<SVGSVGElement>('svg');
    svg.selectAll('*').remove();
    const g = svg.append('g').attr('transform', `translate(${ML},${MT})`);
    const data = IVI_BY_STATE;

    const xScale = d3.scaleBand().domain(data.map(d => d.state)).range([0, iW]).padding(0.25);
    const yScale = d3.scaleLinear().domain([0, 160]).range([iH, 0]);

    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).tickSize(0))
      .call(gx => { gx.select('.domain').attr('stroke', 'var(--parchment)'); gx.selectAll('text').style('font-size', '0.7rem').attr('fill', 'var(--text-muted)'); });

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(4))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); gx.selectAll('line').remove(); });

    // 100 baseline
    g.append('line').attr('x1', 0).attr('x2', iW).attr('y1', yScale(100)).attr('y2', yScale(100))
      .attr('stroke', 'var(--gold)').attr('stroke-dasharray', '3,3').attr('stroke-width', 1);
    g.append('text').attr('x', iW + 3).attr('y', yScale(100) + 4).style('font-size', '0.6rem').attr('fill', 'var(--gold)').text('Base');

    g.selectAll('.bar').data(data).join('rect')
      .attr('x', d => xScale(d.state)!)
      .attr('y', d => yScale(d.index))
      .attr('width', xScale.bandwidth())
      .attr('height', d => iH - yScale(d.index))
      .attr('rx', 3)
      .attr('fill', d => d.index >= 120 ? 'var(--vermilion)' : d.index >= 100 ? 'var(--gold)' : 'var(--text-muted)');

    // change labels
    g.selectAll('.lbl').data(data).join('text')
      .attr('x', d => xScale(d.state)! + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.index) - 3)
      .attr('text-anchor', 'middle')
      .style('font-size', '0.6rem')
      .attr('fill', d => d.change < 0 ? 'var(--text-muted)' : 'var(--jade)')
      .text(d => `${d.change > 0 ? '+' : ''}${d.change}%`);

  }, [w]);

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <svg width={w} height={H} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   3. Salary by Role — horizontal grouped bar
   ══════════════════════════════════════════════════════════════════════ */
function SalaryChart() {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const barH = 22, gap = 6;
  const roles = SALARIES_BY_ROLE;
  const H = roles.length * (barH * 3 + gap + 10) + 40;
  const ML = w < 480 ? 100 : 160, MR = 50, MT = 20, MB = 10;
  const iW = w - ML - MR;

  useEffect(() => {
    const svg = d3.select(ref.current).select<SVGSVGElement>('svg');
    svg.selectAll('*').remove();
    const g = svg.append('g').attr('transform', `translate(${ML},${MT})`);

    const maxSal = d3.max(roles, d => d.senior)!;
    const xScale = d3.scaleLinear().domain([0, maxSal]).range([0, iW]);
    const colors = { junior: 'rgba(30,122,82,0.35)', mid: 'rgba(30,122,82,0.65)', senior: 'var(--jade)' };
    const keys = ['junior', 'mid', 'senior'] as const;
    const labels = { junior: 'Junior', mid: 'Mid', senior: 'Senior' };

    roles.forEach((role, ri) => {
      const rowY = ri * (barH * 3 + gap + 10);
      // role label
      g.append('text').attr('x', -8).attr('y', rowY + barH * 1.5)
        .attr('text-anchor', 'end').attr('dominant-baseline', 'middle')
        .style('font-size', w < 480 ? '0.62rem' : '0.72rem').attr('fill', 'var(--text-secondary)').text(role.role);

      keys.forEach((k, ki) => {
        const val = role[k];
        g.append('rect')
          .attr('x', 0).attr('y', rowY + ki * (barH))
          .attr('width', xScale(val)).attr('height', barH - 2).attr('rx', 3)
          .attr('fill', colors[k]).attr('opacity', 0.85);
        g.append('text').attr('x', xScale(val) + 4).attr('y', rowY + ki * barH + barH / 2)
          .attr('dominant-baseline', 'middle').style('font-size', '0.62rem').attr('fill', 'var(--text-secondary)')
          .text(`$${val}k`);
      });
    });

    // x-axis
    g.append('g').attr('transform', `translate(0,${H - MT - MB})`)
      .call(d3.axisBottom(xScale).ticks(4).tickFormat(d => `$${d}k`))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); gx.selectAll('line').remove(); });

    // legend
    const lg = svg.append('g').attr('transform', `translate(${ML},6)`);
    keys.forEach((k, i) => {
      lg.append('rect').attr('x', i * 70).attr('y', 0).attr('width', 12).attr('height', 8).attr('rx', 2).attr('fill', colors[k]);
      lg.append('text').attr('x', i * 70 + 16).attr('y', 7).style('font-size', '0.65rem').attr('fill', 'var(--text-muted)').text(labels[k]);
    });

  }, [w]);

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <svg width={w} height={H} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   4. QILT Grad Employment — line chart
   ══════════════════════════════════════════════════════════════════════ */
function GradEmploymentChart() {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const H = 200, MT = 20, MB = 30, ML = 38, MR = 12;
  const iW = w - ML - MR, iH = H - MT - MB;

  const [tooltip, setTooltip] = useState<{ x: number; y: number; d: typeof GRAD_EMPLOYMENT[0] } | null>(null);

  useEffect(() => {
    const svg = d3.select(ref.current).select<SVGSVGElement>('svg');
    svg.selectAll('*').remove();
    const g = svg.append('g').attr('transform', `translate(${ML},${MT})`);
    const pts = GRAD_EMPLOYMENT;

    const xScale = d3.scalePoint<number>().domain(pts.map(d => d.year)).range([0, iW]);
    const yScale = d3.scaleLinear().domain([55, 95]).range([iH, 0]);

    g.append('g').call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`).tickSize(-iW))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('line').attr('stroke', 'var(--parchment)').attr('stroke-dasharray', '2,3'); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); });

    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).tickFormat(d => String(d)))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); gx.selectAll('line').remove(); });

    // COVID annotation
    const covidX = xScale(2020);
    if (covidX !== undefined) {
      g.append('line').attr('x1', covidX).attr('x2', covidX).attr('y1', 0).attr('y2', iH)
        .attr('stroke', 'var(--gold)').attr('stroke-dasharray', '3,3').attr('stroke-width', 1);
    }

    const lineIT = d3.line<typeof pts[0]>().x(d => xScale(d.year)!).y(d => yScale(d.it_rate)).curve(d3.curveCatmullRom);
    const lineAll = d3.line<typeof pts[0]>().x(d => xScale(d.year)!).y(d => yScale(d.all_rate)).curve(d3.curveCatmullRom);
    const areaIT = d3.area<typeof pts[0]>().x(d => xScale(d.year)!).y0(iH).y1(d => yScale(d.it_rate)).curve(d3.curveCatmullRom);

    const defs = svg.append('defs');
    const grad = defs.append('linearGradient').attr('id', 'grad-grad').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
    grad.append('stop').attr('offset', '0%').attr('stop-color', 'var(--jade)').attr('stop-opacity', 0.15);
    grad.append('stop').attr('offset', '100%').attr('stop-color', 'var(--jade)').attr('stop-opacity', 0);

    g.append('path').datum(pts).attr('d', areaIT).attr('fill', 'url(#grad-grad)');
    g.append('path').datum(pts).attr('d', lineAll).attr('fill', 'none').attr('stroke', 'var(--parchment)').attr('stroke-width', 1.5).attr('stroke-dasharray', '4,2');
    g.append('path').datum(pts).attr('d', lineIT).attr('fill', 'none').attr('stroke', 'var(--jade)').attr('stroke-width', 2);

    // dots
    g.selectAll('.dot').data(pts).join('circle')
      .attr('cx', d => xScale(d.year)!).attr('cy', d => yScale(d.it_rate))
      .attr('r', 4).attr('fill', 'var(--jade)').attr('stroke', 'white').attr('stroke-width', 1.5);

    const overlay = g.append('rect').attr('width', iW).attr('height', iH).attr('fill', 'none').attr('pointer-events', 'all');
    overlay.on('mousemove', (event: MouseEvent) => {
      const [mx] = d3.pointer(event);
      const step = iW / (pts.length - 1);
      const idx = Math.min(Math.round(mx / step), pts.length - 1);
      const d = pts[Math.max(0, idx)];
      setTooltip({ x: xScale(d.year)! + ML, y: MT + 10, d });
    }).on('mouseleave', () => setTooltip(null));

  }, [w]);

  return (
    <div style={{ position: 'relative' }}>
      <div ref={ref} style={{ width: '100%' }}>
        <svg width={w} height={H} />
      </div>
      {tooltip && (
        <div style={{
          position: 'absolute', left: Math.min(tooltip.x, w - 180), top: tooltip.y,
          background: 'var(--warm-white)', border: '1px solid var(--parchment)', borderRadius: '8px',
          padding: '0.5rem 0.75rem', fontSize: '0.75rem', pointerEvents: 'none',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 10,
        }}>
          <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{tooltip.d.year}</div>
          <div style={{ color: 'var(--jade)' }}>IT Employment: <strong>{tooltip.d.it_rate}%</strong></div>
          <div style={{ color: 'var(--text-muted)' }}>All fields: <strong>{tooltip.d.all_rate}%</strong></div>
          <div style={{ color: 'var(--text-secondary)', marginTop: '0.2rem' }}>IT Median salary: <strong>${(tooltip.d.it_salary / 1000).toFixed(0)}k</strong></div>
        </div>
      )}
      <div style={{ display: 'flex', gap: '1.2rem', marginTop: '0.4rem', paddingLeft: `${38}px` }}>
        {([['IT / CS Graduates', 'var(--jade)', false], ['All Disciplines', 'var(--parchment)', true]] as [string, string, boolean][]).map(([label, color, dashed]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <svg width="20" height="8"><line x1="0" y1="4" x2="20" y2="4" stroke={color} strokeWidth="2" strokeDasharray={dashed ? '4,2' : undefined} /></svg>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   5. QILT by Field comparison — grouped bar
   ══════════════════════════════════════════════════════════════════════ */
function GradFieldChart() {
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  const H = 200, MT = 10, MB = 60, ML = 10, MR = 10;
  const iW = w - ML - MR, iH = H - MT - MB;

  useEffect(() => {
    const svg = d3.select(ref.current).select<SVGSVGElement>('svg');
    svg.selectAll('*').remove();
    const g = svg.append('g').attr('transform', `translate(${ML},${MT})`);
    const data = GRAD_BY_FIELD;

    const xScale = d3.scaleBand().domain(data.map(d => d.field)).range([0, iW]).padding(0.2);
    const yScale = d3.scaleLinear().domain([0, 100]).range([iH, 0]);

    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).tickSize(0))
      .call(gx => {
        gx.select('.domain').attr('stroke', 'var(--parchment)');
        gx.selectAll('text').style('font-size', '0.62rem').attr('fill', 'var(--text-muted)')
          .attr('transform', 'rotate(-35)').attr('text-anchor', 'end');
      });

    g.append('g').call(d3.axisLeft(yScale).ticks(5).tickFormat(d => `${d}%`))
      .call(gx => { gx.select('.domain').remove(); gx.selectAll('text').style('font-size', '0.65rem').attr('fill', 'var(--text-muted)'); gx.selectAll('line').remove(); });

    g.selectAll('.bar').data(data).join('rect')
      .attr('x', d => xScale(d.field)!)
      .attr('y', d => yScale(d.rate))
      .attr('width', xScale.bandwidth())
      .attr('height', d => iH - yScale(d.rate))
      .attr('rx', 3).attr('fill', d => d.color).attr('opacity', 0.85);

    g.selectAll('.lbl').data(data).join('text')
      .attr('x', d => xScale(d.field)! + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.rate) - 3)
      .attr('text-anchor', 'middle').style('font-size', '0.6rem').attr('fill', 'var(--text-secondary)')
      .text(d => `${d.rate}%`);

  }, [w]);

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <svg width={w} height={H} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   6. JSA 2026 OSL — ICT occupations table (official 6-digit ratings)
   ══════════════════════════════════════════════════════════════════════ */
const RATING_STYLE: Record<OslRating, { bg: string; text: string }> = {
  S:  { bg: 'color-mix(in srgb, var(--vermilion) 10%, transparent)', text: 'var(--vermilion)' },
  R:  { bg: 'color-mix(in srgb, var(--gold) 12%, transparent)',      text: 'var(--gold)' },
  M:  { bg: 'color-mix(in srgb, var(--gold) 12%, transparent)',      text: 'var(--gold)' },
  NS: { bg: 'color-mix(in srgb, var(--jade) 8%, transparent)',       text: 'var(--jade)' },
};

// Shortage rows first, then by ANZSCO code — so the handful of shortage roles are visible at a glance.
const OSL_ROWS = [...OSL_2026_ICT].sort((a, b) =>
  Number(isInShortage(b)) - Number(isInShortage(a)) || a.anzsco.localeCompare(b.anzsco));

const ICT_SHORTAGE = OSL_ROWS.filter(isInShortage);

function OSLTable() {
  const th: React.CSSProperties = { padding: '0.4rem 0.5rem', color: 'var(--text-muted)', fontWeight: 600 };
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--parchment)' }}>
            <th style={{ ...th, textAlign: 'left', minWidth: 64 }}>ANZSCO</th>
            <th style={{ ...th, textAlign: 'left', minWidth: 180 }}>Occupation</th>
            <th style={{ ...th, textAlign: 'center', minWidth: 96 }}>2026 rating</th>
            <th style={{ ...th, textAlign: 'center', minWidth: 80 }}>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {OSL_ROWS.map((occ, i) => {
            const c = RATING_STYLE[occ.rating];
            return (
              <tr key={occ.anzsco} style={{ borderBottom: '1px solid var(--parchment)', background: i % 2 === 0 ? 'transparent' : 'var(--cream)' }}>
                <td style={{ padding: '0.45rem 0.5rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{occ.anzsco}</td>
                <td style={{ padding: '0.45rem 0.5rem', color: 'var(--brown-dark)', fontWeight: 500 }}>{occ.title}</td>
                <td style={{ padding: '0.3rem 0.4rem', textAlign: 'center' }}>
                  <span style={{
                    display: 'inline-block', padding: '0.15rem 0.5rem', borderRadius: '99px',
                    background: c.bg, color: c.text, fontWeight: 600, fontSize: '0.65rem',
                    border: '1px solid currentColor',
                  }}>
                    {OSL_RATING_LABEL[occ.rating]}
                  </span>
                </td>
                <td style={{ padding: '0.45rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>{occ.confidence}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   7. Share of occupations in shortage, 2022–2026 (Key Findings Fig 1–2)
   ══════════════════════════════════════════════════════════════════════ */
function OSLTrend() {
  const max = 50;
  const series = [
    { key: 'professionals' as const, label: 'Professionals (incl. ICT)', color: 'var(--vermilion)' },
    { key: 'all' as const,           label: 'All occupations',          color: 'var(--text-muted)' },
  ];
  return (
    <div>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.6rem', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
        {series.map(s => (
          <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <span aria-hidden style={{ width: 10, height: 10, borderRadius: 2, background: s.color, display: 'inline-block' }} />
            {s.label}
          </span>
        ))}
      </div>
      <div role="table" aria-label="Share of occupations in shortage by OSL year" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {OSL_SHARE_IN_SHORTAGE.map(row => (
          <div role="row" key={row.year} style={{ display: 'grid', gridTemplateColumns: '3rem 1fr', gap: '0.6rem', alignItems: 'center' }}>
            <span role="rowheader" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{row.year}</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {series.map(s => (
                <div role="cell" key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ height: 8, width: `${(row[s.key] / max) * 100}%`, background: s.color, borderRadius: 2 }} />
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{row[s.key].toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   Main export
   ══════════════════════════════════════════════════════════════════════ */
export default function JobMarketCharts() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>

      {/* ── 0. ACS Digital Pulse ─────────────────────────── */}
      <DigitalPulseCard />

      {/* ── 1. ABS IVI ───────────────────────────────────── */}
      <section>
        <h3 style={{ fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700,
          color: 'var(--brown-dark)', marginBottom: '0.3rem', marginTop: 0 }}>
          ICT Vacancy Index vs All Occupations
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem', marginTop: 0 }}>
          A vacancy index is useful only when the base year, occupation group and observation dates match the published table.
          The previous chart mixed a January 2019 note with a January 2020 series and filled 2024–2025 with estimates, so those rows are not shown.
        </p>
        {IVI_QUARTERLY.length > 0 ? (
          <>
            <Label>Quarterly Vacancy Index</Label>
            <IVILineChart />
          </>
        ) : (
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            No recomputable in-window vacancy series is stored here. Check the current Jobs and Skills Australia Internet Vacancy Index tables before quoting a trend.
          </p>
        )}
        {IVI_BY_STATE.length > 0 && (
          <div style={{ marginTop: '1.5rem' }}>
            <Label>ICT Vacancy Index by State</Label>
            <IVIStateChart />
          </div>
        )}
        <Citation>
          Source:{' '}
          <a href="https://www.jobsandskills.gov.au/data/internet-vacancy-index" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
            Jobs & Skills Australia — Internet Vacancy Index
          </a>
          . Reviewed 21 December 2026. Vacancy counts are not hiring outcomes.
        </Citation>
      </section>

      {/* ── 2. ACS Salary ────────────────────────────────── */}
      <section>
        <h3 style={{ fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700,
          color: 'var(--brown-dark)', marginBottom: '0.3rem', marginTop: 0 }}>
          Salary Benchmarks by Role
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem', marginTop: 0 }}>
          ML/AI and DevOps/Cloud command the highest growth (+18% and +11% YoY). Senior roles
          in architecture and cloud regularly exceed $170k–$195k. Government IT and outsourcing
          pay significantly below market.
        </p>
        <Label>Salary Range by Role — AUD (Junior / Mid / Senior)</Label>
        <SalaryChart />
        <Citation>
          Source:{' '}
          <a href="https://ia.acs.org.au/article/2025/tech-salaries-grew-10--last-year.html" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
            ACS / Think & Grow Australian Tech Salary Guide 2025
          </a>
          {' '}— verified against published ACS Information Age salary report (April 2025).
          All figures in AUD. YoY growth rates from same report.
        </Citation>
      </section>

      {/* ── 3. QILT ──────────────────────────────────────── */}
      <section>
        <h3 style={{ fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700,
          color: 'var(--brown-dark)', marginBottom: '0.3rem', marginTop: 0 }}>
          Graduate Employment Outcomes
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem', marginTop: 0 }}>
          QILT’s 2025 international Graduate Outcomes Survey reports Computing and information systems full-time employment
          about 4–6 months after graduation. Replies were collected from November 2024 to May 2025. The denominator is graduates available for full-time work.
          Full-time work includes jobs outside IT.
        </p>
        {GRAD_EMPLOYMENT.length > 0 && (
          <>
            <Label>IT Graduate Full-Time Employment Rate</Label>
            <GradEmploymentChart />
          </>
        )}
        <div style={{ marginTop: '1.5rem' }}>
          <Label>Computing full-time employment — QILT 2025 international report</Label>
          <GradFieldChart />
        </div>
        <Citation>
          Source:{' '}
          <a href="https://qilt.edu.au/docs/default-source/default-document-library/2025-gos-international-report.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
            QILT 2025 GOS international report, figure 20
          </a>
          . Bachelor: 42.2% international and 65.3% domestic. Coursework postgraduate: 44.4% international and 81.5% domestic.
          These rates are not a Gradland success benchmark.
        </Citation>
      </section>

      {/* ── 4. JSA 2026 Occupation Shortage List ─────────── */}
      <section>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.3rem' }}>
          <h3 style={{ fontFamily: "'Lora', serif", fontSize: '1rem', fontWeight: 700,
            color: 'var(--brown-dark)', margin: 0 }}>
            ICT Occupation Shortage List 2026
          </h3>
          <span style={{
            fontSize: '0.63rem', fontWeight: 600, padding: '0.15rem 0.55rem',
            borderRadius: '99px', background: 'color-mix(in srgb, var(--jade) 8%, transparent)', color: 'var(--jade)',
            border: '1px solid currentColor',
          }}>
            {OSL_2026_META.edition}
          </span>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem', marginTop: 0 }}>
          Only {ICT_SHORTAGE.length} of {OSL_2026_ICT.length} ICT occupations are rated in national shortage in 2026:{' '}
          {ICT_SHORTAGE.map(o => `${o.title} (${o.anzsco})`).join(', ')}.
          Software Engineer (261313), Web Developer (261212) and every network, data and support role are rated
          No shortage — and every ICT unit group is No shortage at the 4-digit level.
          {ICT_SHORTAGE.every(o => o.confidence === 'On-balance') &&
            <> All {ICT_SHORTAGE.length} shortage ratings carry JSA&rsquo;s &ldquo;On-balance&rdquo; confidence label: the evidence is close to the threshold, mixed or limited.</>}
        </p>

        <Label>ICT occupations — 2026 OSL rating (ANZSCO 2022, 6-digit)</Label>
        <OSLTable />

        <div style={{ marginTop: '1.5rem' }}>
          <Label>Share of occupations in shortage, 2022–2026 OSLs</Label>
          <OSLTrend />
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0.8rem 0 0' }}>
            From 2025 to 2026, {OSL_2025_TO_2026_CHANGES.movedOutOfShortage} occupations moved out of shortage and{' '}
            {OSL_2025_TO_2026_CHANGES.movedIntoShortage} moved in (of {OSL_2025_TO_2026_CHANGES.total.toLocaleString('en-AU')} assessed).
            Only {OSL_ICT_PROFESSIONALS_PERSISTENT_2021_2026} ICT Professional occupations have been in shortage on every list since 2021.
          </p>
        </div>

        <Citation>
          Source:{' '}
          <a href={OSL_2026_META.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--terracotta)' }}>
            {OSL_2026_META.publisher} — {OSL_2026_META.edition}
          </a>
          {' '}(6-digit ANZSCO 2022 workbook, unit-group workbook and Key Findings figures/tables; latest input data extracted 25 Aug 2026).
          The OSL measures labour-market shortage — it is not a visa occupation list. Check your exact ANZSCO code against the
          Core Skills Occupation List before relying on it for a visa.
        </Citation>
      </section>

    </div>
  );
}
