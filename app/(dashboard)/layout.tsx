import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children
}: {
  children: ReactNode;
}) {
  try {
    const session = await getCurrentUser();

    if (!session?.user) {
      redirect("/login");
    }
  } catch {
    redirect("/login");
  }

  return children;
}
