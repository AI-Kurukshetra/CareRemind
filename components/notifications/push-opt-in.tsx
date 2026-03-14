"use client";

import { useEffect, useState } from "react";
import { BellRing, Smartphone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

export function PushOptIn() {
  const [status, setStatus] = useState<
    "checking" | "ready" | "subscribed" | "unsupported" | "blocked" | "error"
  >("checking");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      setStatus("unsupported");
      return;
    }

    navigator.serviceWorker
      .register("/sw.js")
      .then(async (registration) => {
        const subscription = await registration.pushManager.getSubscription();

        if (Notification.permission === "denied") {
          setStatus("blocked");
        } else if (subscription) {
          setStatus("subscribed");
        } else {
          setStatus("ready");
        }
      })
      .catch(() => setStatus("error"));
  }, []);

  async function subscribe() {
    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

    if (!vapidKey) {
      setStatus("error");
      return;
    }

    setBusy(true);

    try {
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        setStatus("blocked");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey)
      });

      const response = await fetch("/api/notifications/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(subscription)
      });

      if (!response.ok) {
        throw new Error("Subscription failed");
      }

      setStatus("subscribed");
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-pine" />
              <p className="text-base font-semibold text-ink">
                Browser push notifications
              </p>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink/70">
              Enable web push for real-time medication reminders on mobile and
              desktop browsers.
            </p>
          </div>
          <Badge
            tone={
              status === "subscribed"
                ? "success"
                : status === "ready"
                  ? "info"
                  : status === "blocked" || status === "error"
                    ? "danger"
                    : "warning"
            }
          >
            {status}
          </Badge>
        </div>
        <div className="rounded-[24px] bg-mist p-4 text-sm text-ink/70">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Smartphone className="h-4 w-4 text-gold" />
            Mobile-first delivery
          </div>
          <p className="mt-2 leading-6">
            SMS remains the fallback channel, while web push gives the fastest
            browser delivery for due reminders and caregiver alerts.
          </p>
        </div>
        <Button
          disabled={busy || status === "subscribed" || status === "unsupported"}
          onClick={subscribe}
        >
          {status === "subscribed"
            ? "Push enabled"
            : busy
              ? "Enabling..."
              : "Enable push"}
        </Button>
      </CardContent>
    </Card>
  );
}
