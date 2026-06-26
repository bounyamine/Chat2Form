"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AnalyticsPoint } from "@/lib/forms/form_view";

type AnalyticsChartsProps = {
  data: AnalyticsPoint[];
  labels: {
    responsesTitle: string;
    responsesDescription: string;
    responses: string;
    totalResponses: string;
    avgPerDay: string;
    empty: string;
  };
};

export function AnalyticsCharts({ data, labels }: AnalyticsChartsProps) {
  const totalResponses = data.reduce((sum, point) => sum + point.responses, 0);
  const avgPerDay =
    data.length > 0 ? Math.round(totalResponses / data.length) : 0;

  if (totalResponses === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{labels.responsesTitle}</CardTitle>
          <CardDescription>{labels.empty}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{labels.totalResponses}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totalResponses}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{labels.avgPerDay}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{avgPerDay}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{labels.responsesTitle}</CardTitle>
          <CardDescription>{labels.responsesDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "0.5rem",
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                  }}
                />
                <Bar
                  dataKey="responses"
                  name={labels.responses}
                  fill="var(--brand)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
