import Image from "next/image";
import { ExamplePromptButton } from "@/components/marketing/example_prompt_button";
import { SectionContainer } from "@/components/marketing/section_container";
import { SectionHeading } from "@/components/marketing/section_heading";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type ProductSectionProps = {
  dictionary: Dictionary;
  isAuthenticated: boolean;
};

const PLACEHOLDER_IMAGE = "/marketing/hero_product_mock.jpg";

const audienceKeys: {
  titleKey: "audience1Title" | "audience2Title" | "audience3Title";
  descKey: "audience1Description" | "audience2Description" | "audience3Description";
}[] = [
  { titleKey: "audience1Title", descKey: "audience1Description" },
  { titleKey: "audience2Title", descKey: "audience2Description" },
  { titleKey: "audience3Title", descKey: "audience3Description" },
];

export function ProductSection({
  dictionary,
  isAuthenticated,
}: ProductSectionProps) {
  const { product } = dictionary;
  const examples = [
    product.example1,
    product.example2,
    product.example3,
    product.example4,
  ];

  return (
    <SectionContainer id="product" className="border-t border-border py-20 sm:py-28">
      <SectionHeading
        title={product.title}
        subtitle={product.subtitle}
        align="center"
        className="mx-auto max-w-3xl"
      />

      {/* Bento principal : point1 en vedette avec image, point2/point3 en support */}
      <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3 md:grid-rows-2">
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card md:col-span-2 md:row-span-2">
          <div className="relative aspect-[16/9] w-full bg-muted/30 md:aspect-auto md:h-56">
            <Image
              src={PLACEHOLDER_IMAGE}
              alt={product.point1Title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 66vw"
            />
          </div>
          <div className="p-6 sm:p-8">
            <dt className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {product.point1Title}
            </dt>
            <dd className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
              {product.point1Description}
            </dd>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="relative aspect-[16/9] w-full bg-muted/30">
            <Image
              src={PLACEHOLDER_IMAGE}
              alt={product.point2Title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
          <div className="p-6">
            <dt className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {product.point2Title}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.point2Description}
            </dd>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="relative aspect-[16/9] w-full bg-muted/30">
            <Image
              src={PLACEHOLDER_IMAGE}
              alt={product.point3Title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
          <div className="p-6">
            <dt className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {product.point3Title}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.point3Description}
            </dd>
          </div>
        </div>
      </div>

      {/* Bandeau Pro : image à gauche, texte à droite, sans gradient */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-border/80 bg-card sm:flex sm:items-stretch">
        <div className="relative h-40 w-full shrink-0 bg-muted/30 sm:h-auto sm:w-56">
          <Image
            src={PLACEHOLDER_IMAGE}
            alt={product.point4Title}
            fill
            className="object-cover"
            sizes="224px"
          />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {product.point4Title}
            </h3>
            <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-brand-foreground">
              {product.proBadge}
            </span>
          </div>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {product.point4Description}
          </p>
        </div>
      </div>

      {/* Audience : texte seul, pas d'icône */}
      <div className="mt-20">
        <h3 className="text-center text-xl font-semibold tracking-tight sm:text-2xl">
          {product.audienceTitle}
        </h3>
        <div className="mt-10 grid grid-cols-1 divide-y divide-border/80 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {audienceKeys.map(({ titleKey, descKey }) => (
            <div
              key={titleKey}
              className="flex flex-col items-center gap-2 px-6 py-8 text-center sm:py-2"
            >
              <p className="text-sm font-semibold text-foreground">
                {product[titleKey]}
              </p>
              <p className="max-w-[220px] text-sm leading-relaxed text-muted-foreground">
                {product[descKey]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Exemples : nuage de pills centré */}
      <div className="mt-20 border-t border-border/80 pt-14">
        <h3 className="text-center text-xl font-semibold tracking-tight sm:text-2xl">
          {product.examplesTitle}
        </h3>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {examples.map((example) => (
            <ExamplePromptButton
              key={example}
              prompt={example}
              useLabel={product.examplesUse}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>
      </div>
    </SectionContainer>
  );
}