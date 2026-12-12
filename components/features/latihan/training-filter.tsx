import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TrainingType } from "@/lib/types";

const trainingTypes = ["Semua", "Rabuan", "Sabtuan"] as const;
export type TrainingFilterValue = "Semua" | TrainingType;

export function TrainingFilter({ value, onChange, children }: {
  value: TrainingFilterValue;
  onChange: (value: TrainingFilterValue) => void;
  children: ReactNode;
}) {
  return (
    <Tabs value={value} onValueChange={(next) => {
      if (next === "Semua" || next === "Rabuan" || next === "Sabtuan") onChange(next);
    }} className="gap-4">
      <TabsList aria-label="Jenis latihan" className="min-h-11">
        {trainingTypes.map((type) => <TabsTrigger key={type} value={type} className="min-h-9 px-3">{type}</TabsTrigger>)}
      </TabsList>
      {trainingTypes.map((type) => (
        <TabsContent key={type} value={type}>{value === type && children}</TabsContent>
      ))}
    </Tabs>
  );
}
