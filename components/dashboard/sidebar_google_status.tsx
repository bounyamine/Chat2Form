import { cn } from "@/lib/utils";

type SidebarGoogleStatusProps = {
  connected: boolean;
  fullyConnected: boolean;
  connectedLabel: string;
  partialLabel: string;
  disconnectedLabel: string;
};

export function SidebarGoogleStatus({
  connected,
  fullyConnected,
  connectedLabel,
  partialLabel,
  disconnectedLabel,
}: SidebarGoogleStatusProps) {
  const label = !connected
    ? disconnectedLabel
    : fullyConnected
      ? connectedLabel
      : partialLabel;

  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1 group-data-[collapsible=icon]:hidden"
      title={label}
    >
      <span
        className={cn(
          "size-2 shrink-0 rounded-full",
          !connected && "bg-destructive",
          connected && !fullyConnected && "bg-accent-warm",
          fullyConnected && "bg-google",
        )}
        aria-hidden
      />
      <span className="truncate text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}
