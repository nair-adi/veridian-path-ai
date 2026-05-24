import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface RecentMap {
  id: string;
  summary: string | null;
  created_at: string;
}

interface Props {
  maps: RecentMap[];
  onOpen: (id: string) => void;
}

export const RecentMapsList = ({ maps, onOpen }: Props) => {
  if (maps.length === 0) {
    return (
      <Card className="p-4 shadow-[var(--shadow-card)]">
        <p className="text-sm text-muted-foreground">No saved course maps yet.</p>
      </Card>
    );
  }
  return (
    <div className="space-y-2">
      {maps.map((m) => (
        <Card key={m.id} className="p-4 shadow-[var(--shadow-card)] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-foreground line-clamp-2">{m.summary || "Untitled map"}</p>
            <p className="text-xs text-muted-foreground mt-1">{new Date(m.created_at).toLocaleString()}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => onOpen(m.id)}>Open</Button>
        </Card>
      ))}
    </div>
  );
};
