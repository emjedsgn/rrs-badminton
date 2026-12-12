"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CupData } from "@/lib/types";
import { CupBracket } from "./cup-bracket";
import { CupEditor } from "./cup-editor";
import { CupTeams } from "./cup-teams";

export const EMPTY_CUP: CupData = { teams: [], matches: [] };

export function CupView({ cup, canEdit, onSave }: {
  cup: CupData;
  canEdit: boolean;
  onSave: (cup: CupData, announce?: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  if (canEdit && editing) {
    return (
      <CupEditor cup={cup} onCancel={() => setEditing(false)} onSave={(value) => {
        onSave(value);
        setEditing(false);
      }} />
    );
  }

  return (
    <div className="grid gap-8">
      <CupBracket cup={cup} linkGames
        action={canEdit && <Button onClick={() => setEditing(true)}><Pencil /> Kelola Cup</Button>}
      />
      {canEdit && <CupTeams teams={cup.teams} />}
    </div>
  );
}
