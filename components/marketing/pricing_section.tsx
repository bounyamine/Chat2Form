import { Check } from "lucide-react";
import Link from "next/link";
import { SectionContainer } from "@/components/marketing/section_container";
import { SectionHeading } from "@/components/marketing/section_heading";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { cn } from "@/lib/utils";

type PricingSectionProps = {
  dictionary: Dictionary;
  isAuthenticated: boolean;
};

const plans = [
  {
    id: "free",
    nameKey: "freeName",
    priceKey: "freePrice",
    periodKey: "freePeriod",
    descKey: "freeDescription",
    ctaKey: "freeCta",
    featureKeys: [
      "freeFeature1",
      "freeFeature2",
      "freeFeature3",
      "freeFeature4",
    ] as const,
    highlighted: false,
    href: "/sign-in?callbackUrl=%2Fapp",
  },
  {
    id: "starter",
    nameKey: "starterName",
    priceKey: "starterPrice",
    periodKey: "starterPeriod",
    descKey: "starterDescription",
    ctaKey: "starterCta",
    featureKeys: [
      "starterFeature1",
      "starterFeature2",
      "starterFeature3",
      "starterFeature4",
    ] as const,
    highlighted: true,
    href: "/sign-in?callbackUrl=%2Fapp",
  },
  {
    id: "pro",
    nameKey: "proName",
    priceKey: "proPrice",
    periodKey: "proPeriod",
    descKey: "proDescription",
    ctaKey: "proCta",
    featureKeys: [
      "proFeature1",
      "proFeature2",
      "proFeature3",
      "proFeature4",
    ] as const,
    highlighted: false,
    href: "/sign-in?callbackUrl=%2Fapp",
  },
  {
    id: "business",
    nameKey: "businessName",
    priceKey: "businessPrice",
    periodKey: "businessPeriod",
    descKey: "businessDescription",
    ctaKey: "businessCta",
    featureKeys: [
      "businessFeature1",
      "businessFeature2",
      "businessFeature3",
      "businessFeature4",
    ] as const,
    highlighted: false,
    href: "/contact",
  },
] as const;

export function PricingSection({
  dictionary,
  isAuthenticated,
}: PricingSectionProps) {
  const { pricing } = dictionary;

  function planHref(planHref: string) {
    if (planHref === "/contact") return planHref;
    return isAuthenticated ? "/app" : planHref;
  }

  return (
    <SectionContainer
      id="pricing"
      className="border-t border-border py-20 sm:py-28"
    >
      <SectionHeading
        title={pricing.title}
        subtitle={pricing.subtitle}
        align="center"
        className="mx-auto max-w-3xl"
      />

      <div className="mt-16 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map(
          ({
            id,
            nameKey,
            priceKey,
            periodKey,
            descKey,
            ctaKey,
            featureKeys,
            highlighted,
            href,
          }) => (
            <article
              key={id}
              className={cn(
                "flex flex-col rounded-xl border bg-card p-6 sm:p-7",
                highlighted
                  ? "border-brand shadow-sm ring-1 ring-brand/20"
                  : "border-border/80",
              )}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                  {pricing[nameKey]}
                </h3>
                {highlighted ? (
                  <span className="rounded-full border border-brand/30 bg-brand-muted px-2.5 py-0.5 text-[11px] font-medium text-brand">
                    {pricing.recommendedLabel}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {pricing[priceKey]}
                </span>
                {pricing[periodKey] ? (
                  <span className="text-sm text-muted-foreground">
                    {pricing[periodKey]}
                  </span>
                ) : null}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {pricing[descKey]}
              </p>

              <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                {featureKeys.map((featureKey) => (
                  <li
                    key={featureKey}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-brand"
                      aria-hidden
                    />
                    {pricing[featureKey]}
                  </li>
                ))}
              </ul>

              <Button
                render={<Link href={planHref(href)} />}
                nativeButton={false}
                variant={highlighted ? "default" : "outline"}
                className="mt-7 w-full rounded-lg"
              >
                {pricing[ctaKey]}
              </Button>
            </article>
          ),
        )}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {pricing.note}
      </p>
    </SectionContainer>
  );
}
