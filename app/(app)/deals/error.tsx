"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function DealsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="No pudimos cargar el embudo" error={error} reset={reset} />;
}
