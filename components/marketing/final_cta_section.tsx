"use client";

import { HeroChatInput } from "@/components/marketing/hero_chat_input";
import { SectionContainer } from "@/components/marketing/section_container";
import { SectionHeading } from "@/components/marketing/section_heading";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type FinalCtaSectionProps = {
  dictionary: Dictionary;
  isAuthenticated: boolean;
};

export function FinalCtaSection({
  dictionary,
  isAuthenticated,
}: FinalCtaSectionProps) {
  const { finalCta, hero } = dictionary;
  const promptChips = [hero.promptChip1, hero.promptChip2, hero.promptChip3];

  return (
    <SectionContainer
      id="get-started"
      className="border-t border-border py-20 sm:py-28"
    >
      <div className="mx-auto max-w-3xl text-center">
        <SectionHeading
          title={finalCta.title}
          subtitle={finalCta.subtitle}
          align="center"
        />

        <HeroChatInput
          id="final-cta-prompt"
          className="mt-10"
          placeholder={finalCta.placeholder}
          ctaLabel={finalCta.button}
          enterHint={hero.enterHint}
          promptChips={promptChips}
          promptTooShort={hero.promptTooShort}
          createFailed={hero.createFailed}
          isAuthenticated={isAuthenticated}
        />

        <p className="mt-5 text-sm text-muted-foreground">
          {finalCta.note}
        </p>
      </div>
    </SectionContainer>
  );
}
