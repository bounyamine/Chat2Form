import { Loader2 } from "lucide-react";

export default function CreateFormLoading() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-brand" />
          <span>Loading…</span>
        </div>
      </div>
    </div>
  );
}
