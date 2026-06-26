import Image from "next/image";
import { SectionContainer } from "@/components/marketing/section_container";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type HeroIllustrationProps = {
  dictionary: Dictionary;
};

export function HeroIllustration({ dictionary }: HeroIllustrationProps) {
  const { preview } = dictionary;

  return (
    <SectionContainer className="mt-12 pb-16 sm:mt-16 sm:pb-24">
      <figure className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-4 py-2.5">
            <div className="flex gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
            </div>
            <div className="mx-auto flex h-6 w-full max-w-xs items-center justify-center rounded-md border border-border bg-background px-3">
              <span className="text-[11px] text-muted-foreground">
                Chat2Form.app
              </span>
            </div>
            <span className="ml-auto shrink-0 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
              {preview.generatedIn}
            </span>
          </div>

          <div className="relative aspect-[16/9] w-full bg-muted/30">
            <Image
              src="/marketing/hero_product_mock.jpg"
              alt={preview.imageAlt}
              fill
              priority
              className="object-cover object-top"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 896px"
            />
          </div>
        </div>

        {/* <figcaption className="mt-4 text-center text-sm text-muted-foreground">
          {preview.caption}
        </figcaption> */}
      </figure>
    </SectionContainer>
  );
}
