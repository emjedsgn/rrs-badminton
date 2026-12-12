"use client";

import { Button } from "@/components/ui/button";
import type { TrainingType } from "@/lib/types";

export function TypePills({
  value,
  onChange,
}: {
  value: TrainingType;
  onChange: (type: TrainingType) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {(["Rabuan", "Sabtuan"] as TrainingType[]).map((type) => (
        <Button variant="outline"
          type="button"
          key={type}
          onClick={() => onChange(type)}
          aria-pressed={value === type}
          className="min-h-11 rounded-full px-3 aria-pressed:border-primary aria-pressed:bg-blue-50 aria-pressed:text-primary"
        >
          {type}
        </Button>
      ))}
    </div>
  );
}
