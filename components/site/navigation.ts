export const clubName = "RRS Badminton Club";

export const clubPages = {
  Beranda: "/",
  Jadwal: "/latihan",
  Keuangan: "/keuangan",
  Anggota: "/anggota",
  QRIS: "/keuangan#qris",
  "About Cup": "/about-cup",
} as const;

export type ClubPage = keyof typeof clubPages;

export const trainingDetailHref = (id: string) => `${clubPages.Jadwal}/${encodeURIComponent(id)}`;

export const cupGameHref = (id: string) => `${clubPages["About Cup"]}/game/${encodeURIComponent(id)}`;
