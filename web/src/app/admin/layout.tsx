import type { Metadata } from "next";

export const metadata: Metadata = { title: "Yönetim", robots: { index: false, follow: false } };

export default function AdminKok({ children }: { children: React.ReactNode }) {
  return <div className="admin">{children}</div>;
}
