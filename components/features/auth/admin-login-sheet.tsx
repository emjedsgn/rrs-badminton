"use client";

import { useEffect, useRef, useState } from "react";
import { LockKeyhole, X } from "lucide-react";
import { Button, Input } from "@/components/ui-kit";

export function AdminLoginSheet({
  open,
  onClose,
  onLogin,
}: {
  open: boolean;
  onClose: () => void;
  onLogin: () => void;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => () => requestRef.current?.abort(), [open]);

  if (!open) return null;

  const submit = async () => {
    if (submitting) return;
    const request = new AbortController();
    requestRef.current = request;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
        signal: request.signal,
      });
      if (!response.ok) {
        const result = await response.json();
        setError(result.error ?? "Login admin gagal.");
        return;
      }
      setUsername("");
      setPassword("");
      onLogin();
    } catch {
      if (!request.signal.aborted) setError("Login admin tidak tersedia. Coba lagi.");
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[110] grid place-items-center bg-black/50 p-4 sm:p-6">
      <section role="dialog" aria-modal="true" aria-labelledby="admin-login-title" className="relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl bg-white px-5 pb-8 pt-7 shadow-2xl">
        <Button variant="ghost"
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 size-11"
        >
          <X aria-hidden="true" />
        </Button>
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#dbeafe] text-[#1252aa]">
          <LockKeyhole size={30} />
        </div>
        <h2 id="admin-login-title" className="mt-4 text-center text-2xl font-bold">Login Admin</h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          Login diperlukan untuk mengubah data.
        </p>
        <form
          className="mt-6 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <Input
            autoFocus
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Username"
            aria-label="Username"
          />
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            aria-label="Password"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={submitting} className="mt-2 h-12 rounded-full">
            {submitting ? "Memeriksa…" : "Masuk"}
          </Button>
        </form>
      </section>
    </div>
  );
}
