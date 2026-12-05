'use client';
import { useEffect, useId, useRef, useState } from 'react';

interface Props {
  chart: string;
  /** Optional override for container styling (e.g. minHeight while loading). */
  className?: string;
}

/**
 * Editorial skin derived from cathrynlavery/diagram-design mapped onto
 * Gradland's Modern Australian Editorial tokens (Sunlit Sandstone / Tasman Night):
 *  - 1px hairline borders, zero drop shadows, max 6px radius
 *  - Single editorial accent (Eucalyptus Teal) reserved for 1–2 focal nodes
 *  - Sans-serif node names (Inter) + monospace technical/edge labels (JetBrains Mono)
 *  - Opaque paper mask behind edge labels so connector strokes never bleed through
 */
function buildThemeConfig(isDark: boolean) {
  const paper       = isDark ? '#0a131a' : '#faf8f4';
  const nodeFill    = isDark ? '#111e28' : '#ffffff';
  const surface2    = isDark ? '#152533' : '#f2eee6';
  const ink         = isDark ? '#e8eef0' : '#102421';
  const muted       = isDark ? '#8ba3b5' : '#475c58';
  const hairline    = isDark ? '#243442' : '#d7d1c5';
  const accent      = isDark ? '#2dd4bf' : '#0f766e';
  const accentFill  = isDark ? '#115e59' : '#0f766e';

  return {
    theme: 'base' as const,
    themeVariables: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      fontSize: '13.5px',
      background: paper,
      primaryColor: nodeFill,
      primaryTextColor: ink,
      primaryBorderColor: hairline,
      secondaryColor: surface2,
      secondaryTextColor: ink,
      secondaryBorderColor: hairline,
      tertiaryColor: surface2,
      tertiaryTextColor: ink,
      tertiaryBorderColor: hairline,
      lineColor: muted,
      textColor: ink,
      edgeLabelBackground: paper,
      clusterBkg: surface2,
      clusterBorder: hairline,
      nodeBorder: hairline,
      mainBkg: nodeFill,
      actorBkg: nodeFill,
      actorBorder: hairline,
      actorTextColor: ink,
      actorLineColor: hairline,
      signalColor: muted,
      signalTextColor: ink,
      labelBoxBkgColor: surface2,
      labelBoxBorderColor: hairline,
      labelTextColor: ink,
      loopTextColor: muted,
      noteBkgColor: surface2,
      noteBorderColor: accent,
      noteTextColor: ink,
      activationBkgColor: accentFill,
      activationBorderColor: accent,
      sequenceNumberColor: paper,
    },
    flowchart: {
      htmlLabels: true,
      curve: 'linear' as const,
      nodeSpacing: 44,
      rankSpacing: 52,
      padding: 16,
      useMaxWidth: true,
    },
    sequence: {
      actorMargin: 56,
      boxMargin: 12,
      messageMargin: 36,
      mirrorActors: false,
      useMaxWidth: true,
    },
    themeCSS: `
      .node rect, .node polygon, .node circle, .node ellipse, .node path {
        stroke-width: 1px !important;
        filter: none !important;
      }
      .node rect { rx: 6px; ry: 6px; }
      .cluster rect {
        rx: 8px; ry: 8px;
        stroke-width: 1px !important;
        stroke-dasharray: 4 3;
      }
      .edgePath .path, .flowchart-link {
        stroke-width: 1.25px !important;
      }
      .edgeLabel, .edgeLabel span, .edgeLabel p {
        font-family: "JetBrains Mono", ui-monospace, monospace !important;
        font-size: 11px !important;
        color: ${muted} !important;
        background-color: ${paper} !important;
        padding: 1px 6px !important;
        border-radius: 4px;
      }
      .actor {
        stroke-width: 1px !important;
        rx: 6px; ry: 6px;
      }
      .messageText {
        font-family: "JetBrains Mono", ui-monospace, monospace !important;
        font-size: 11.5px !important;
      }
      .labelText, .nodeLabel {
        font-weight: 500;
        letter-spacing: -0.01em;
      }
    `,
  };
}

/**
 * Normalizes legacy vermilion (#c0281c) or heavy 2px focal node styles in older
 * daily diagrams onto Gradland's crisp 1px Eucalyptus Teal editorial accent.
 */
function normalizeEditorialChart(chart: string, isDark: boolean): string {
  const focalStyle = isDark
    ? 'fill:#115e59,color:#f0fdfa,stroke:#2dd4bf,stroke-width:1px'
    : 'fill:#0f766e,color:#ffffff,stroke:#0d5c56,stroke-width:1px';

  return chart.replace(
    /fill:#c0281c,color:#fff(?:fff)?(?:,stroke:#[0-9a-fA-F]{3,6})?(?:,stroke-width:\d+px)?/gi,
    focalStyle,
  ).replace(
    /fill:#0f766e,color:#fff(?:fff)?(?:,stroke:#[0-9a-fA-F]{3,6})?(?:,stroke-width:\d+px)?/gi,
    focalStyle,
  );
}

export default function MermaidDiagram({ chart, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const rawId = useId().replace(/:/g, '');
  const [error, setError] = useState<string | null>(null);
  const [themeKey, setThemeKey] = useState<'light' | 'dark'>(() =>
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light',
  );

  // Re-render diagrams immediately when user toggles Light / Dark theme
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const sync = () => {
      const next =
        document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      setThemeKey(next);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    let cancelled = false;
    setError(null);

    const isDark = themeKey === 'dark';
    const editorialChart = normalizeEditorialChart(chart, isDark);

    import('mermaid').then(({ default: mermaid }) => {
      const cfg = buildThemeConfig(isDark);
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        ...cfg,
      });
      const renderId = `mermaid-${rawId}-${themeKey}-${Math.random().toString(36).slice(2, 7)}`;
      mermaid
        .render(renderId, editorialChart)
        .then(({ svg }) => {
          if (!cancelled && ref.current) {
            ref.current.innerHTML = svg;
            const svgEl = ref.current.querySelector('svg');
            if (svgEl) {
              svgEl.style.maxWidth = '100%';
              svgEl.style.height = 'auto';
            }
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            const msg = err instanceof Error ? err.message : String(err);
            setError(msg);
            if (ref.current) ref.current.innerHTML = '';
          }
        });
    });

    return () => {
      cancelled = true;
    };
  }, [chart, rawId, themeKey]);

  return (
    <div className={className}>
      <div
        ref={ref}
        style={{
          background: 'var(--cream)',
          border: '1px solid var(--parchment)',
          borderRadius: '10px',
          padding: '1.75rem 1.5rem',
          margin: '1.25rem 0',
          overflowX: 'auto',
          textAlign: 'center',
          minHeight: '120px',
        }}
      />
      {error && (
        <div
          role="alert"
          style={{
            margin: '0.5rem 0 1.5rem',
            padding: '0.75rem 1rem',
            border: '1px solid var(--parchment)',
            borderRadius: '8px',
            background: 'var(--warm-white)',
            color: 'var(--text-secondary)',
            fontSize: '0.85rem',
          }}
        >
          Could not render this diagram. The Mermaid syntax may be invalid.
          <details style={{ marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <summary style={{ cursor: 'pointer' }}>Details</summary>
            <pre style={{ whiteSpace: 'pre-wrap', marginTop: '0.4rem' }}>{error}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
