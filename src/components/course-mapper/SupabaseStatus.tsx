import { Badge } from "@/components/ui/badge";

export type SaveStatus = "idle" | "ok" | "error";

interface Props {
  connected: boolean;
  saveStatus: SaveStatus;
  authed: boolean;
  lastError?: string | null;
  supabaseUrl?: string;
}

export const SupabaseStatus = ({ connected, saveStatus, authed, lastError, supabaseUrl }: Props) => {
  return (
    <div className="flex flex-col gap-1 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={connected ? "default" : "destructive"}>
          {connected ? "Supabase configured" : "Supabase unreachable"}
        </Badge>
        <Badge
          variant={
            saveStatus === "ok" ? "default" : saveStatus === "error" ? "destructive" : "secondary"
          }
        >
          {saveStatus === "ok"
            ? "Last save: success"
            : saveStatus === "error"
              ? "Last save: failure"
              : "Last save: none"}
        </Badge>
        {!authed && <Badge variant="outline">Demo mode (no login)</Badge>}
      </div>
      {supabaseUrl && (
        <div className="text-muted-foreground font-mono truncate">URL: {supabaseUrl}</div>
      )}
      {saveStatus === "error" && lastError && (
        <div className="text-destructive">Error: {lastError}</div>
      )}
    </div>
  );
};
