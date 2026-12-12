"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Field, Input, Select } from "@/components/ui-kit";
import { createKnockout, cupStageName, resolveCupMatches, updateCupMatch } from "@/lib/cup-bracket";
import type { CupData, CupMatch } from "@/lib/types";
import { CupBracket } from "./cup-bracket";
import { uid } from "../shared";

export function CupEditor({ cup, onSave, onCancel }: {
  cup: CupData;
  onSave: (cup: CupData) => void;
  onCancel: () => void;
}) {
  const [editing, setDraft] = useState(() => ({ ...structuredClone(cup), matches: cup.matches.map((match) => ({ ...match, round: cupStageName(match.round) })) }));
  const [error, setError] = useState("");
  const [loadingLogo, setLoadingLogo] = useState(false);
  async function selectLogo(file: File) {
    setLoadingLogo(true);
    setError("");
    try {
      const image = await createImageBitmap(file);
      try {
        const scale = Math.min(1, 640 / image.width, 320 / image.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const logo = canvas.toDataURL("image/webp", 0.9);
        setDraft((current) => ({ ...current, logo }));
      } finally {
        image.close();
      }
    } catch {
      setError("Logo gagal dibaca. Pilih gambar PNG, JPG, atau WebP.");
    } finally {
      setLoadingLogo(false);
    }
  }
  const resolved = resolveCupMatches(editing.matches, editing.knockout);
  const updateMatch = (id: string, changes: Partial<CupMatch>) => {
    setDraft((current) => ({ ...current, matches: updateCupMatch(current.matches, id, changes, current.knockout) }));
  };
  const teamName = (id: string) => editing.teams.find((team) => team.id === id)?.name.trim() || "Belum ditentukan";

  return (
    <form
      className="grid items-start gap-5 xl:grid-cols-[minmax(240px,1fr)_minmax(0,2fr)]"
      onSubmit={(event) => {
        event.preventDefault();
        if (loadingLogo) return;
        const name = editing.name?.trim();
        const teams = editing.teams.map((team) => ({ ...team, name: team.name.trim() }));
        const matches = editing.matches.map((match) => ({
          ...match,
          round: match.round.trim(),
          score: match.score.trim(),
        }));
        if (!name) {
          setError("Nama cup wajib diisi.");
          return;
        }
        if (teams.some((team) => !team.name) || matches.some((match) => !match.round)) {
          setError("Nama tim dan babak wajib diisi.");
          return;
        }
        if (matches.some((match) => match.homeId && match.homeId === match.awayId)) {
          setError("Pilih dua tim berbeda untuk setiap pertandingan.");
          return;
        }
        if (editing.knockout) {
          const openingMatches = matches.filter((match) => !match.homeFrom && !match.awayFrom);
          const entrants = openingMatches.flatMap((match) => [match.homeId, match.awayId]).filter(Boolean);
          if (openingMatches.some((match) => !match.homeId && !match.awayId) ||
            new Set(entrants).size !== entrants.length || teams.some((team) => !entrants.includes(team.id))) {
            setError("Tempatkan setiap tim tepat satu kali pada babak pertama. Setiap pertandingan harus memiliki minimal satu tim.");
            return;
          }
        }
        onSave({ ...editing, name, teams, matches });
      }}
    >
      <div className="space-y-4 rounded-xl border border-slate-200 p-5 xl:col-span-2">
        <Field label="Nama cup">
          <Input required placeholder="Contoh: RRS Fun Match" value={editing.name ?? ""} onChange={(event) => {
            setDraft({ ...editing, name: event.target.value });
          }} />
        </Field>
        <Field label="Logo cup">
          <Input type="file" accept="image/png,image/jpeg,image/webp" disabled={loadingLogo} onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void selectLogo(file);
          }} />
        </Field>
      </div>
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-slate-900">
        <h2 className="text-lg font-bold">Tim peserta</h2>
        {editing.teams.map((team, index) => {
          const inUse = editing.matches.some((match) => match.homeId === team.id || match.awayId === team.id);
          return (
            <div key={team.id} className="space-y-2">
              <Field label={`Nama tim ${index + 1}`}>
                <Input required value={team.name} onChange={(event) => {
                  setDraft({ ...editing, teams: editing.teams.map((item) => item.id === team.id ? { ...item, name: event.target.value } : item) });
                }} />
              </Field>
              <Button type="button" variant="danger" disabled={inUse} onClick={() => {
                setDraft({ ...editing, teams: editing.teams.filter((item) => item.id !== team.id) });
              }}>Hapus tim {index + 1}</Button>
              {inUse && <p className="text-xs text-slate-500">Tim digunakan di bagan pertandingan.</p>}
            </div>
          );
        })}
        <Button type="button" variant="outline" onClick={() => {
          setDraft({ ...editing, teams: [...editing.teams, { id: uid("team"), name: "" }] });
        }}><Plus size={16} /> Tambah tim</Button>
      </section>
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 text-slate-900">
        <h2 className="text-lg font-bold">Bagan pertandingan</h2>
        {(!editing.knockout || editing.teams.length > editing.matches.length + 1) && (
          <Button type="button" disabled={editing.teams.length < 2} onClick={() => {
            setDraft({ ...editing, knockout: true, matches: createKnockout(editing.teams) });
          }}>{editing.matches.length ? "Susun ulang sebagai bagan gugur" : "Buat bagan gugur"}</Button>
        )}
        {editing.knockout && <p className="text-sm text-slate-600">Pilih tim dan lawannya di babak pertama. Pemenang setiap pertandingan otomatis masuk ke babak berikutnya.</p>}
        {editing.matches.map((match, index) => {
          const participants = resolved.get(match.id);
          const firstRound = !match.homeFrom && !match.awayFrom;
          return (
            <fieldset key={match.id} className="grid min-w-0 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              <legend className="px-1 text-sm font-bold">{match.round || "Pertandingan"} · {index + 1}</legend>
              {!editing.knockout && <Field label="Babak">
                <Input required placeholder="Contoh: Semifinal" value={match.round} onChange={(event) => {
                  setDraft({ ...editing, matches: editing.matches.map((item) => item.id === match.id ? { ...item, round: event.target.value } : item) });
                }} />
              </Field>}
              <Field label="Skor (opsional)">
                <Input readOnly={Boolean(match.roundScores?.length)} placeholder="Contoh: 2–1" value={match.score} onChange={(event) => {
                  updateMatch(match.id, { score: event.target.value });
                }} />
              </Field>
              {(["homeId", "awayId"] as const).map((side, sideIndex) => (
                <Field key={side} label={sideIndex === 0 ? "Tim" : "Tim lawan"}>
                  {firstRound ? (
                  <Select value={match[side]} onChange={(event) => {
                    updateMatch(match.id, { [side]: event.target.value });
                  }}>
                    <option value="">{editing.knockout ? "Bye" : "Belum ditentukan"}</option>
                    {editing.teams.map((team, teamIndex) => (
                      <option key={team.id} value={team.id}>{team.name.trim() || `Tim ${teamIndex + 1}`}</option>
                    ))}
                  </Select>
                  ) : <p className="py-3">{teamName(participants?.[side] ?? "")}</p>}
                </Field>
              ))}
              {!match.roundScores?.length && participants?.homeId && participants.awayId && participants.homeId !== participants.awayId && (
                <Field label="Pemenang">
                  <Select value={participants.winnerId} onChange={(event) => updateMatch(match.id, { winnerId: event.target.value })}>
                    <option value="">Belum ditentukan</option>
                    <option value={participants.homeId}>{teamName(participants.homeId)}</option>
                    <option value={participants.awayId}>{teamName(participants.awayId)}</option>
                  </Select>
                </Field>
              )}
              {!editing.knockout && <div className="sm:col-span-2">
                <Button type="button" variant="danger" onClick={() => {
                  setDraft({ ...editing, matches: editing.matches.filter((item) => item.id !== match.id) });
                }}>Hapus pertandingan {index + 1}</Button>
              </div>}
            </fieldset>
          );
        })}
        {!editing.knockout && <Button type="button" variant="outline" onClick={() => {
          setDraft({ ...editing, matches: [...editing.matches, { id: uid("match"), round: "", homeId: "", awayId: "", score: "" }] });
        }}><Plus size={16} /> Tambah pertandingan manual</Button>}
      </section>
      {(editing.matches.length > 0 || editing.logo) && <div className="min-w-0 xl:col-span-2"><CupBracket cup={editing} /></div>}
      <div className="flex flex-wrap items-center justify-end gap-3 xl:col-span-2">
        {error && <p role="alert" className="grow text-sm text-red-700">{error}</p>}
        <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
        <Button type="submit" disabled={loadingLogo}>Simpan Cup</Button>
      </div>
    </form>
  );
}
