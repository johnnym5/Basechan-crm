"use client";

// AddCounselorModal is no longer needed as counselors are sourced directly
// from useUserStore. This file re-exports a no-op to avoid stale imports.
// To add counselors, open Settings → User Management and assign the Counselor role.

export function AddCounselorModal(_props: { isOpen: boolean; onClose: () => void }) {
  return null;
}
