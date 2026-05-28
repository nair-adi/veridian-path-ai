import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RoleCard } from "./RoleCard";
import { SignalBadge } from "./SignalBadge";
import { ProjectFeedbackButtons } from "./ProjectFeedbackButtons";
import type { CourseMap } from "@/lib/courseMapper/types";

const DEFAULT_VISIBLE_ROLES = 3;
const MAX_EXPANDED_ROLES = 6;

interface Props {
  map: CourseMap;
  userId: string;
  courseMapId: string | null;
}

export const CourseMapResult = ({ map, userId, courseMapId }: Props) => {
  const [selectedRoleName, setSelectedRoleName] = useState<string | null>(null);
  const [showAllRoles, setShowAllRoles] = useState(false);
  const visibleRoleCount = showAllRoles ? Math.min(map.roles.length, MAX_EXPANDED_ROLES) : DEFAULT_VISIBLE_ROLES;
  const visibleRoles = map.roles.slice(0, visibleRoleCount);
  const selectedRole = map.roles.find((role) => role.role === selectedRoleName) ?? null;

  useEffect(() => {
    setSelectedRoleName(null);
    setShowAllRoles(false);
  }, [map]);

  const selectRole = (roleName: string) => {
    setSelectedRoleName((current) => (current === roleName ? null : roleName));
  };

  return (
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleRoles.map((r) => (
            <RoleCard
              key={r.role}
              role={r}
              missingSkills={map.missing_skills}
              selected={selectedRole?.role === r.role}
              onSelect={() => selectRole(r.role)}
            />
          ))}
        </div>

        {map.roles.length > DEFAULT_VISIBLE_ROLES && (
          <Button type="button" variant="outline" className="mt-4" onClick={() => setShowAllRoles((show) => !show)}>
            {showAllRoles ? "Show fewer roles" : "Show more roles"}
          </Button>
        )}

        {selectedRole && (
          <Card className="mt-4 p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-lg font-semibold text-foreground">{selectedRole.role}</h4>
                <SignalBadge signal={selectedRole.signal} />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedRoleName(null)}>
                Hide details
              </Button>
            </div>

            <div className="mb-5">
              <p className="text-sm font-medium text-foreground mb-2">Suggested mini-projects</p>
              <ul className="space-y-3">
                {selectedRole.mini_projects.map((p, i) => (
                  <li key={i} className="border border-border rounded-md p-3">
                    <p className="text-sm text-foreground">{p}</p>
                    <ProjectFeedbackButtons userId={userId} courseMapId={courseMapId} role={selectedRole.role} projectTitle={p} />
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-sm font-medium text-foreground mb-2">Resume bullet examples</p>
              <ul className="list-disc pl-5 space-y-1">
                {selectedRole.resume_bullets.map((b, i) => (
                  <li key={i} className="text-sm text-muted-foreground">{b}</li>
                ))}
              </ul>
            </div>
          </Card>
        )}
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
};
