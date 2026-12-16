import { useCallback, useEffect, useState } from "react";

export function useRateLimitCountdown(storageKey: string) {
  const [expiresAt, setExpiresAt] = useState(() => {
    const saved = Number(sessionStorage.getItem(storageKey));

    return saved > Date.now() ? saved : 0;
  });

  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)),
  );

  const startCountdown = useCallback(
    (seconds: number) => {
      if (!Number.isFinite(seconds) || seconds <= 0) return;

      const expiry = Date.now() + seconds * 1000;

      sessionStorage.setItem(storageKey, String(expiry));
      setExpiresAt(expiry);
      setRemainingSeconds(seconds);
    },
    [storageKey],
  );

  useEffect(() => {
    if (!expiresAt) return;

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil((expiresAt - Date.now()) / 1000),
      );

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        sessionStorage.removeItem(storageKey);
        setExpiresAt(0);
      }
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [expiresAt, storageKey]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return {
    remainingSeconds,
    isRateLimited: remainingSeconds > 0,
    startCountdown,
    formattedTime: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
  };
}