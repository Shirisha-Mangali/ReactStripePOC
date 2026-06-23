import { useAppSelector } from "../store/hooks";
import type { Module } from "../types/module";
import type { Test } from "../types/test";

/**
 * Central access-control hook.
 *
 * All components that need to know "can this user access X" use this hook.
 * When Phase 7 adds real payment verification, only this file changes —
 * not every component that renders a lock icon.
 */
export function useModuleAccess(module: Module) {
  const unlockedModuleIds = useAppSelector(
    (s) => s.payment.unlockedModuleIds
  );

  const isUnlocked =
    module.status !== "premium" ||
    unlockedModuleIds.includes(module.id);

  return { isUnlocked };
}

export function useTestAccess(test: Pick<Test, "isPremium" | "moduleId">) {
  const unlockedModuleIds = useAppSelector(
    (s) => s.payment.unlockedModuleIds
  );

  // A premium test is accessible if the parent module is unlocked
  const isUnlocked =
    !test.isPremium ||
    unlockedModuleIds.includes(test.moduleId);

  return { isUnlocked };
}