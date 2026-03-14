"use client";

import { useEffect, useState } from "react";

type CurrentUser = {
  id: string;
  name: string;
  email: string;
};

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users/profile")
      .then((response) => response.json())
      .then((payload) => setUser(payload.data))
      .finally(() => setLoading(false));
  }, []);

  return { user, loading };
}
