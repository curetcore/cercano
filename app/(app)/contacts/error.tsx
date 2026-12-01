"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function ContactsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="No pudimos cargar tus contactos" error={error} reset={reset} />;
}
