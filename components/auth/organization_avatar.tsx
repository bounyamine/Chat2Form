import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type OrganizationAvatarProps = {
  name: string;
  logo?: string | null;
  className?: string;
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function OrganizationAvatar({
  name,
  logo,
  className,
}: OrganizationAvatarProps) {
  const initials = getInitials(name) || name.slice(0, 2).toUpperCase();

  return (
    <Avatar className={cn("rounded-lg", className)}>
      {logo ? <AvatarImage src={logo} alt={name} className="object-cover" /> : null}
      <AvatarFallback className="rounded-lg bg-brand text-xs font-semibold text-brand-foreground">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
