import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { SAMPLE_CHART_DATA } from "@/data/sampleData";
import type { PricePoint } from "@/lib/birdeye";

interface PriceChartProps {
  color?: string;
  // LIVE: Pass BirdEye history_price items here. Falls back to SAMPLE_CHART_DATA if undefined.
  data?: PricePoint[];
}

export function PriceChart({ color = "hsl(var(--primary))", data }: PriceChartProps) {
  const chartData = data && data.length > 0
    ? data.map((p) => ({
        time: new Date(p.unixTime * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        value: p.value,
      }))
    : SAMPLE_CHART_DATA;

  return (
    <div className="w-full h-full min-h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
          <XAxis
            dataKey="time"
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            minTickGap={30}
          />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `$${val.toFixed(val < 0.01 ? 6 : val < 1 ? 4 : 2)}`}
            orientation="right"
            width={80}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              borderColor: "hsl(var(--border))",
              borderRadius: "8px",
            }}
            itemStyle={{ color: "hsl(var(--foreground))" }}
            labelStyle={{ color: "hsl(var(--muted-foreground))", marginBottom: "4px" }}
            formatter={(value: number) => [`$${value.toFixed(value < 0.01 ? 6 : value < 1 ? 4 : 2)}`, "Price"]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color, stroke: "hsl(var(--background))", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
