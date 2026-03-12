import { LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface StatsProps {
  term: string;
  definition?: string | number;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
}

function Stats({
  icon: Icon,
  definition,
  term,
  iconColor,
  iconBgColor,
}: StatsProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card p-4">
      <div
        className={twMerge(
          `flex h-10 w-10 items-center justify-center rounded-full bg-primary/10`,
          iconBgColor,
        )}
      >
        <Icon className={twMerge(`h-5 w-5 text-primary`, iconColor)} />
      </div>
      <dl className="flex flex-col">
        <dt className="order-2 text-sm text-muted-foreground">{term}</dt>
        <dd className="order-1 text-2xl font-bold">{definition ?? 0}</dd>
      </dl>
    </div>
  );
}

export default Stats;
