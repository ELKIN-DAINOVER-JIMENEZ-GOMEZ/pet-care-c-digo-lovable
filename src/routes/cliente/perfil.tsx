import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LogOut, PawPrint } from "lucide-react";
import { ClientShell } from "@/components/petcare/Shells";
import { petsQueryOptions } from "@/lib/petcare-api";
import { useUserProfile } from "@/lib/petcare-session";

export const Route = createFileRoute("/cliente/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil — PetCare" },
      { name: "description", content: "Consulta tus datos personales y el resumen de tus mascotas en PetCare." },
      { property: "og:title", content: "Mi perfil — PetCare" },
      { property: "og:description", content: "Perfil de cliente en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(petsQueryOptions),
  errorComponent: ({ error }) => (
    <ClientShell activeTab="perfil">
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando perfil: {error instanceof Error ? error.message : String(error)}
      </p>
    </ClientShell>
  ),
  notFoundComponent: () => (
    <ClientShell activeTab="perfil">
      <p className="text-sm text-muted-foreground">Perfil no disponible.</p>
    </ClientShell>
  ),
  component: ClientProfilePage,
});

function ClientProfilePage() {
  const profile = useUserProfile("cliente");
  const { data: pets } = useSuspenseQuery(petsQueryOptions);

  return (
    <ClientShell activeTab="perfil">
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <h1 className="font-script text-3xl text-foreground">Mi perfil</h1>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">
              Información personal y resumen de tus mascotas
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3.5 py-2 text-xs font-bold text-destructive transition-colors hover:bg-destructive/10"
          >
            Cerrar sesión
            <LogOut className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <section className="space-y-4">
            <h2 className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
              Datos personales
            </h2>
            <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-xs">
              <div>
                <p className="text-base font-extrabold text-foreground">{profile.name}</p>
                <p className="text-xs text-muted-foreground">Cliente verificado</p>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-[11px] font-bold text-muted-foreground">Correo electrónico</p>
                <p className="text-sm font-semibold text-foreground">{profile.email}</p>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-[11px] font-bold text-muted-foreground">Dirección</p>
                <p className="text-sm font-semibold text-foreground">{profile.address}</p>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-[11px] font-bold text-muted-foreground">Ciudad</p>
                <p className="text-sm font-semibold text-foreground">{profile.city}</p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
              Resumen de mascotas
            </h2>
            <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                <PawPrint className="h-4 w-4 text-primary" />
                {pets.length} {pets.length === 1 ? "mascota registrada" : "mascotas registradas"}
              </div>

              <ul className="divide-y divide-border">
                {pets.map((pet) => (
                  <li key={pet.id} className="py-2.5">
                    <p className="text-sm font-bold text-foreground">{pet.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {pet.species} · {pet.breed}
                    </p>
                  </li>
                ))}
              </ul>

              <Link
                to="/cliente/mascotas"
                className="inline-block rounded-lg bg-pet-teal-blue px-4 py-2 text-xs font-bold text-pet-teal-blue-foreground transition-opacity hover:opacity-90"
              >
                Ver mascotas
              </Link>
            </div>
          </section>
        </div>
      </div>
    </ClientShell>
  );
}