import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | BlueIce Bill Generator",
  description: "Generate bulk monthly invoices or download per-person bills from your BlueIce dashboard.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
