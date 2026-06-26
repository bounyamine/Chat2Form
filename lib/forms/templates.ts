import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export type FormTemplate = {
  id: string;
  title: string;
  prompt: string;
  category: string;
  plan: "free" | "starter";
};

export function getFormTemplates(dictionary: Dictionary): FormTemplate[] {
  const { home } = dictionary.dashboard;
  const { product, hero } = dictionary;

  return [
    {
      id: "football",
      title: home.ai.chip1,
      prompt: home.ai.chip1,
      category: product.audience2Title,
      plan: "free",
    },
    {
      id: "restaurant",
      title: home.ai.chip2,
      prompt: home.ai.chip2,
      category: product.audience2Title,
      plan: "free",
    },
    {
      id: "internship",
      title: home.ai.chip3,
      prompt: home.ai.chip3,
      category: product.audience1Title,
      plan: "free",
    },
    {
      id: "workshop",
      title: product.example1,
      prompt: product.example1,
      category: product.audience2Title,
      plan: "starter",
    },
    {
      id: "event-feedback",
      title: product.example2,
      prompt: product.example2,
      category: product.audience2Title,
      plan: "starter",
    },
    {
      id: "volunteers",
      title: product.example3,
      prompt: product.example3,
      category: product.audience3Title,
      plan: "starter",
    },
    {
      id: "supplier",
      title: product.example4,
      prompt: product.example4,
      category: product.audience1Title,
      plan: "starter",
    },
    {
      id: "hero-chip-1",
      title: hero.promptChip1,
      prompt: hero.promptChip1,
      category: product.audience2Title,
      plan: "free",
    },
    {
      id: "hero-chip-2",
      title: hero.promptChip2,
      prompt: hero.promptChip2,
      category: product.audience2Title,
      plan: "free",
    },
    {
      id: "hero-chip-3",
      title: hero.promptChip3,
      prompt: hero.promptChip3,
      category: product.audience1Title,
      plan: "free",
    },
  ];
}

export function canUseTemplate(
  template: FormTemplate,
  planTier: "free" | "starter" | "pro" | "business",
) {
  if (template.plan === "free") return true;
  return planTier !== "free";
}
