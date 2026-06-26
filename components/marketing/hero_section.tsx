import { ArrowRight } from "lucide-react";
import { HeroChatInput } from "@/components/marketing/hero_chat_input";
import { HeroIllustration } from "@/components/marketing/hero_illustration";
import { SectionContainer } from "@/components/marketing/section_container";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { cn } from "@/lib/utils";

type HeroSectionProps = {
  dictionary: Dictionary;
  isAuthenticated: boolean;
};

export function HeroSection({ dictionary, isAuthenticated }: HeroSectionProps) {
  const { hero } = dictionary;
  const promptChips = [hero.promptChip1, hero.promptChip2, hero.promptChip3];
  const trustItems = [hero.trustFree, hero.trustDrive, hero.trustNoLockIn];

  return (
    <section className="relative border-b border-border bg-background">
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_75%)] opacity-40 dark:opacity-20"
        aria-hidden
      />

      <SectionContainer className="relative pt-20 pb-4 sm:pt-28">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          <Badge
            variant="outline"
            className="mb-6 border-border/80 bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground"
          >
            {hero.badge}
          </Badge>

          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
            {hero.headline}{" "}
            <span className="text-brand">{hero.headlineHighlight}</span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
            {hero.subheadline}
          </p>

          <div className="mt-10 w-full">
            <HeroChatInput
              placeholder={hero.placeholder}
              ctaLabel={hero.ctaPrimary}
              enterHint={hero.enterHint}
              promptChips={promptChips}
              promptTooShort={hero.promptTooShort}
              createFailed={hero.createFailed}
              isAuthenticated={isAuthenticated}
            />
          </div>

          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {trustItems.map((item, index) => (
              <span key={item} className="inline-flex items-center gap-3">
                {index > 0 ? (
                  <span className="text-border" aria-hidden>
                    ·
                  </span>
                ) : null}
                {item}
              </span>
            ))}
          </p>

          <a
            href="#how-it-works"
            className={cn(
              buttonVariants({ variant: "link", size: "sm" }),
              "mt-6 gap-1.5 text-muted-foreground",
            )}
          >
            {hero.ctaSecondary}
            <ArrowRight className="size-4" aria-hidden />
          </a>
        </div>
      </SectionContainer>

      <HeroIllustration dictionary={dictionary} />
    </section>
  );
}
