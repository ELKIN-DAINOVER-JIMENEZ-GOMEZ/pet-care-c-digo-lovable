import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { ProviderShell } from "@/components/petcare/Shells";
import {
  bookingsQueryOptions,
  servicesQueryOptions,
  updateBookingStatus,
} from "@/lib/petcare-api";

export const Route = createFileRoute("/proveedor/")({
  head: () => ({
    meta: [
      { title: "Panel del proveedor — PetCare" },
      { name: "description", content: "Gestiona solicitudes por confirmar y servicios del día en PetCare." },
      { property: "og:title", content: "Panel del proveedor — PetCare" },
      { property: "og:description", content: "Administra reservas de clientes desde el panel de proveedor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(bookingsQueryOptions),
      context.queryClient.ensureQueryData(servicesQueryOptions),
    ]);
  },
  errorComponent: ({ error }) => (
    <ProviderShell activeTab="solicitudes">
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando el panel: {error instanceof Error ? error.message : String(error)}
      </p>
    </ProviderShell>
  ),
  notFoundComponent: () => (
    <ProviderShell activeTab="solicitudes">
      <p className="text-sm text-muted-foreground">Panel no disponible.</p>
    </ProviderShell>
  ),
  component: ProviderDashboardPage,
});

function ProviderDashboardPage() {
  const queryClient = useQueryClient();
  const { data: bookings } = useSuspenseQuery(bookingsQueryOptions);
  const { data: services } = useSuspenseQuery(servicesQueryOptions);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "accepted" | "rejected" }) =>
      updateBookingStatus(id, status),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["petcare", "bookings"] });
      toast.success(
        updated.status === "accepted"
          ? "Solicitud aceptada y agregada a servicios de hoy."
          : "Solicitud rechazada.",
      );
    },
  });

  const pending = bookings.filter((b) => b.status === "pending");
  const accepted = bookings.filter((b) => b.status === "accepted");
  const activeServiceCount = services.filter((s) => s.is_active).length;

  return (
    <ProviderShell activeTab="solicitudes">
      <div className="space-y-6">
        <h1 className="font-script text-3xl text-foreground">Panel del proveedor</h1>

        {/* 4 KPI Cards matching prototype */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <p className="text-2xl font-extrabold text-primary">{pending.length}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
              Solicitudes pendientes
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <p className="text-2xl font-extrabold text-foreground">{accepted.length}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
              Servicios confirmados
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <p className="flex items-center gap-1 text-2xl font-extrabold text-primary">
              4.8
              <Star className="h-5 w-5 fill-primary text-primary" />
            </p>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">Calificación</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <p className="text-2xl font-extrabold text-primary">{activeServiceCount}</p>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
              Servicios activos
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* Left: Solicitudes por confirmar */}
          <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="border-b border-border pb-3 text-sm font-extrabold text-foreground">
              Solicitudes por confirmar
            </h2>

            {pending.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No tienes solicitudes pendientes por confirmar.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {pending.map((req) => (
                  <li
                    key={req.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-foreground">{req.service_name}</p>
                      <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                        Cliente: {req.client_name} · {req.date_label} {req.time_slot}
                      </p>
                      {req.notes ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">{req.notes}</p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: req.id, status: "accepted" })}
                        className="rounded-lg bg-pet-mint px-4 py-1.5 text-xs font-bold text-pet-mint-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        Aceptar
                      </button>
                      <button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: req.id, status: "rejected" })}
                        className="rounded-lg bg-pet-teal-blue px-4 py-1.5 text-xs font-bold text-pet-teal-blue-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        Rechazar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Right: Servicios hoy */}
          <aside className="h-fit rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="border-b border-border pb-3 text-sm font-extrabold text-foreground">
              Servicios hoy
            </h2>
            {accepted.length === 0 ? (
              <p className="py-6 text-xs text-muted-foreground">
                Aún no hay servicios confirmados para hoy.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {accepted.map((item) => (
                  <li key={item.id} className="py-3">
                    <p className="text-sm font-bold text-foreground">{item.service_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.client_name} · {item.date_label} {item.time_slot}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </div>
    </ProviderShell>
  );
}