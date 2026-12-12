import type { ReactNode } from "react";

export function PageHeading({ title, description, action }: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5 border-b border-slate-200 pb-7 sm:pb-9">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl">{title}</h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">{description}</p>
      </div>
      {action}
    </header>
  );
}
