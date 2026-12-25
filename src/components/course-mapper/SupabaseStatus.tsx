import { Badge } from "@/components/ui/badge";

export type SaveStatus = "idle" | "ok" | "error";

interface Props {
  configured: boolean;
  connected: boolean;
  saveStatus: SaveStatus;
  lastError?: string | null;
}

export const SupabaseStatus = ({ configured, connected, saveStatus, lastError }: Props) => {
  return (
    <div className="flex flex-col gap-1 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={connected ? "default" : "destructive"}>
          {!connected ? "Storage unavailable" : configured ? "Supabase connected" : "Saved in this browser"}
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
      </div>
      {saveStatus === "error" && lastError && (
        <div className="text-destructive">Error: {lastError}</div>
      )}
    </div>
  );
};
