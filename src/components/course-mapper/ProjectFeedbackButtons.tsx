import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown, CheckCircle2 } from "lucide-react";
import { upsertProjectFeedback } from "@/lib/courseMapper/storage";
import { toast } from "@/hooks/use-toast";

interface Props {
  userId: string;
  courseMapId: string | null;
  role: string;
  projectTitle: string;
}

type FB = "interested" | "not_interested" | "completed";

export const ProjectFeedbackButtons = ({ userId, courseMapId, role, projectTitle }: Props) => {
  const [selected, setSelected] = useState<FB | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async (feedback: FB) => {
    setBusy(true);
    try {
      if (userId && courseMapId) {
        await upsertProjectFeedback({ userId, courseMapId, role, projectTitle, feedback });
        setSelected(feedback);
        toast({ title: "Feedback saved" });
      } else {
        setSelected(feedback);
        toast({ title: "Feedback saved locally (no Supabase map id)." });
      }
    } catch (e: any) {
      setSelected(feedback);
      toast({ title: "Could not save feedback to Supabase", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      <Button size="sm" variant={selected === "interested" ? "default" : "outline"} disabled={busy} onClick={() => send("interested")}>
        <ThumbsUp className="w-3 h-3 mr-1" /> Interested
      </Button>
      <Button size="sm" variant={selected === "not_interested" ? "default" : "outline"} disabled={busy} onClick={() => send("not_interested")}>
        <ThumbsDown className="w-3 h-3 mr-1" /> Not Interested
      </Button>
      <Button size="sm" variant={selected === "completed" ? "default" : "outline"} disabled={busy} onClick={() => send("completed")}>
        <CheckCircle2 className="w-3 h-3 mr-1" /> I Completed This
      </Button>
    </div>
  );
};
