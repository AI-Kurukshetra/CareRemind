import Link from "next/link";
import { HeartHandshake, Pill } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-6xl gap-6 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:px-8">
      <Card className="w-full overflow-hidden">
        <CardHeader className="border-b border-ink/8 bg-gradient-to-r from-gold/20 via-white to-sage/30">
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">Create account</CardTitle>
              <p className="mt-2 text-sm text-ink/70">
                Start with a patient profile and expand into caregiver and admin
                workflows later.
              </p>
            </div>
            <Badge tone="info">Patient starter</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6 sm:p-8">
          <form
            className="space-y-4"
            action="/api/auth/register"
            method="post"
          >
            <Input name="fullName" placeholder="Full name" type="text" />
            <Input name="phone" placeholder="Phone" type="text" />
            <Input name="email" placeholder="Email" type="email" />
            <Input name="password" placeholder="Password" type="password" />
            <input name="timezone" type="hidden" value="UTC" />
            <input name="role" type="hidden" value="PATIENT" />
            <Button className="h-12 w-full">
              Register
            </Button>
          </form>
          <p className="mt-5 text-sm text-ink/65">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-pine">
              Login here
            </Link>
          </p>
        </CardContent>
      </Card>
      <div className="rounded-[34px] border border-white/80 bg-ink p-6 text-white shadow-panel lg:p-10">
        <Badge className="bg-white/10 text-white" tone="neutral">
          Onboarding flow
        </Badge>
        <h1 className="mt-5 font-display text-4xl">Built for families first.</h1>
        <p className="mt-3 text-sm leading-7 text-white/75">
          The mobile-first onboarding keeps the first session short: create the
          profile, add medicines, then invite caregivers only when needed.
        </p>
        <div className="mt-8 space-y-4">
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <Pill className="h-5 w-5 text-gold" />
              <p className="font-semibold">Medicine plan setup</p>
            </div>
            <p className="mt-2 text-sm leading-6 text-white/70">
              Capture dosage, schedule cadence, and instructions without exposing
              advanced options too early.
            </p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-3">
              <HeartHandshake className="h-5 w-5 text-gold" />
              <p className="font-semibold">Caregiver linking</p>
            </div>
            <p className="mt-2 text-sm leading-6 text-white/70">
              Add caregiver access after the patient profile is ready, keeping the
              initial signup low-friction on mobile.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
