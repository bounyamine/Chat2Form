import type { AnalyticsPoint, ResponseActivityItem } from "@/lib/forms/form_view";

type LiveActivityFeedProps = {
  items: ResponseActivityItem[];
  title: string;
  respondedTo: string;
  emptyLabel: string;
};

export function LiveActivityFeed({
  items,
  title,
  respondedTo,
  emptyLabel,
}: LiveActivityFeedProps) {
  return (
    <section>
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3">
              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${item.colorClass}`}
              >
                {item.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug">
                  <span className="font-medium">{item.name}</span>{" "}
                  <span className="text-muted-foreground">{respondedTo}</span>{" "}
                  <span className="font-medium">{item.formTitle}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {item.timeAgo}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function WeeklyResponsesMiniChart({
  data,
  title,
  trend,
  labels,
}: {
  data: AnalyticsPoint[];
  title: string;
  trend?: string;
  labels: { days: readonly string[] };
}) {
  const maxResponses = Math.max(...data.map((point) => point.responses), 1);
  const todayIndex = data.length - 1;

  return (
    <section>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        {trend ? (
          <span className="text-xs font-medium text-google">{trend}</span>
        ) : null}
      </div>
      <div className="mt-4 flex items-end justify-between gap-1.5">
        {data.map((point, index) => {
          const height = Math.max(
            8,
            point.responses > 0
              ? (point.responses / maxResponses) * 64
              : 8,
          );
          const isToday = index === todayIndex;

          return (
            <div
              key={`${point.date}-${index}`}
              className="flex flex-1 flex-col items-center gap-1.5"
            >
              <div
                className={`w-full max-w-5 rounded-sm transition-colors ${
                  isToday ? "bg-brand" : "bg-muted"
                }`}
                style={{ height: `${height}px` }}
                aria-hidden
              />
              <span className="text-[10px] text-muted-foreground">
                {labels.days[index] ?? point.date}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
