import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { ClientShell } from "@/components/petcare/Shells";
import { ServiceIcon } from "@/components/petcare/BrandLogo";
import { PetCareModal } from "@/components/petcare/PetCareModal";
import {
  CATEGORY_META,
  servicesQueryOptions,
  type ServiceCategory,
} from "@/lib/petcare-api";

const VALID_CATEGORIES: ServiceCategory[] = [
  "todos",
  "veterinarias",
  "farmacias",
  "tiendas",
  "peluqueria",
  "otros",
];

export const Route = createFileRoute("/cliente/buscar")({
  validateSearch: (search: Record<string, unknown>) => {
    const rawCat = typeof search["categoria"] === "string" ? search["categoria"] : "todos";
    const categoria = (VALID_CATEGORIES as string[]).includes(rawCat)
      ? (rawCat as ServiceCategory)
      : "todos";
    const q = typeof search["q"] === "string" ? search["q"] : "";
    return { categoria, q };
  },
  head: () => ({
    meta: [
      { title: "Resultados cerca de ti — PetCare" },
      { name: "description", content: "Filtra y reserva veterinarias, farmacias, tiendas y peluquerías verificadas para tu mascota." },
      { property: "og:title", content: "Resultados cerca de ti — PetCare" },
      { property: "og:description", content: "Encuentra servicios de cuidado para mascotas en tu zona." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQueryOptions),
  errorComponent: ({ error }) => (
    <ClientShell activeTab="buscar">
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando resultados: {error instanceof Error ? error.message : String(error)}
      </p>
    </ClientShell>
  ),
  notFoundComponent: () => (
    <ClientShell activeTab="buscar">
      <p className="text-sm text-muted-foreground">No se encontraron servicios.</p>
    </ClientShell>
  ),
  component: ClientSearchPage,
});

function ClientSearchPage() {
  const { categoria, q } = Route.useSearch();
  const navigate = useNavigate({ from: "/cliente/buscar" });
  const { data: services } = useSuspenseQuery(servicesQueryOptions);

  const [only24h, setOnly24h] = useState(false);
  const [onlyHome, setOnlyHome] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [petType, setPetType] = useState<"todos" | "perro" | "gato">("todos");
  const [priceRange, setPriceRange] = useState<"todos" | "bajo" | "medio" | "alto">("todos");
  const [storeModalService, setStoreModalService] = useState<string | null>(null);

  const filtered = services.filter((s) => {
    if (!s.is_active) return false;
    if (categoria !== "todos" && s.category !== categoria) return false;
    if (q.trim()) {
      const term = q.trim().toLowerCase();
      const hay = `${s.name} ${s.description} ${s.provider_name}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    if (only24h && !s.is_24h) return false;
    if (onlyHome && !s.is_home_service) return false;
    if (onlyVerified && !s.is_verified) return false;
    if (petType !== "todos" && !s.pet_types.includes(petType)) return false;
    if (priceRange === "bajo" && s.price > 50000) return false;
    if (priceRange === "medio" && (s.price <= 50000 || s.price > 90000)) return false;
    if (priceRange === "alto" && s.price <= 90000) return false;
    return true;
  });

  function setCategory(next: ServiceCategory) {
    void navigate({ search: (prev) => ({ ...prev, categoria: next }) });
  }

  return (
    <ClientShell activeTab="buscar">
      <div className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-script text-3xl text-foreground">Resultados cerca de ti</h1>
          {q ? (
            <button
              type="button"
              onClick={() => void navigate({ search: (prev) => ({ ...prev, q: "" }) })}
              className="text-xs font-bold text-primary hover:underline"
            >
              Búsqueda: “{q}” (limpiar)
            </button>
          ) : null}
        </div>

        {/* Category pills matching exact prototype colors */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory("todos")}
            className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-all ${
              categoria === "todos"
                ? "bg-pet-mint text-pet-mint-foreground ring-2 ring-primary/40"
                : "border border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            Todos
          </button>
          {(Object.keys(CATEGORY_META) as Exclude<ServiceCategory, "todos">[]).map((key) => {
            const meta = CATEGORY_META[key];
            const isActive = categoria === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition-all ${
                  isActive
                    ? `${meta.pillClass} ring-2 ring-primary/40`
                    : "border border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                <span aria-hidden="true">{meta.emoji}</span>
                {meta.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
          {/* Left sidebar filters */}
          <aside className="h-fit space-y-5 rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-extrabold text-foreground">Filtros</h2>

            <div className="space-y-2.5 text-xs font-semibold text-foreground">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={only24h}
                  onChange={(e) => setOnly24h(e.target.checked)}
                  className="accent-primary"
                />
                Atención 24/7
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={onlyHome}
                  onChange={(e) => setOnlyHome(e.target.checked)}
                  className="accent-primary"
                />
                Servicio a domicilio
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => setOnlyVerified(e.target.checked)}
                  className="accent-primary"
                />
                Sólo verificados
              </label>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="filter-pet" className="block text-xs font-bold text-muted-foreground">
                Tipo de mascota
              </label>
              <select
                id="filter-pet"
                value={petType}
                onChange={(e) => setPetType(e.target.value as "todos" | "perro" | "gato")}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold outline-none focus:border-primary"
              >
                <option value="todos">Todas</option>
                <option value="perro">Perros</option>
                <option value="gato">Gatos</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="filter-price" className="block text-xs font-bold text-muted-foreground">
                Rango de precios
              </label>
              <select
                id="filter-price"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as "todos" | "bajo" | "medio" | "alto")}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold outline-none focus:border-primary"
              >
                <option value="todos">Cualquier precio</option>
                <option value="bajo">Hasta $50.000</option>
                <option value="medio">$50.001 – $90.000</option>
                <option value="alto">Más de $90.000</option>
              </select>
            </div>
          </aside>

          {/* Right persistent services list */}
          <section className="space-y-3">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-8 text-center">
                <p className="text-sm font-bold text-foreground">
                  No encontramos servicios con esos filtros.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOnly24h(false);
                    setOnlyHome(false);
                    setOnlyVerified(false);
                    setPetType("todos");
                    setPriceRange("todos");
                    void navigate({ search: { categoria: "todos", q: "" } });
                  }}
                  className="mt-3 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                >
                  Ver todos los servicios
                </button>
              </div>
            ) : (
              filtered.map((service) => (
                <article
                  key={service.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-xs transition-shadow hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-muted">
                      <ServiceIcon iconKey={service.icon_key} className="text-3xl" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-foreground">{service.name}</h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <span className="inline-flex items-center gap-0.5 font-bold text-primary">
                          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
                          {service.rating.toFixed(1)}
                        </span>
                        <span>({service.review_count} reseñas)</span>
                        <span>·</span>
                        <span>A {service.distance_km} km</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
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
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    {service.action_type === "tienda" ? (
                      <button
                        type="button"
                        onClick={() => setStoreModalService(service.name)}
                        className="rounded-lg bg-pet-teal-blue px-5 py-2 text-xs font-bold text-pet-teal-blue-foreground transition-opacity hover:opacity-90"
                      >
                        Ver Tienda
                      </button>
                    ) : (
                      <Link
                        to="/cliente/reservar/$serviceId"
                        params={{ serviceId: service.id }}
                        className="rounded-lg bg-pet-teal-blue px-5 py-2 text-xs font-bold text-pet-teal-blue-foreground transition-opacity hover:opacity-90"
                      >
                        Reservar
                      </Link>
                    )}
                    <span className="text-xs font-extrabold text-foreground">
                      {service.price_label}
                    </span>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      </div>

      <PetCareModal
        open={storeModalService !== null}
        message={
          storeModalService
            ? `Accediendo a la tienda ${storeModalService}`
            : "Accediendo a la tienda"
        }
        buttonLabel="Aceptar"
        onConfirm={() => setStoreModalService(null)}
      />
    </ClientShell>
  );
}