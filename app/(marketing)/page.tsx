import { BellAlertIcon, FunnelIcon, UsersIcon } from "@heroicons/react/24/outline";
import { ButtonLink } from "@/components/ui/button";

const features = [
  {
    name: "Todos en un solo lugar",
    description: "Los contactos y las empresas donde trabajan, con cada nota, llamada y reunión en su página.",
    icon: UsersIcon,
  },
  {
    name: "Un embudo que se entiende de un vistazo",
    description: "Los negocios pasan de Prospecto a Ganado en un tablero sencillo, con el valor abierto de cada etapa arriba.",
    icon: FunnelIcon,
  },
  {
    name: "Seguimientos que no se escapan",
    description: "Pon un recordatorio en cualquier contacto o negocio. Cercano te escribe la mañana en que vence.",
    icon: BellAlertIcon,
  },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-20 text-center lg:py-28">
        <h1 className="text-4xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-5xl">
          El CRM para equipos demasiado pequeños para un CRM
        </h1>
        <p className="max-w-xl text-lg/8 text-pretty text-zinc-600">
          Cercano guarda tus contactos, negocios y seguimientos en un solo lugar, sin configuraciones. Entra con
          Google y en un minuto estás trabajando.
        </p>
        <div className="flex gap-3">
          <ButtonLink href="/sign-in">Empieza tu prueba de 14 días</ButtonLink>
          <ButtonLink href="/pricing" variant="secondary">
            Ver precios
          </ButtonLink>
        </div>
      </section>
      <section className="bg-zinc-50">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-3 lg:px-8">
          {features.map((feature) => (
            <div key={feature.name} className="flex flex-col gap-3">
              <feature.icon className="size-6 text-brand-600" aria-hidden="true" />
              <h2 className="text-base font-semibold text-zinc-900">{feature.name}</h2>
              <p className="text-sm/6 text-zinc-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
