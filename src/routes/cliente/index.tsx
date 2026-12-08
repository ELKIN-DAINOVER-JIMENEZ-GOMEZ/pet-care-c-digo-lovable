import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, Search, Star } from "lucide-react";
import { ClientShell } from "@/components/petcare/Shells";
import { ServiceIcon } from "@/components/petcare/BrandLogo";
import {
  CATEGORY_META,
  servicesQueryOptions,
  type ServiceCategory,
} from "@/lib/petcare-api";
import { useUserProfile } from "@/lib/petcare-session";

export const Route = createFileRoute("/cliente/")({
  head: () => ({
    meta: [
      { title: "Inicio Cliente — PetCare" },
      { name: "description", content: "Explora veterinarias, peluquerías, farmacias y tiendas verificadas cerca de ti en PetCare." },
      { property: "og:title", content: "Inicio Cliente — PetCare" },
      { property: "og:description", content: "Encuentra los mejores servicios para tu mascota cerca de ti." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQueryOptions),
  errorComponent: ({ error }) => (
    <ClientShell activeTab="inicio">
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando servicios: {error instanceof Error ? error.message : String(error)}
      </p>
    </ClientShell>
  ),
  notFoundComponent: () => (
    <ClientShell activeTab="inicio">
      <p className="text-sm text-muted-foreground">No se encontraron servicios.</p>
    </ClientShell>
  ),
  component: ClientHomePage,
});

const CATEGORY_KEYS: Exclude<ServiceCategory, "todos">[] = [
  "veterinarias",
  "farmacias",
  "tiendas",
  "peluqueria",
  "otros",
];

function ClientHomePage() {
  const navigate = useNavigate();
  const profile = useUserProfile("cliente");
  const { data: services } = useSuspenseQuery(servicesQueryOptions);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(profile.city || "Bogotá, Colombia");

  const firstName = profile.name.split(" ")[0] ?? "Laura";
  const activeServices = services.filter((s) => s.is_active);
  const popularServices = activeServices.filter((s) => s.is_popular).slice(0, 3);
  const shownPopular = popularServices.length > 0 ? popularServices : activeServices.slice(0, 3);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    void navigate({
      to: "/cliente/buscar",
      search: { categoria: "todos", q: query.trim() },
    });
  }

  return (
    <ClientShell activeTab="inicio">
      <div className="space-y-8">
        <section className="space-y-4">
          <h1 className="font-script text-3xl text-foreground sm:text-4xl">
            Hola, {firstName} 👋
          </h1>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar servicio o negocio..."
                aria-label="Buscar servicio o negocio"
                className="w-full rounded-lg border border-input bg-background py-2.5 pr-3 pl-9 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="relative sm:w-56">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Ciudad"
                className="w-full rounded-lg border border-input bg-background py-2.5 pr-3 pl-9 text-sm outline-none focus:border-primary"
              >
                <option value="Bogotá, Colombia">Bogotá, Colombia</option>
                <option value="Medellín, Colombia">Medellín, Colombia</option>
                <option value="Cali, Colombia">Cali, Colombia</option>
              </select>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Buscar servicios
            </button>
          </form>
        </section>

        <section aria-label="Categorías">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {CATEGORY_KEYS.map((key) => {
              const meta = CATEGORY_META[key];
              return (
                <Link
                  key={key}
                  to="/cliente/buscar"
                  search={{ categoria: key, q: "" }}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-4 text-center shadow-xs transition-all hover:border-primary hover:shadow-sm"
                >
                  <span className="text-3xl" aria-hidden="true">
                    {meta.emoji}
                  </span>
                  <span className="text-sm font-bold text-foreground">{meta.label}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-script text-2xl text-foreground">
            Servicios populares cerca de ti
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {shownPopular.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <ServiceIcon iconKey={service.icon_key} className="text-2xl" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-foreground">{service.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-primary">
                        <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                        {service.rating.toFixed(1)} · {service.distance_km} km
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">
                    {service.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {service.is_verified ? (
                      <span className="rounded-full bg-pet-mint px-2.5 py-0.5 text-[11px] font-bold text-pet-mint-foreground">
                        Verificado
                      </span>
                    ) : null}
                    {service.is_home_service ? (
                      <span className="rounded-full bg-pet-sky px-2.5 py-0.5 text-[11px] font-bold text-pet-sky-foreground">
                        A domicilio
                      </span>
                    ) : null}
                    {service.is_24h ? (
                      <span className="rounded-full bg-pet-amber px-2.5 py-0.5 text-[11px] font-bold text-pet-amber-foreground">
                        24 Horas
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs font-extrabold text-foreground">{service.price_label}</span>
                  <Link
                    to="/cliente/reservar/$serviceId"
                    params={{ serviceId: service.id }}
                    className="rounded-lg bg-pet-teal-blue px-3.5 py-1.5 text-xs font-bold text-pet-teal-blue-foreground transition-opacity hover:opacity-90"
                  >
                    Reservar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ClientShell>
  );
}