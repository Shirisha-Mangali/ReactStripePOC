import { useEffect, useRef, useState } from "react";

interface UseTimerOptions {
  durationSeconds: number;
  onExpire: () => void;
}

interface UseTimerReturn {
  secondsRemaining: number;
  isExpired: boolean;
  formattedTime: string; // "MM:SS"
  percentRemaining: number; // 0–100, for progress bar
}

export function useTimer({ durationSeconds, onExpire }: UseTimerOptions): UseTimerReturn {
  const [secondsRemaining, setSecondsRemaining] = useState(durationSeconds);
  const onExpireRef = useRef(onExpire);

  // Keep the callback ref current without resetting the timer
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (secondsRemaining <= 0) {
      onExpireRef.current();
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onExpireRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount — timer is initialized with durationSeconds

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const percentRemaining = (secondsRemaining / durationSeconds) * 100;

  return {
    secondsRemaining,
    isExpired: secondsRemaining === 0,
    formattedTime,
    percentRemaining,
  };
}