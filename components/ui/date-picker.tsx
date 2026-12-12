"use client";

import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import { todayJakarta } from "@/lib/club-utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover";

export function DatePicker({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (date: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const parsed = parseISO(value);
  const selected = isValid(parsed) ? parsed : undefined;
  const today = parseISO(todayJakarta());
  const displayDate = selected ? format(selected, "d MMMM yyyy", { locale: id }) : "Pilih tanggal";

  return (
    <div className="grid gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={
          <Button type="button" variant="outline" aria-label={`${label}, ${displayDate}`}
            className="min-h-11 w-full justify-start border-slate-300 px-3 text-left text-base font-normal" />
        }>
          <CalendarDays aria-hidden="true" /> {displayDate}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto max-w-[calc(100vw-1rem)] p-0">
          <PopoverTitle className="sr-only">Pilih tanggal</PopoverTitle>
          <Calendar mode="single" locale={id} today={today} selected={selected} defaultMonth={selected ?? today}
            required onSelect={(date) => {
              if (!date) return;
              onChange(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }} />
        </PopoverContent>
      </Popover>
    </div>
  );
}
