import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import type { CategoryCountRow } from "@/lib/recipe-stats";

const BAR_FILLS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-1)",
] as const;

const chartConfig = {
  count: {
    label: "Drinks",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function LibraryCategoryChart({
  data,
  variant = "default",
  className,
}: {
  data: CategoryCountRow[];
  variant?: "default" | "compact";
  className?: string;
}) {
  const compact = variant === "compact";
  const chartData = data.map((row, i) => ({
    ...row,
    fill: BAR_FILLS[i % BAR_FILLS.length]!,
  }));

  return (
    <ChartContainer
      config={chartConfig}
      className={cn(
        "aspect-auto w-full",
        compact ? "h-40 sm:h-44 lg:h-48" : "h-[min(22rem,55vh)] md:h-80",
        className,
      )}
    >
      <BarChart
        accessibilityLayer
        data={chartData}
        layout="vertical"
        margin={{
          top: compact ? 4 : 8,
          right: compact ? 10 : 16,
          left: 0,
          bottom: compact ? 4 : 8,
        }}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-border/40" />
        <YAxis
          dataKey="label"
          type="category"
          tickLine={false}
          axisLine={false}
          tickMargin={compact ? 6 : 8}
          width={compact ? 96 : 108}
          className={cn("fill-muted-foreground", compact ? "text-[0.65rem]" : "text-xs")}
        />
        <XAxis type="number" dataKey="count" hide />
        <ChartTooltip
          cursor={{ className: "fill-muted/40" }}
          content={<ChartTooltipContent hideLabel indicator="line" />}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={compact ? 20 : 28}>
          {chartData.map((row) => (
            <Cell key={row.category} fill={row.fill} />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
