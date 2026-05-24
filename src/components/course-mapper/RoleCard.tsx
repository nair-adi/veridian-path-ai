import { Card } from "@/components/ui/card";
import { SignalBadge } from "./SignalBadge";
import { ProjectFeedbackButtons } from "./ProjectFeedbackButtons";
import type { MappedRole } from "@/lib/courseMapper/types";

interface Props {
  role: MappedRole;
  userId: string;
  courseMapId: string | null;
}

export const RoleCard = ({ role, userId, courseMapId }: Props) => (
  <Card className="p-5 shadow-[var(--shadow-card)]">
    <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
      <h4 className="text-lg font-semibold text-foreground">{role.role}</h4>
      <SignalBadge signal={role.signal} />
    </div>
    <p className="text-sm text-muted-foreground mb-4">{role.why}</p>

    <div className="mb-4">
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
  </Card>
);
