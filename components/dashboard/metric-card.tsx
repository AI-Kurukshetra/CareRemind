import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function MetricCard({
  label,
  value,
  delta,
  tone = "info"
}: {
  label: string;
  value: string;
  delta: string;
  tone?: "info" | "success" | "warning" | "danger";
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-ink/70">{label}</p>
          <Badge tone={tone}>{delta}</Badge>
        </div>
        <p className="font-display text-4xl leading-none text-ink">{value}</p>
      </CardContent>
    </Card>
  );
}
