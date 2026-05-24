import { Badge } from "@/components/ui/badge";
import type { Signal } from "@/lib/courseMapper/types";

const styles: Record<Signal, string> = {
  "Strong Signal": "bg-primary text-primary-foreground",
  "Moderate Signal": "bg-secondary text-secondary-foreground",
  "Early Signal": "bg-accent text-accent-foreground",
  "Weak Signal": "bg-muted text-muted-foreground",
};

export const SignalBadge = ({ signal }: { signal: Signal }) => (
  <Badge className={styles[signal]}>{signal}</Badge>
);
