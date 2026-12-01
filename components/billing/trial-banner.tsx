import Link from "next/link";

export function TrialBanner({ isOwner }: { isOwner: boolean }) {
  return (
    <div className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
      Tu prueba gratis terminó.{" "}
      {isOwner ? (
        <Link href="/settings/billing" className="font-semibold underline">
          Elige un plan
        </Link>
      ) : (
        "Pídele a un dueño del espacio de trabajo que elija un plan"
      )}{" "}
      para seguir agregando contactos y compañeros más allá de los límites de la prueba.
    </div>
  );
}
