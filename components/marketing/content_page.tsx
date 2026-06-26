import { SectionContainer } from "@/components/marketing/section_container";
import type { ContentSection } from "@/lib/marketing/content_sections";

type ContentPageProps = {
  title: string;
  subtitle?: string;
  updated?: string;
  sections: ContentSection[];
};

export function ContentPage({
  title,
  subtitle,
  updated,
  sections,
}: ContentPageProps) {
  return (
    <SectionContainer className="py-20 sm:py-28">
      <article className="mx-auto max-w-3xl">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
              {subtitle}
            </p>
          ) : null}
          {updated ? (
            <p className="mt-3 text-sm text-muted-foreground">{updated}</p>
          ) : null}
        </header>

        <div className="mt-12 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground whitespace-pre-line">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </SectionContainer>
  );
}
