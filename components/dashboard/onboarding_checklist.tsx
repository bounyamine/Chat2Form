import { Check } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import type { OnboardingState } from "@/lib/dashboard/queries";

type OnboardingChecklistProps = {
  state: OnboardingState;
  labels: {
    title: string;
    progress: string;
    items: {
      createFirstForm: string;
      verifyEmail: string;
      publishForm: string;
      inviteColleague: string;
    };
    links: {
      createForm: string;
      organization: string;
    };
  };
};

type ChecklistItem = {
  key: keyof OnboardingState;
  label: string;
  href?: string;
};

function ChecklistRow({
  done,
  label,
  href,
}: {
  done: boolean;
  label: string;
  href?: string;
}) {
  const content = (
    <>
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          done
            ? "border-brand bg-brand text-brand-foreground"
            : "border-border bg-background",
        )}
        aria-hidden
      >
        {done ? <Check className="size-3" /> : null}
      </span>
      <span
        className={cn(
          "text-sm leading-snug",
          done ? "text-muted-foreground line-through" : "text-foreground",
        )}
      >
        {label}
      </span>
    </>
  );

  if (href && !done) {
    return (
      <Link
        href={href}
        className="flex items-center gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-muted/60"
      >
        {content}
      </Link>
    );
  }

  return <div className="flex items-center gap-3 px-1 py-2">{content}</div>;
}

export function OnboardingChecklist({ state, labels }: OnboardingChecklistProps) {
  const items: ChecklistItem[] = [
    {
      key: "createdFirstForm",
      label: labels.items.createFirstForm,
      href: "/app#create-form",
    },
    {
      key: "verifiedEmail",
      label: labels.items.verifyEmail,
    },
    {
      key: "publishedForm",
      label: labels.items.publishForm,
      href: "/app/forms",
    },
    {
      key: "invitedColleague",
      label: labels.items.inviteColleague,
      href: "/app/settings/organization",
    },
  ];

  const completed = items.filter((item) => state[item.key]).length;
  const progressPercent = Math.round((completed / items.length) * 100);

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            {labels.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {labels.progress.replace("{done}", String(completed)).replace("{total}", String(items.length))}
          </p>
        </div>
        <div className="flex min-w-[7rem] flex-col items-end gap-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-1 sm:grid-cols-2">
        {items.map((item) => (
          <ChecklistRow
            key={item.key}
            done={state[item.key]}
            label={item.label}
            href={item.href}
          />
        ))}
      </div>
    </section>
  );
}
