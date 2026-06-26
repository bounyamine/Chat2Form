import Link from "next/link";
import Image from "next/image";
import { SectionContainer } from "@/components/marketing/section_container";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type LandingFooterProps = {
  dictionary: Dictionary;
};

type FooterLinkGroupProps = {
  title: string;
  links: { href: string; label: string }[];
};

function FooterLinkGroup({ title, links }: FooterLinkGroupProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LandingFooter({ dictionary }: LandingFooterProps) {
  const { footer } = dictionary;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <SectionContainer className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative size-8 shrink-0 overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="Chat2Form AI"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Chat2Form
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {footer.tagline}
            </p>
          </div>

          <FooterLinkGroup
            title={footer.productTitle}
            links={[
              { href: "/#product", label: dictionary.nav.product },
              { href: "/#pricing", label: footer.linkPricing },
              { href: "/#faq", label: footer.linkFaq },
            ]}
          />

          <FooterLinkGroup
            title={footer.companyTitle}
            links={[
              { href: "/about", label: footer.linkAbout },
              { href: "/contact", label: footer.linkContact },
            ]}
          />

          <FooterLinkGroup
            title={footer.legalTitle}
            links={[
              { href: "/privacy", label: footer.linkPrivacy },
              { href: "/terms", label: footer.linkTerms },
              { href: "/legal", label: footer.linkLegal },
            ]}
          />
        </div>

        <p className="mt-10 border-t border-border/80 pt-6 text-sm text-muted-foreground">
          © {year} Chat2Form AI. {footer.copyright}
        </p>
      </SectionContainer>
    </footer>
  );
}
