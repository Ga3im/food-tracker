import { useState } from "react";
import { format } from "date-fns";

interface WeightEntry {
  date: Date;
  weight: string | number;
}

interface WeightChartProps {
  entries: WeightEntry[];
}

export const WeightChart = ({ entries }: WeightChartProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const sortedData = [...entries]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((item) => ({
      date: item.date,
      weight: Number(String(item.weight).replace(",", ".")),
    }));

  if (sortedData.length < 2) {
    return null;
  }

  const width = 360;
  const height = 180;
  const paddingLeft = 42;
  const paddingRight = 16;
  const paddingTop = 24;
  const paddingBottom = 24;

  const weights = sortedData.map((d) => d.weight);
  const rawMin = Math.min(...weights);
  const rawMax = Math.max(...weights);

  const minWeight = Math.floor((rawMin - 0.5) * 10) / 10;
  const maxWeight = Math.ceil((rawMax + 0.5) * 10) / 10;
  const midWeight = Number(((minWeight + maxWeight) / 2).toFixed(1));
  const range = maxWeight - minWeight || 1;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const yTicks = [
    { value: maxWeight, y: paddingTop },
    { value: midWeight, y: paddingTop + chartHeight / 2 },
    { value: minWeight, y: paddingTop + chartHeight },
  ];

  const points = sortedData.map((item, index) => {
    const x = paddingLeft + (index / (sortedData.length - 1)) * chartWidth;
    const y =
      paddingTop +
      chartHeight -
      ((item.weight - minWeight) / range) * chartHeight;

    return { ...item, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="w-full dark:bg-[#222] bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
      >
        {/* Левая колонка (ось Y с кг) и горизонтальная сетка */}
        {yTicks.map((tick) => (
          <g key={tick.value}>
            <text
              x={paddingLeft - 8}
              y={tick.y + 3}
              textAnchor="end"
              className="fill-slate-400 text-[9px] font-medium"
            >
              {tick.value} кг
            </text>
            <line
              x1={paddingLeft}
              y1={tick.y}
              x2={width - paddingRight}
              y2={tick.y}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          </g>
        ))}

        {/* Вертикальная линия оси Y */}
        <line
          x1={paddingLeft}
          y1={paddingTop}
          x2={paddingLeft}
          y2={paddingTop + chartHeight}
          stroke="#cbd5e1"
          strokeWidth="1"
        />

        {/* Линия графика */}
        <polyline
          fill="none"
          stroke="#475569"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylinePoints}
        />

        {/* Точки, числа дней снизу и тултип при наведении */}
        {points.map((point, index) => {
          const isHovered = hoveredIndex === index;

          return (
            <g key={point.date.getTime()}>
              {/* Только число дня месяца (1, 5, 12...) */}
              <text
                x={point.x}
                y={height - 6}
                textAnchor="middle"
                className={`text-[9px] ${
                  isHovered ? "fill-slate-800 font-bold" : "fill-slate-400"
                }`}
              >
                {format(point.date, "d")}
              </text>

              {/* Видимая точка */}
              <circle
                cx={point.x}
                cy={point.y}
                r={isHovered ? 5.5 : 3.5}
                className="fill-slate-800 stroke-white stroke-2 transition-all duration-150"
              />

              {/* Невидимая зона для наведения */}
              <circle
                cx={point.x}
                cy={point.y}
                r="14"
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              />

              {/* Тултип при наведении */}
              {isHovered && (
                <g transform={`translate(${point.x}, ${point.y - 12})`}>
                  <rect
                    x="-28"
                    y="-20"
                    width="56"
                    height="18"
                    rx="4"
                    className="fill-slate-800"
                  />
                  <text
                    x="0"
                    y="-8"
                    textAnchor="middle"
                    className="fill-white text-[10px] font-bold"
                  >
                    {point.weight} кг
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
