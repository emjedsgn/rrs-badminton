"use client";


import { todayJakarta } from "@/lib/club-utils";

export function FloatingCalendar({
  date,
  onSelect,
  onClose,
}: {
  date: string;
  onSelect: (date: string) => void;
  onClose: () => void;
}) {
  const current = new Date(`${date || todayJakarta()}T00:00:00`),
    year = current.getFullYear(),
    month = current.getMonth();
  const cells = [
    ...Array(new Date(year, month, 1).getDay()).fill(null),
    ...Array.from(
      { length: new Date(year, month + 1, 0).getDate() },
      (_, i) => i + 1,
    ),
  ];
  const choose = (day: number) =>
    onSelect(
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );
  return (
    <div
      className="absolute inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[1px]"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="w-full max-w-[393px] px-6">
        <div className="rounded-[24px] border border-[#e7e7e7] bg-white p-5 shadow-[0_16px_50px_rgb(0_0_0/0.28)]">
          <div className="mb-4 text-center font-bold capitalize">
            {new Intl.DateTimeFormat("id-ID", {
              month: "long",
              year: "numeric",
            }).format(current)}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#8b8b8b]">
            {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, index) =>
              day ? (
                <button
                  type="button"
                  key={index}
                  onClick={() => choose(day)}
                  className={`aspect-square rounded-full text-sm ${day === current.getDate() ? "bg-[#5445d6] font-bold text-white" : "hover:bg-[#f0f1ff]"}`}
                >
                  {day}
                </button>
              ) : (
                <span key={index} />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
