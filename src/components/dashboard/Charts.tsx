"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

export const CHART_COLOURS = ["#0B6EB4", "#12A594", "#7CBF45", "#FBCB0A", "#F5871F", "#EF4B2B"];

const AXIS = { fontSize: 11, fill: "#4A5A73" };

export function StatusDonut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
          {data.map((_, index) => (
            <Cell key={index} fill={CHART_COLOURS[index % CHART_COLOURS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function CategoryBars({ data, colour = CHART_COLOURS[0], vertical }: {
  data: { name: string; value: number }[];
  colour?: string;
  vertical?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ left: vertical ? 40 : 0, right: 12, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        {vertical ? (
          <>
            <XAxis type="number" tick={AXIS} />
            <YAxis type="category" dataKey="name" tick={AXIS} width={110} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={AXIS} />
            <YAxis tick={AXIS} allowDecimals={false} />
          </>
        )}
        <Tooltip cursor={{ fill: "rgba(11,110,180,.06)" }} />
        <Bar dataKey="value" fill={colour} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendLine({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ right: 12, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
        <XAxis dataKey="name" tick={AXIS} />
        <YAxis tick={AXIS} allowDecimals={false} />
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke="#0B6EB4" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
