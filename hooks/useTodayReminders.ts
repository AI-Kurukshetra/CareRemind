"use client";

import { useEffect, useState } from "react";

export function useTodayReminders() {
  const [reminders, setReminders] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/reminders")
      .then((response) => response.json())
      .then((payload) => setReminders(payload.data))
      .finally(() => setLoading(false));
  }, []);

  return { reminders, loading };
}
