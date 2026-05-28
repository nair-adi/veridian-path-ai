import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SignalBadge } from "./SignalBadge";
import { cn } from "@/lib/utils";
import type { MappedRole } from "@/lib/courseMapper/types";

interface Props {
  role: MappedRole;
  missingSkills: string[];
  selected: boolean;
  onSelect: () => void;
}

export const RoleCard = ({ role, missingSkills, selected, onSelect }: Props) => {
  const visibleMissingSkills = missingSkills.slice(0, 3);
  const hiddenMissingCount = Math.max(missingSkills.length - visibleMissingSkills.length, 0);

  return (
    <Card className={cn("p-5 shadow-[var(--shadow-card)]", selected && "border-primary bg-primary/5")}>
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

      <Button type="button" variant={selected ? "default" : "outline"} size="sm" onClick={onSelect}>
        {selected ? "Hide details" : "View details"}
      </Button>
    </Card>
  );
};
