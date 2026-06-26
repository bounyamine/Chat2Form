import Link from "next/link";

type SidebarHelpLinksProps = {
  faqLabel: string;
  contactLabel: string;
};

export function SidebarHelpLinks({ faqLabel, contactLabel }: SidebarHelpLinksProps) {
  return (
    <div className="mx-2 mb-2 flex flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
      <Link
        href="/#faq"
        className="rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
      >
        {faqLabel}
      </Link>
      <Link
        href="/contact"
        className="rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
      >
        {contactLabel}
      </Link>
    </div>
  );
}
