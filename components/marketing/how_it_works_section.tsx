"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SectionContainer } from "@/components/marketing/section_container";
import { SectionHeading } from "@/components/marketing/section_heading";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import { cn } from "@/lib/utils";

type HowItWorksSectionProps = {
  dictionary: Dictionary;
};

const STEP_DURATION = 5000;

const steps = [
  {
    titleKey: "step1Title",
    descKey: "step1Description",
    image: "/marketing/hero_product_mock.jpg",
  },
  {
    titleKey: "step2Title",
    descKey: "step2Description",
    image: "/marketing/hero_product_mock.jpg",
  },
  {
    titleKey: "step3Title",
    descKey: "step3Description",
    image: "/marketing/hero_product_mock.jpg",
  },
] as const;

export function HowItWorksSection({ dictionary }: HowItWorksSectionProps) {
  const { howItWorks } = dictionary;
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPaused) return;
    intervalRef.current = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, STEP_DURATION);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, activeStep]);

  return (
    <SectionContainer id="how-it-works" className="border-b border-border py-20 sm:py-28">
      <SectionHeading
        title={howItWorks.title}
        subtitle={howItWorks.subtitle}
        align="center"
        className="max-w-3xl"
      />
      <div
        className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center lg:gap-16"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <ol className="space-y-1">
          {steps.map(({ titleKey, descKey }, index) => {
            const isActive = activeStep === index;
            return (
              <li key={titleKey}>
                <button
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={cn(
                    "group w-full rounded-lg text-left transition-colors duration-200",
                    isActive ? "bg-muted/40" : "hover:bg-muted/20",
                  )}
                  aria-current={isActive ? "step" : undefined}
                >
                  <div className="flex gap-4 p-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-200",
                          isActive
                            ? "bg-brand text-brand-foreground"
                            : "bg-muted text-muted-foreground group-hover:bg-muted-foreground/20",
                        )}
                      >
                        {index + 1}
                      </span>
                      {index < steps.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-border" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                        {howItWorks[titleKey]}
                      </h3>
                      <p
                        className={cn(
                          "mt-2 text-base leading-relaxed transition-colors duration-200",
                          isActive ? "text-muted-foreground" : "text-muted-foreground/70",
                        )}
                      >
                        {howItWorks[descKey]}
                      </p>
                      {isActive && (
                        <div className="mt-3 h-0.5 w-full max-w-[120px] overflow-hidden rounded-full bg-border">
                          <div
                            key={`${activeStep}-${isPaused}`}
                            className={cn(
                              "h-full bg-brand",
                              !isPaused && "animate-[step-progress_5s_linear]",
                            )}
                            style={isPaused ? { width: "100%" } : undefined}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-1.5 border-b border-border bg-muted/30 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
          </div>
          <div className="relative aspect-[4/3] w-full bg-muted/30">
            {steps.map(({ image, titleKey }, index) => (
              <div
                key={titleKey}
                className={cn(
                  "absolute inset-0 transition-opacity duration-500 ease-out",
                  activeStep === index ? "opacity-100" : "opacity-0",
                )}
              >
                <Image
                  src={image}
                  alt={howItWorks[titleKey]}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority={index === 0}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}