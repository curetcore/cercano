"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function CompaniesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState title="No pudimos cargar tus empresas" error={error} reset={reset} />;
}
