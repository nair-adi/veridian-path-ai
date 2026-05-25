import { Badge } from "@/components/ui/badge";

export type SaveStatus = "idle" | "ok" | "error";

interface Props {
  connected: boolean;
  saveStatus: SaveStatus;
  authed: boolean;
}

export const SupabaseStatus = ({ connected, saveStatus, authed }: Props) => {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <Badge variant={connected ? "default" : "destructive"}>
        {connected ? "Supabase connected" : "Supabase unreachable"}
      </Badge>
      <Badge
        variant={
          saveStatus === "ok" ? "default" : saveStatus === "error" ? "destructive" : "secondary"
        }
      >
        {saveStatus === "ok"
          ? "Save working"
          : saveStatus === "error"
            ? "Save failing"
            : "Save: not tried"}
      </Badge>
      {!authed && <Badge variant="outline">Demo mode only (no login)</Badge>}
    </div>
  );
};
