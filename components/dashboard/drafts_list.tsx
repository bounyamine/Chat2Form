import { formatDistanceToNow } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DraftSession } from "@/lib/forms/draft_queries";
import type { SessionStatus } from "@/lib/forms/types";
import type { Locale } from "@/lib/i18n/config";

type DraftsListProps = {
  drafts: DraftSession[];
  locale: Locale;
  labels: {
    resume: string;
    statusLabels: Record<
      Exclude<SessionStatus, "ready" | "failed">,
      string
    >;
  };
};

const dateLocales = { en: enUS, fr };

export function DraftsList({ drafts, locale, labels }: DraftsListProps) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {drafts.map((draft) => (
        <li
          key={draft.id}
          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium leading-snug">
              {draft.initialPrompt}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-[10px]">
                {labels.statusLabels[
                  draft.status as Exclude<SessionStatus, "ready" | "failed">
                ] ?? draft.status}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(draft.updatedAt, {
                  addSuffix: true,
                  locale: dateLocales[locale],
                })}
              </span>
            </div>
          </div>
          <Button
            size="sm"
            className="shrink-0"
            nativeButton={false}
            render={<Link href={`/app/create/${draft.id}`} />}
          >
            {labels.resume}
          </Button>
        </li>
      ))}
    </ul>
  );
}
