import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RoleCard } from "./RoleCard";
import type { CourseMap } from "@/lib/courseMapper/types";

interface Props {
  map: CourseMap;
  userId: string;
  courseMapId: string | null;
}

export const CourseMapResult = ({ map, userId, courseMapId }: Props) => (
  <div className="space-y-6">
    <Card className="p-5 shadow-[var(--shadow-card)]">
      <h3 className="text-lg font-semibold text-foreground mb-2">Course Summary</h3>
      <p className="text-muted-foreground text-sm">{map.summary}</p>
    </Card>

    <Card className="p-5 shadow-[var(--shadow-card)]">
      <h3 className="text-lg font-semibold text-foreground mb-3">Skills Gained</h3>
      <div className="flex flex-wrap gap-2">
        {map.skills.map((s) => (
          <Badge key={s} variant="secondary">{s}</Badge>
        ))}
        {map.skills.length === 0 && <p className="text-sm text-muted-foreground">No skills detected.</p>}
      </div>
    </Card>

    <div>
      <h3 className="text-lg font-semibold text-foreground mb-3">Related Career Roles</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {map.roles.map((r) => (
          <RoleCard key={r.role} role={r} userId={userId} courseMapId={courseMapId} missingSkills={map.missing_skills} />
        ))}
      </div>
    </div>

    <Card className="p-5 shadow-[var(--shadow-card)]">
      <h3 className="text-lg font-semibold text-foreground mb-2">Missing Skills</h3>
      <div className="flex flex-wrap gap-2 mb-4">
        {map.missing_skills.map((s) => (
          <Badge key={s} variant="outline">{s}</Badge>
        ))}
        {map.missing_skills.length === 0 && <p className="text-sm text-muted-foreground">No major gaps detected.</p>}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Next Steps</h3>
      <ul className="list-disc pl-5 space-y-1">
        {map.next_steps.map((n, i) => (
          <li key={i} className="text-sm text-muted-foreground">{n}</li>
        ))}
      </ul>
    </Card>
  </div>
);
