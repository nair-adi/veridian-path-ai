import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SignalBadge } from "./SignalBadge";
import { ProjectFeedbackButtons } from "./ProjectFeedbackButtons";
import type { MappedRole } from "@/lib/courseMapper/types";

interface Props {
  role: MappedRole;
  userId: string;
  courseMapId: string | null;
  missingSkills: string[];
}

export const RoleCard = ({ role, userId, courseMapId, missingSkills }: Props) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const visibleMissingSkills = missingSkills.slice(0, 3);
  const hiddenMissingCount = Math.max(missingSkills.length - visibleMissingSkills.length, 0);

  return (
    <Card className="p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
        <h4 className="text-lg font-semibold text-foreground">{role.role}</h4>
        <SignalBadge signal={role.signal} />
      </div>
      <p className="text-sm text-muted-foreground mb-4">{role.why}</p>

      <div className="mb-4 rounded-md border border-border p-3">
        <p className="text-sm font-medium text-foreground mb-2">To strengthen this path</p>
        {missingSkills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {visibleMissingSkills.map((s) => (
              <Badge key={s} variant="outline">{s}</Badge>
            ))}
            {hiddenMissingCount > 0 && <Badge variant="outline">+{hiddenMissingCount} more</Badge>}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No major gaps detected for this course map.</p>
        )}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={() => setDetailsOpen((open) => !open)}>
        {detailsOpen ? "Hide details" : "View projects & resume bullets"}
      </Button>

      {detailsOpen && (
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Suggested mini-projects</p>
            <ul className="space-y-3">
              {role.mini_projects.map((p, i) => (
                <li key={i} className="border border-border rounded-md p-3">
                  <p className="text-sm text-foreground">{p}</p>
                  <ProjectFeedbackButtons userId={userId} courseMapId={courseMapId} role={role.role} projectTitle={p} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium text-foreground mb-2">Resume bullet examples</p>
            <ul className="list-disc pl-5 space-y-1">
              {role.resume_bullets.map((b, i) => (
                <li key={i} className="text-sm text-muted-foreground">{b}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
};
