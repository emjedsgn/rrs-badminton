import { redirect } from "next/navigation";
import { clubPages } from "@/components/site/navigation";

export default function QrisPage() {
  redirect(clubPages.QRIS);
}
