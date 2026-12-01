"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function RemindersError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="No pudimos cargar tus recordatorios" error={error} reset={reset} />;
}
