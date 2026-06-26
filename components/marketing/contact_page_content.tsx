import Link from "next/link";
import { SectionContainer } from "@/components/marketing/section_container";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { cn } from "@/lib/utils";

type ContactPageContentProps = {
  contact: Dictionary["contact"];
};

export function ContactPageContent({ contact }: ContactPageContentProps) {
  return (
    <SectionContainer className="py-20 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
          {contact.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
          {contact.subtitle}
        </p>

        <div className="mt-12 space-y-4">
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
            <p className="text-sm font-medium text-muted-foreground">
              {contact.emailLabel}
            </p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-2 block text-lg font-semibold text-brand"
            >
              {contact.email}
            </a>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {contact.emailNote}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
            <p className="text-sm font-medium text-muted-foreground">
              {contact.supportLabel}
            </p>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              {contact.supportNote}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Link
            href="/#get-started"
            className={cn(buttonVariants({ variant: "default" }), "rounded-lg")}
          >
            {contact.cta}
          </Link>
        </div>
      </div>
    </SectionContainer>
  );
}
