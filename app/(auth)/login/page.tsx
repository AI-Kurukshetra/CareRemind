import Link from "next/link";
import { LockKeyhole, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-6xl gap-6 px-4 py-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <div className="order-2 rounded-[34px] border border-white/80 bg-white/85 p-6 shadow-panel lg:order-1 lg:p-10">
        <Badge tone="success">Secure access</Badge>
        <h1 className="mt-5 font-display text-4xl text-ink">Sign in to the care loop.</h1>
        <p className="mt-3 text-sm leading-7 text-ink/70">
          Review today’s reminders, caregiver alerts, and medication history from
          a mobile-friendly dashboard.
        </p>
        <div className="mt-8 space-y-4">
          {[
            "One-thumb reminder actions for patients",
            "Shared caregiver visibility with status context",
            "Audit-ready medication logs and history"
          ].map((item) => (
            <div key={item} className="rounded-[22px] bg-mist px-4 py-4 text-sm text-ink/75">
              {item}
            </div>
          ))}
        </div>
      </div>
      <Card className="order-1 w-full overflow-hidden lg:order-2">
        <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-sage/30 via-white to-gold/20">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">Login</CardTitle>
              <p className="mt-2 text-sm text-ink/70">
                Continue as patient, caregiver, or operations user.
              </p>
            </div>
            <LockKeyhole className="h-6 w-6 text-pine" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-6 sm:p-8">
          <form className="space-y-4" action="/api/auth/login" method="post">
            <Input name="email" placeholder="Email" type="email" />
            <Input name="password" placeholder="Password" type="password" />
            <Button className="h-12 w-full">Sign in</Button>
          </form>
          <div className="rounded-[24px] bg-mist p-4 text-sm text-ink/70">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-pine" />
              Secure session
            </div>
            <p className="mt-2 leading-6">
              Authentication is cookie-based so the mobile web experience stays
              simple after login.
            </p>
          </div>
          <p className="text-sm text-ink/65">
            New to the platform?{" "}
            <Link href="/register" className="font-semibold text-pine">
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
