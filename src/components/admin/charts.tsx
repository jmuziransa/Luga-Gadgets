import { cn } from "@/lib/utils";

export type SeriesPoint = { label: string; enquiries: number; leads: number };

// Smooth line chart (enquiries + leads) drawn as plain SVG so it renders
// server-side without any chart library.
export function LineChart({ points }: { points: SeriesPoint[] }) {
  const W = 620,
    H = 170,
    PAD = 10,
    L = 34,
    R = 8;
  const values = points.flatMap((p) => [p.enquiries, p.leads]);
  const max = Math.max(4, ...values);
  const hasData = values.some((v) => v > 0);
  const innerW = W - L - R;
  const x = (i: number) => L + (points.length > 1 ? (i * innerW) / (points.length - 1) : 0);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  const line = (key: "enquiries" | "leads") => {
    const pts = points.map((p, i) => [x(i), y(p[key])] as const);
    if (!pts.length) return "";
    let d = `M ${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i],
        p1 = pts[i],
        p2 = pts[i + 1],
        p3 = pts[i + 2] || p2;
      const c1x = p1[0] + (p2[0] - p0[0]) / 6,
        c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6,
        c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
    }
    return d;
  };
  const enquiryPath = line("enquiries");
  const areaPath = enquiryPath && `${enquiryPath} L ${W - R},${H} L ${L},${H} Z`;
  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart-wipe h-auto w-full"
        role="img"
        aria-label="Enquiries and leads over the last 14 days"
      >
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0767eb" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0767eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={L}
            x2={W - R}
            y1={PAD + f * (H - PAD * 2)}
            y2={PAD + f * (H - PAD * 2)}
            stroke="#edf0f6"
            strokeDasharray="4 5"
          />
        ))}
        {/* Y-axis scale */}
        <text x="0" y={PAD + 4} fontSize="9.5" fontWeight="600" fill="#9aa0b0">
          {max}
        </text>
        <text x="0" y={H - PAD} fontSize="9.5" fontWeight="600" fill="#9aa0b0">
          0
        </text>
        {areaPath && <path d={areaPath} fill="url(#areaFill)" />}
        {enquiryPath && (
          <path
            d={enquiryPath}
            fill="none"
            stroke="#0767eb"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
        <path
          d={line("leads")}
          fill="none"
          stroke="#4ecca3"
          strokeWidth="2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
        {points.map((p, i) => (
          <circle
            key={p.label + i}
            cx={x(i)}
            cy={y(p.enquiries)}
            r="3"
            fill="#0767eb"
            stroke="white"
            strokeWidth="1.5"
          >
            <title>{`${p.label}: ${p.enquiries} enquiries, ${p.leads} leads`}</title>
          </circle>
        ))}
        {!hasData && (
          <text
            x={L + innerW / 2}
            y={H / 2}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="600"
            fill="#9aa0b0"
          >
            No activity yet — enquiries and leads will appear here
          </text>
        )}
      </svg>
      <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-muted">
        <span>{points[0]?.label}</span>
        <span>{points[Math.floor(points.length / 2)]?.label}</span>
        <span>{points[points.length - 1]?.label}</span>
      </div>
      <div className="mt-3 flex items-center gap-4 text-[11px] font-semibold text-muted">
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-0.5 w-4 rounded bg-brand" /> Enquiries
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-0.5 w-4 rounded bg-teal" /> Leads
        </span>
      </div>
    </div>
  );
}

export type DonutItem = { label: string; value: number; color: string };

export function DonutChart({
  items,
  centerLabel,
}: {
  items: DonutItem[];
  centerLabel: string;
}) {
  const total = items.reduce((a, i) => a + i.value, 0);
  const C = 2 * Math.PI * 42;
  let used = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="chart-pop relative size-[130px] shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#edf0f6"
            strokeWidth="13"
          />
          {total > 0 &&
            items
              .filter((i) => i.value > 0)
              .map((i) => {
                const len = (i.value / total) * C;
                const offset = -used;
                used += len;
                return (
                  <circle
                    key={i.label}
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke={i.color}
                    strokeWidth="13"
                    strokeDasharray={`${len} ${C - len}`}
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                  >
                    <title>{`${i.label}: ${i.value}`}</title>
                  </circle>
                );
              })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-xl font-extrabold text-ink">{total}</strong>
          <span className="text-[10px] font-semibold text-muted">
            {centerLabel}
          </span>
        </div>
      </div>
      <ul className="min-w-36 flex-1 space-y-2">
        {items.map((i) => (
          <li
            key={i.label}
            className="flex items-center gap-2 text-[12px] font-semibold text-ink"
          >
            <i
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: i.color }}
            />
            <span className="flex-1 truncate">{i.label}</span>
            <b className="text-muted">{i.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarChart({ items }: { items: DonutItem[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="flex h-[150px] items-end gap-2 pt-2 sm:gap-3">
      {items.map((i) => (
        <div
          key={i.label}
          className="relative flex h-full flex-1 flex-col items-center justify-end gap-2"
          title={`${i.label}: ${i.value}`}
        >
          <span className="text-[11px] font-bold text-ink">{i.value}</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className="chart-grow w-full rounded-t-lg bg-brand/90 transition-colors hover:bg-brand"
              style={{ height: `${(i.value / max) * 100}%` }}
            />
          </div>
          <span
            className={cn(
              "w-full truncate text-center text-[9.5px] font-semibold text-muted",
            )}
          >
            {i.label.replace(" & ", " &\u2009")}
          </span>
        </div>
      ))}
    </div>
  );
}
