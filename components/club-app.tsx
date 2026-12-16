"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import type {
  CupData,
  ClubData,
  Expense,
  Member,
  Payment,
  Session,
  TrainingType,
} from "@/lib/types";
import {
  cloneSeed,
  isEmptyData,
  loadData,
  saveData,
} from "@/lib/storage";
import { databaseEnabled, liveCupChannel, loadClubData, saveClubData, saveCupChange, type LiveCupUpdate } from "@/lib/database";
import { sessionHasPayments } from "@/lib/calculations";
import { todayJakarta, uid } from "@/components/features/shared";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ClubPageContext } from "@/components/site/club-page-context";
import { ExpenseDetailSheet } from "@/components/features/pengeluaran/expense-detail-sheet";
import { ExpenseFormSheet } from "@/components/features/pengeluaran/expense-form-sheet";
import { DeleteMemberSheet } from "@/components/features/anggota/delete-member-sheet";
import { MemberFormSheet } from "@/components/features/anggota/member-form-sheet";
import { CreateSessionScreen } from "@/components/features/latihan/create-session-screen";
import { DeleteParticipantSheet } from "@/components/features/latihan/delete-participant-sheet";
import { DeleteSessionSheet } from "@/components/features/latihan/delete-session-sheet";
import { clubPages, trainingDetailHref } from "@/components/site/navigation";
import { ParticipantPickerScreen } from "@/components/features/latihan/participant-picker-screen";
import { InstallAppSheet } from "@/components/features/pwa/install-app-sheet";
import { AdminLoginSheet } from "@/components/features/auth/admin-login-sheet";

import { EMPTY_CUP } from "@/components/features/cup/cup-view";

const ADMIN_SESSION_KEY = "pb-rutinan-rabu-admin";
type CupChange = (cup: CupData) => CupData;

function publishCup(update: LiveCupUpdate) {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(liveCupChannel);
  channel.postMessage(update);
  channel.close();
}

type SheetName =
  | "session"
  | "member"
  | "deleteMember"
  | "expense"
  | "expenseDetail"
  | "payment"
  | "deleteSession"
  | "participants"
  | "deleteParticipant"
  | "install"
  | "adminLogin"
  | null;
const blankSession = (): Session => ({
  id: "",
  type: "Rabuan",
  date: todayJakarta(),
  time: "20:00",
  venue: "GOR Platinum Karya Timur",
  fee: 30000,
  participantIds: [],
});
const blankExpense = (): Expense => ({
  id: "",
  title: "",
  amount: 0,
  date: todayJakarta(),
  category: "Lapangan",
  type: "Rabuan",
});
const blankMember = (): Member => ({
  id: "",
  name: "",
  phone: "",
  active: true,
  joinedAt: todayJakarta(),
});
const blankPayment = (): Payment => ({
  id: "",
  sessionId: "",
  memberId: "",
  amount: 0,
  method: "Transfer",
  date: todayJakarta(),
});

export default function ClubApp({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { sessionId, matchId } = useParams<{ sessionId?: string; matchId?: string }>();
  const [overlay, setOverlay] = useState<{ pathname: string; name: SheetName } | null>(null);
  const sheet = overlay?.pathname === pathname ? overlay.name : null;
  const setSheet = useCallback((name: SheetName) => setOverlay(name ? { pathname, name } : null), [pathname]);
  const [data, setData] = useState(cloneSeed),
    [ready, setReady] = useState(false),
    [selection, setSelection] = useState<{ route: string; value: "Semua" | TrainingType }>({ route: pathname, value: "Semua" }),
    [isAdmin, setIsAdmin] = useState(false);
  const pendingAdminActionRef = useRef<null | (() => void)>(null);
  const [sessionForm, setSessionForm] = useState(blankSession),
    [memberForm, setMemberForm] = useState(blankMember),
    [expenseForm, setExpenseForm] = useState(blankExpense),
    [paymentForm, setPaymentForm] = useState(blankPayment);
  const [selectedMember, setSelectedMember] = useState<string | null>(null),
    [selectedExpense, setSelectedExpense] = useState<string | null>(null),
    [error, setError] = useState(""),
    [toast, setToast] = useState("");
  const remoteWritableRef = useRef(false);
  const previousDataRef = useRef<ClubData | null>(null);
  const syncedCupRef = useRef<CupData | undefined>(undefined);
  const [pendingCupChanges, setPendingCupChanges] = useState<CupChange[]>([]);
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        const saved =
          localStorage.getItem(ADMIN_SESSION_KEY) === "true" ||
          sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
        if (saved) localStorage.setItem(ADMIN_SESSION_KEY, "true");
        setIsAdmin(saved);
      },
      0,
    );
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!sheet || sheet === "payment" || sheet === "expense" || sheet === "session") return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      switch (sheet) {
        case "deleteParticipant":
          setSheet("payment");
          break;
        default:
          if (sheet === "adminLogin") pendingAdminActionRef.current = null;
          setSheet(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [sheet, setSheet]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    const local = loadData();
    void Promise.resolve()
      .then(() => {
        if (!active) return null;
        setData(local);
        return loadClubData(controller.signal);
      })
      .then((remote) => {
        if (!active) return;
        if (!remote) {
          setData(local);
          if (databaseEnabled) setToast("Database belum memiliki data, salinan lokal dipertahankan");
          return;
        }
        if (isEmptyData(remote) && !isEmptyData(local)) {
          setData(local);
          setToast("Database kosong, salinan lokal tidak ditimpa");
          return;
        }
        remoteWritableRef.current = true;
        setData(remote);
        saveData(remote);
      })
      .catch(() => {
        if (active) {
          setData(local);
          setToast("Database tidak tersedia, memakai data lokal");
        }
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setReady(true);
      });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const previous = previousDataRef.current;
    previousDataRef.current = data;
    if (!previous || previous === data) return;
    saveData(data);
    if (!remoteWritableRef.current) return;
    const baseline = syncedCupRef.current ? { ...previous, cup: syncedCupRef.current } : previous;
    syncedCupRef.current = undefined;
    if (Object.keys(data).every((key) => data[key as keyof ClubData] === baseline[key as keyof ClubData])) return;
    void saveClubData(baseline, data).then((saved) => {
      if (baseline.cup !== data.cup && saved.data.cup) {
        publishCup({ cup: saved.data.cup, version: saved.version });
      }
    }).catch((saveError: unknown) => {
      setToast(
        saveError instanceof Error &&
          saveError.message === "REMOTE_DATA_CHANGED"
          ? "Data di perangkat lain lebih baru, muat ulang aplikasi"
          : "Gagal menyimpan ke database",
      );
    });
  }, [data, ready]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(timer);
  }, [toast]);
  const activeSession = data.sessions.find((x) => x.id === sessionId),
    activeMember = data.members.find((x) => x.id === selectedMember),
    activeExpense = data.expenses.find((x) => x.id === selectedExpense);
  const notify = (message: string) => {
    setToast(message);
    setError("");
    setSheet(null);
  };
  const requireAdmin = (action: () => void) => {
    if (isAdmin) {
      action();
      return;
    }
    pendingAdminActionRef.current = action;
    setError("");
    setSheet("adminLogin");
  };
  const loginAdmin = () => {
    localStorage.setItem(ADMIN_SESSION_KEY, "true");
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAdmin(true);
    const pendingAction = pendingAdminActionRef.current;
    pendingAdminActionRef.current = null;
    setToast("Login admin berhasil");
    if (pendingAction) pendingAction();
    else setSheet(null);
  };
  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    pendingAdminActionRef.current = null;
    setIsAdmin(false);
    setToast("Mode admin dinonaktifkan");
  };
  const openSession = (session?: Session) => {
    const fresh = blankSession();
    fresh.participantIds = data.members
      .filter((m) => m.active)
      .slice(0, 4)
      .map((m) => m.id);
    setSessionForm(
      session
        ? { ...session, participantIds: [...session.participantIds] }
        : fresh,
    );
    setError("");
    setSheet("session");
  };
  const addMemberToSession = (name: string) => {
    const member: Member = {
      id: uid("m"),
      name: name.trim(),
      phone: "-",
      active: true,
      joinedAt: todayJakarta(),
    };
    setData((d) => ({ ...d, members: [...d.members, member] }));
    setSessionForm((s) => ({
      ...s,
      participantIds: [...new Set([...s.participantIds, member.id])],
    }));
    setToast("Anggota baru ditambahkan");
  };
  const addMember = (name: string) => {
    const member: Member = {
      id: uid("m"),
      name: name.trim(),
      phone: "-",
      active: true,
      joinedAt: todayJakarta(),
    };
    setData((d) => ({ ...d, members: [...d.members, member] }));
    setToast("Anggota baru ditambahkan");
    return member.id;
  };
  const openMember = (member?: Member) => {
      setMemberForm(member ? { ...member } : blankMember());
      setError("");
      setSheet("member");
    },
    openExpense = (expense?: Expense) => {
      setExpenseForm(expense ? { ...expense } : blankExpense());
      setError("");
      setSheet("expense");
    };
  const saveSession = () => {
    if (
      !sessionForm.date ||
      !sessionForm.time ||
      !sessionForm.venue.trim() ||
      sessionForm.fee <= 0
    )
      return setError("Lengkapi tanggal, waktu, tempat, dan biaya yang valid.");
    const ids = [...new Set(sessionForm.participantIds)],
      id = sessionForm.id || uid("s"),
      saved = { ...sessionForm, id, participantIds: ids };
    if (sessionForm.id) {
      const selectedIds = new Set(ids);
      setData((d) => ({
        ...d,
        sessions: d.sessions.map((x) => (x.id === id ? saved : x)),
        payments: d.payments.filter(
          (payment) =>
            payment.sessionId !== id || selectedIds.has(payment.memberId),
        ),
      }));
    } else setData((d) => ({ ...d, sessions: [...d.sessions, saved] }));
    setError("");
    setToast("Jadwal berhasil disimpan");
    setSheet(null);
    if (!sessionForm.id) router.push(trainingDetailHref(id));
  };
  const removeSession = () => {
    if (!activeSession || sessionHasPayments(data, activeSession.id)) return;
    setData((d) => ({
      ...d,
      sessions: d.sessions.filter((x) => x.id !== activeSession.id),
      expenses: d.expenses.map((x) =>
        x.sessionId === activeSession.id ? { ...x, sessionId: undefined } : x,
      ),
    }));
    notify("Jadwal dihapus");
    router.replace(clubPages.Jadwal);
  };
  const saveMemberForm = () => {
    if (!memberForm.name.trim()) return setError("Nama anggota wajib diisi.");
    const editing = !!memberForm.id,
      saved = {
        ...memberForm,
        name: memberForm.name.trim(),
        phone: memberForm.phone || "-",
        joinedAt: memberForm.joinedAt || todayJakarta(),
      };
    setData((d) => ({
      ...d,
      members: editing
        ? d.members.map((x) => (x.id === saved.id ? saved : x))
        : [...d.members, { ...saved, id: uid("m") }],
    }));
    notify(
      editing ? "Anggota berhasil diubah" : "Anggota baru berhasil ditambahkan",
    );
  };
  const removeMember = () => {
    if (!activeMember) return;
    setData((d) => ({
      ...d,
      members: d.members.map((x) =>
        x.id === activeMember.id ? { ...x, active: false } : x,
      ),
    }));
    setSelectedMember(null);
    notify("Anggota berhasil dihapus dari daftar aktif");
  };
  const saveExpenseForm = () => {
    if (
      !expenseForm.title.trim() ||
      expenseForm.amount <= 0 ||
      !expenseForm.date
    )
      return setError("Judul, tanggal, dan nominal valid wajib diisi.");
    setData((d) => ({
      ...d,
      expenses: expenseForm.id
        ? d.expenses.map((x) => (x.id === expenseForm.id ? expenseForm : x))
        : [...d.expenses, { ...expenseForm, id: uid("e") }],
    }));
    setError("");
    setToast("Pengeluaran berhasil disimpan");
    setSheet(expenseForm.id ? "expenseDetail" : null);
  };
  const removeExpense = () => {
    if (!activeExpense || !confirm("Hapus pengeluaran ini?")) return;
    setData((d) => ({
      ...d,
      expenses: d.expenses.filter((x) => x.id !== activeExpense.id),
    }));
    notify("Pengeluaran dihapus");
  };
  const openPayment = (
    sessionId: string,
    memberId: string,
    payment?: Payment,
  ) => {
    const savedPayment =
      payment ??
      data.payments
        .filter(
          (item) =>
            item.sessionId === sessionId && item.memberId === memberId,
        )
        .at(-1);
    setPaymentForm(
      savedPayment
        ? { ...savedPayment }
        : { ...blankPayment(), sessionId, memberId },
    );
    setError("");
    setSheet("payment");
  };
  const savePaymentForm = (recordPayment: boolean) => {
    if (
      !activeSession ||
      !Number.isFinite(paymentForm.amount) ||
      paymentForm.amount < 0 ||
      !paymentForm.date
    )
      return setError("Tanggal dan nominal pembayaran wajib valid.");
    setData((d) => {
      const otherPayments = d.payments.filter(
        (item) =>
          item.sessionId !== paymentForm.sessionId ||
          item.memberId !== paymentForm.memberId,
      );
      return {
        ...d,
        payments:
          !recordPayment
            ? otherPayments
            : [
                ...otherPayments,
                { ...paymentForm, id: paymentForm.id || uid("p") },
              ],
      };
    });
    setError("");
    setToast("Pembayaran berhasil disimpan");
    setSheet(null);
  };
  const removeParticipant = () => {
    if (!activeSession || !paymentForm.memberId) return;
    setData((current) => ({
      ...current,
      sessions: current.sessions.map((session) =>
        session.id === activeSession.id
          ? { ...session, participantIds: session.participantIds.filter((id) => id !== paymentForm.memberId) }
          : session,
      ),
      payments: current.payments.filter(
        (payment) =>
          payment.sessionId !== activeSession.id ||
          payment.memberId !== paymentForm.memberId,
      ),
    }));
    setToast("Peserta berhasil dihapus");
    setSheet(null);
  };
  const saveParticipants = (ids: string[]) => {
    if (!activeSession) return;
    const selectedIds = new Set(ids);
    setData((d) => ({
      ...d,
      sessions: d.sessions.map((x) =>
        x.id === activeSession.id
          ? { ...x, participantIds: [...new Set(ids)] }
          : x,
      ),
      payments: d.payments.filter(
        (payment) =>
          payment.sessionId !== activeSession.id ||
          selectedIds.has(payment.memberId),
      ),
    }));
    setToast("Peserta berhasil disimpan");
    setSheet(null);
  };
  const saveCup = (cup: CupData, announce = true) => {
    if (!ready || !isAdmin) return;
    setData((current) => ({ ...current, cup }));
    if (announce) setToast("Data cup disimpan");
  };
  const updateCupGame = (change: CupChange, announce = false) => {
    if (!ready || !isAdmin) return;
    if (!databaseEnabled) {
      setData((current) => current.cup ? { ...current, cup: change(current.cup) } : current);
      if (announce) setToast("Data cup disimpan");
      return;
    }
    if (!remoteWritableRef.current) {
      setToast("Database tidak tersedia. Skor belum tersimpan.");
      return;
    }
    setPendingCupChanges((pending) => [...pending, change]);
    const removePending = () => setPendingCupChanges((pending) => pending.filter((item) => item !== change));
    void saveCupChange(change).then((update) => {
      syncedCupRef.current = update.cup;
      setData((current) => ({ ...current, cup: update.cup }));
      removePending();
      publishCup(update);
      if (announce) setToast("Data cup disimpan");
    }, (cause: unknown) => {
      removePending();
      setToast(cause instanceof Error && cause.message === "CUP_MATCH_CHANGED"
        ? "Pertandingan berubah di perangkat lain. Muat ulang untuk melihat skor terbaru."
        : "Skor belum tersimpan. Periksa koneksi dan muat ulang skor.");
    });
  };
  const filter = selection.route === pathname ? selection.value : "Semua";
  const setFilter = (value: "Semua" | TrainingType) => setSelection({ route: pathname, value });
  const canEdit = ready && isAdmin;
  const createSession = () => requireAdmin(() => openSession());
  const pages = {
    home: { data, ready, onCreate: createSession },
    training: { data, filter, setFilter, canEdit, onCreate: createSession },
    trainingDetail: {
      data, session: activeSession, ready, canEdit,
      onEdit: () => requireAdmin(() => openSession(activeSession)),
      onDelete: () => requireAdmin(() => setSheet("deleteSession")),
      onPayment: (memberId: string) => {
        if (activeSession) requireAdmin(() => openPayment(activeSession.id, memberId));
      },
      onPaymentClose: () => setSheet(null),
      paymentOptions: canEdit && sheet === "payment" ? {
        form: paymentForm,
        setForm: setPaymentForm,
        error,
        onSave: savePaymentForm,
        onRemoveParticipant: () => setSheet("deleteParticipant"),
      } : null,
      onParticipants: () => requireAdmin(() => {
        setError("");
        setSheet("participants");
      }),
    },
    finance: {
      data, canEdit, filter, setFilter,
      onExpense: (id: string) => {
        setSelectedExpense(id);
        setSheet("expenseDetail");
      },
      onAdd: () => requireAdmin(() => openExpense()),
    },
    members: {
      data, canEdit,
      onAdd: () => requireAdmin(() => openMember()),
      onEdit: (member: Member) => requireAdmin(() => openMember(member)),
      onDelete: (id: string) => requireAdmin(() => {
        setSelectedMember(id);
        setSheet("deleteMember");
      }),
    },
    cup: { cup: pendingCupChanges.reduce((cup, change) => {
      try {
        return change(cup);
      } catch {
        return cup;
      }
    }, data.cup ?? EMPTY_CUP), canEdit, onSave: saveCup, onGameChange: updateCupGame, gameSavePending: pendingCupChanges.length > 0 },
  };

  if (matchId && !isAdmin) {
    return (
      <ClubPageContext.Provider value={pages}>
        <main className="public-scoreboard min-h-dvh bg-[#0c3874] text-white">
          {ready ? children : <p role="status" className="grid min-h-dvh place-items-center p-4">Memuat skor…</p>}
        </main>
      </ClubPageContext.Provider>
    );
  }

  return (
    <div className="app-shell flex min-h-dvh flex-col bg-white">
      <SiteHeader
        key={pathname}
        pathname={pathname}
        onInstall={() => setSheet("install")}
        isAdmin={canEdit}
        onAdmin={() => isAdmin ? logoutAdmin() : requireAdmin(() => setSheet(null))}
      />
      <ClubPageContext.Provider value={pages}>
        <main className={`club-content mx-auto w-full flex-1 text-slate-900 ${pathname === "/" ? "" : "max-w-[1280px] px-5 py-9 sm:px-8 sm:py-14"}`}>
          {ready || pathname === "/" || sessionId ? children : <p role="status" className="py-8 text-sm text-slate-600">Memuat data klub…</p>}
        </main>
      </ClubPageContext.Provider>
      <SiteFooter />
      {toast && (
        <div role="status" className="app-toast fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 w-max max-w-[90vw] rounded-xl bg-slate-900 text-center px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
      <CreateSessionScreen
        open={sheet === "session"}
        form={sessionForm}
        setForm={setSessionForm}
        members={data.members}
        error={error}
        onClose={() => setSheet(null)}
        onSave={saveSession}
        onAddMember={addMemberToSession}
      />
      <MemberFormSheet
        open={sheet === "member"}
        form={memberForm}
        setForm={setMemberForm}
        error={error}
        onClose={() => setSheet(null)}
        onSave={saveMemberForm}
      />
      <ExpenseFormSheet
        open={sheet === "expense"}
        form={expenseForm}
        setForm={setExpenseForm}
        error={error}
        onClose={() => setSheet(expenseForm.id ? "expenseDetail" : null)}
        onSave={saveExpenseForm}
      />
      {activeExpense && (
        <ExpenseDetailSheet
          open={sheet === "expenseDetail"}
          expense={activeExpense}
          canEdit={isAdmin}
          onClose={() => setSheet(null)}
          onEdit={() => requireAdmin(() => openExpense(activeExpense))}
          onDelete={() => requireAdmin(removeExpense)}
        />
      )}{" "}
      {activeSession && (
        <DeleteParticipantSheet
          open={sheet === "deleteParticipant"}
          member={data.members.find((m) => m.id === paymentForm.memberId)}
          blocked={false}
          onClose={() => setSheet("payment")}
          onDelete={removeParticipant}
        />
      )}{" "}
      {activeSession && (
        <DeleteSessionSheet
          open={sheet === "deleteSession"}
          blocked={sessionHasPayments(data, activeSession.id)}
          onClose={() => setSheet(null)}
          onDelete={removeSession}
        />
      )}{" "}
      {activeSession && (
        <ParticipantPickerScreen
          key={`${activeSession.id}-${sheet}`}
          open={sheet === "participants"}
          data={data}
          session={activeSession}
          error={error}
          onClose={() => setSheet(null)}
          onSave={saveParticipants}
          onAddMember={addMember}
        />
      )}{" "}
      {activeMember && (
        <DeleteMemberSheet
          open={sheet === "deleteMember"}
          member={activeMember}
          onClose={() => setSheet(null)}
          onDelete={removeMember}
        />
      )}
      <InstallAppSheet
        open={sheet === "install"}
        onClose={() => setSheet(null)}
        onToast={setToast}
      />
      <AdminLoginSheet
        open={sheet === "adminLogin"}
        onClose={() => {
          pendingAdminActionRef.current = null;
          setSheet(null);
        }}
        onLogin={loginAdmin}
      />
    </div>
  );
}
