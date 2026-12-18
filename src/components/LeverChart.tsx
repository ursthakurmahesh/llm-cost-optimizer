import type { LeverBar } from '@/lib/reportView';

/**
 * A plain SVG bar chart: no chart library, no canvas, so it stays readable in a
 * screenshot and needs nothing beyond the render.
 */
export function LeverChart({ bars }: { bars: LeverBar[] }) {
  if (bars.length === 0) {
    return <p className="text-sm text-neutral-600">No savings to attribute.</p>;
  }
  const max = Math.max(...bars.map((b) => b.monthlySaving));
  const rowHeight = 44;
  const labelWidth = 170;
  const width = 640;
  const height = bars.length * rowHeight + 8;

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Monthly saving by lever: ${bars
          .map((b) => `${b.label} ${Math.round(b.monthlySaving)} dollars`)
          .join(', ')}`}
        className="w-full"
      >
        {bars.map((bar, i) => {
          const y = i * rowHeight + 8;
          const barWidth = Math.max(2, ((width - labelWidth - 120) * bar.monthlySaving) / max);
          return (
            <g key={bar.lever}>
              <text x={0} y={y + 20} fontSize="13" fill="#404040">
                {bar.label}
              </text>
              <rect x={labelWidth} y={y + 6} width={barWidth} height={22} rx={4} fill="#171717" />
              <text x={labelWidth + barWidth + 8} y={y + 22} fontSize="13" fill="#404040">
                ${Math.round(bar.monthlySaving).toLocaleString('en-US')}/mo
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-xs text-neutral-500">
        Each bar is the monthly saving that lever contributes, applied in order and never double
        counted.
      </figcaption>
    </figure>
  );
}
