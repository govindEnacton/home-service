import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const chartDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export function AnalyticsPanel({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <Card className="min-w-0">
    <CardHeader>
      <CardTitle><h2>{title}</h2></CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>;
}

export function AnalyticsBars({ entries, maximum, format, empty }: {
  entries: { label: ReactNode; value: number; key: string }[];
  maximum?: number;
  format: (amount: number) => string;
  empty: string;
}) {
  const max = maximum ?? Math.max(1, ...entries.map(entry => entry.value));
  if (!entries.length) return <p className="rounded-lg bg-muted/40 px-4 py-6 text-sm text-muted-foreground">{empty}</p>;
  return <ul className="space-y-3">
    {entries.map(entry => <li key={entry.key} className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 wrap-anywhere">{entry.label}</span>
        <strong className="shrink-0 text-right font-medium tabular-nums">{format(entry.value)}</strong>
      </div>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-foreground/75" style={{ width: `${entry.value / max * 100}%` }} />
      </div>
    </li>)}
  </ul>;
}

type TrendSeries = { label: string; values: number[] };

export function AnalyticsTrend({ dates, series, format, empty }: {
  dates: string[]; series: TrendSeries[]; format: (amount: number) => string; empty: string;
}) {
  const max = Math.max(0, ...series.flatMap(item => item.values));
  if (!max) return <p className="rounded-lg bg-muted/40 px-4 py-6 text-sm text-muted-foreground">{empty}</p>;

  const width = 500;
  const height = 120;
  const points = (values: number[]) => values.map((value, index) => {
    const x = values.length === 1 ? width / 2 : index * width / (values.length - 1);
    return `${x},${height - value * height / max}`;
  }).join(" ");
  const ticks = Array.from(new Set([0, Math.floor((dates.length - 1) / 2), dates.length - 1]));

  return <div className="space-y-3">
    <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {series.map(({ label }, index) => <li key={label} className="flex items-center gap-1.5">
        <span className={`w-4 border-t-2 ${index ? "border-dashed border-muted-foreground" : "border-foreground"}`} />{label}
      </li>)}
    </ul>
    <div aria-hidden="true" className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
      <div className="flex h-32 flex-col justify-between tabular-nums"><span>{format(max)}</span><span>{format(0)}</span></div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-32 w-full overflow-visible">
        {[0, height / 2, height].map(y => <line key={y} x1={0} y1={y} x2={width} y2={y} vectorEffect="non-scaling-stroke" className="stroke-border" />)}
        {series.map(({ label, values }, index) => values.length === 1
          ? <line key={label} x1={width / 2 - 10} x2={width / 2 + 10} y1={height - values[0] * height / max} y2={height - values[0] * height / max}
            strokeWidth={2} vectorEffect="non-scaling-stroke" className={index ? "stroke-muted-foreground" : "stroke-foreground"} />
          : <polyline key={label} points={points(values)} fill="none" strokeWidth={2} strokeDasharray={index ? "5 4" : undefined}
            strokeLinejoin="round" vectorEffect="non-scaling-stroke" className={index ? "stroke-muted-foreground" : "stroke-foreground"} />)}
      </svg>
      <div className="col-start-2 flex justify-between gap-2">
        {ticks.map(index => <span key={dates[index]}>{chartDate.format(new Date(dates[index]))}</span>)}
      </div>
    </div>
    <details className="border-t pt-2">
      <summary className="w-fit cursor-pointer py-1 text-sm font-medium">View daily values</summary>
      <Table className="mt-2 tabular-nums">
        <TableHeader><TableRow><TableHead>Date</TableHead>{series.map(item => <TableHead key={item.label} className="text-right">{item.label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{dates.map((date, index) => <TableRow key={date}>
          <TableCell><time dateTime={date}>{chartDate.format(new Date(date))}</time></TableCell>
          {series.map(item => <TableCell key={item.label} className="text-right">{format(item.values[index])}</TableCell>)}
        </TableRow>)}</TableBody>
      </Table>
    </details>
  </div>;
}
