import { formatDistanceToNow } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import { ChevronRight, FileText } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { FormStatus, FormView } from "@/lib/forms/form_view";
import type { Locale } from "@/lib/i18n/config";

type RecentFormsProps = {
  forms: FormView[];
  locale: Locale;
  labels: {
    title: string;
    description: string;
    viewAll: string;
    responses: string;
    fields: string;
    status: Record<FormStatus, string>;
    empty: string;
  };
  variant?: "inline" | "sidebar";
};

const dateLocales = { en: enUS, fr };

function formHref(formId: string) {
  return `/app/forms/${formId}`;
}

export function RecentForms({
  forms,
  locale,
  labels,
  variant = "inline",
}: RecentFormsProps) {
  const isSidebar = variant === "sidebar";

  if (forms.length === 0) {
    return (
      <p className="px-3 py-6 text-sm text-muted-foreground">{labels.empty}</p>
    );
  }

  const list = (
    <ul className={cn("flex flex-col", isSidebar ? "gap-0.5" : "gap-2")}>
      {forms.map((form) => (
        <li key={form.id}>
          <Link
            href={formHref(form.id)}
            className={cn(
              "group flex items-start gap-3 rounded-xl transition-colors",
              isSidebar
                ? "px-3 py-3 hover:bg-muted/70"
                : "border border-border bg-card px-4 py-4 hover:border-foreground/15",
            )}
          >
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-lg bg-muted transition-colors group-hover:bg-background",
                isSidebar ? "size-9" : "size-10",
              )}
            >
              <FileText
                className={cn(
                  "text-muted-foreground group-hover:text-foreground",
                  isSidebar ? "size-4" : "size-4",
                )}
                aria-hidden
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p
                  className={cn(
                    "font-medium leading-snug group-hover:text-foreground",
                    isSidebar
                      ? "line-clamp-2 text-sm"
                      : "truncate text-sm",
                  )}
                >
                  {form.title}
                </p>
                <ChevronRight
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground/0 transition-all group-hover:text-muted-foreground"
                  aria-hidden
                />
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    "h-5 px-2 text-[10px] font-medium",
                    form.status === "published" &&
                      "border-transparent bg-google/10 text-google",
                    form.status === "draft" &&
                      "border-transparent bg-muted text-muted-foreground",
                    form.status === "archived" &&
                      "border-transparent bg-destructive/10 text-destructive",
                  )}
                >
                  {labels.status[form.status]}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  <span className="tabular-nums">{form.responses}</span>{" "}
                  {labels.responses}
                  {!isSidebar ? (
                    <>
                      {" "}
                      · {form.fields} {labels.fields}
                    </>
                  ) : null}
                </span>
              </div>

              <p className="mt-1 text-[11px] text-muted-foreground">
                {formatDistanceToNow(new Date(form.updatedAt), {
                  addSuffix: true,
                  locale: dateLocales[locale],
                })}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );

  if (isSidebar) {
    return list;
  }

  return (
    <section className="w-full">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-base font-medium">{labels.title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {labels.description}
          </p>
        </div>
        <RecentFormsViewAllLink label={labels.viewAll} />
      </div>
      {list}
    </section>
  );
}

export function RecentFormsViewAllLink({ label }: { label: string }) {
  return (
    <Link
      href="/app/forms"
      className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-brand hover:underline"
    >
      {label}
      <ChevronRight className="size-3.5" aria-hidden />
    </Link>
  );
}
