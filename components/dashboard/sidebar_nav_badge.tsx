import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type SidebarNavBadgeProps = {
  label: string;
  variant?: "pro" | "business" | "count";
  className?: string;
};

export function SidebarNavBadge({
  label,
  variant = "pro",
  className,
}: SidebarNavBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "ml-auto h-5 px-1.5 text-[10px] font-semibold group-data-[collapsible=icon]:hidden",
        variant === "pro" && "bg-brand-muted text-brand",
        variant === "business" && "bg-accent-warm/30 text-foreground",
        variant === "count" && "bg-muted text-muted-foreground",
        className,
      )}
    >
      {label}
    </Badge>
  );
}
