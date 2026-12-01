import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">No encontramos esa página</h1>
      <p className="text-sm text-zinc-600">Puede que la hayan borrado o que el enlace esté mal.</p>
      <Link href="/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
        Volver a tu panel
      </Link>
    </main>
  );
}
