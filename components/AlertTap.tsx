import { useLastNotificationResponse } from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect } from "react";

import { useSession } from "@/lib/useSession";

/** Toucher une alerte ouvre l'espace admin, même si l'appli était fermée. */
export function AlertTap() {
  const response = useLastNotificationResponse();
  const { user } = useSession();
  const router = useRouter();
  const id = response?.notification.request.identifier;
  const isAdmin = !!user?.is_admin;
  useEffect(() => {
    if (id && isAdmin) router.push("/admin");
  }, [id, isAdmin, router]);
  return null;
}
