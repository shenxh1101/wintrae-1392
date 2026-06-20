import type { Stats } from "@/types";

interface RadarChartProps {
  stats: Stats;
  baseStats?: Stats;
  size?: number;
}

export default function RadarChart({
  stats,
  baseStats,
  size = 260,
}: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size / 2 - 40;
  const levels = 5;

  const axes = [
    { key: "trust", label: "信任度", angle: -Math.PI / 2 },
    { key: "progress", label: "进度", angle: -Math.PI / 2 + (2 * Math.PI) / 3 },
    { key: "info", label: "信息", angle: -Math.PI / 2 + (4 * Math.PI) / 3 },
  ];

  const getPoint = (value: number, axis: (typeof axes)[0]) => {
    const r = (value / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(axis.angle),
      y: cy + r * Math.sin(axis.angle),
    };
  };

  const statsPath = axes
    .map((axis, i) => {
      const p = getPoint(stats[axis.key as keyof Stats], axis);
      return `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`;
    })
    .join(" ") + " Z";

  const basePath = baseStats
    ? axes
        .map((axis, i) => {
          const p = getPoint(baseStats[axis.key as keyof Stats], axis);
          return `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`;
        })
        .join(" ") + " Z"
    : null;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* 网格圆 */}
      {Array.from({ length: levels }).map((_, i) => {
        const r = (maxRadius * (i + 1)) / levels;
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#e8eef5"
            strokeWidth="1"
          />
        );
      })}

      {/* 轴线 */}
      {axes.map((axis, i) => {
        const p = getPoint(100, axis);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="#c5d5e7"
            strokeWidth="1"
          />
        );
      })}

      {/* 基础状态 */}
      {basePath && (
        <path
          d={basePath}
          fill="#c5d5e7"
          fillOpacity="0.3"
          stroke="#9fb8d6"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
      )}

      {/* 当前状态 */}
      <path
        d={statsPath}
        fill="#d4a84b"
        fillOpacity="0.3"
        stroke="#d4a84b"
        strokeWidth="3"
        className="animate-fade-in"
      />

      {/* 数据点 */}
      {axes.map((axis, i) => {
        const p = getPoint(stats[axis.key as keyof Stats], axis);
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="5"
            fill="#fff"
            stroke="#d4a84b"
            strokeWidth="3"
          />
        );
      })}

      {/* 标签 */}
      {axes.map((axis, i) => {
        const p = getPoint(115, axis);
        return (
          <g key={i}>
            <text
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-sm font-semibold fill-primary-800"
            >
              {axis.label}
            </text>
            <text
              x={p.x}
              y={p.y + 16}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-xs font-bold fill-accent-600"
            >
              {Math.round(stats[axis.key as keyof Stats])}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
