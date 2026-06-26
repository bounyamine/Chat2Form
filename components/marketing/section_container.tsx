import { cn } from "@/lib/utils";

type SectionContainerProps = {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section";
  id?: string;
};

export function SectionContainer({
  children,
  className,
  as: Tag = "section",
  id,
}: SectionContainerProps) {
  return (
    <Tag id={id} className={cn("section-container", className)}>
      {children}
    </Tag>
  );
}
