import { SectionContainer } from "@/components/marketing/section_container";
import { SectionHeading } from "@/components/marketing/section_heading";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type FaqSectionProps = {
  dictionary: Dictionary;
};

const faqItems = [
  { q: "question1", a: "answer1" },
  { q: "question2", a: "answer2" },
  { q: "question3", a: "answer3" },
  { q: "question4", a: "answer4" },
  { q: "question5", a: "answer5" },
  { q: "question6", a: "answer6" },
  { q: "question7", a: "answer7" },
  { q: "question8", a: "answer8" },
] as const;

export function FaqSection({ dictionary }: FaqSectionProps) {
  const { faq } = dictionary;

  return (
    <SectionContainer id="faq" className="border-t border-border py-20 sm:py-28">
      <SectionHeading
        title={faq.title}
        subtitle={faq.subtitle}
        align="center"
        className="mx-auto max-w-3xl"
      />

      <div className="mx-auto mt-16 max-w-3xl space-y-2">
        {faqItems.map(({ q, a }) => (
          <details
            key={q}
            className="group rounded-xl border border-border/80 bg-card px-5 py-4 sm:px-6 sm:py-5"
          >
            <summary className="cursor-pointer list-none text-base font-medium tracking-tight marker:content-none sm:text-[17px] [&::-webkit-details-marker]:hidden">
              <span className="flex items-start justify-between gap-4">
                {faq[q]}
                <span
                  className="mt-0.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 pr-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {faq[a]}
            </p>
          </details>
        ))}
      </div>
    </SectionContainer>
  );
}
