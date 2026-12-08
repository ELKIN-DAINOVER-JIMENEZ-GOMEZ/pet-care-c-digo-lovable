import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { ProviderShell } from "@/components/petcare/Shells";
import { useUserProfile } from "@/lib/petcare-session";

export const Route = createFileRoute("/proveedor/perfil")({
  head: () => ({
    meta: [
      { title: "Mi Perfil - Proveedor — PetCare" },
      { name: "description", content: "Consulta el estado de verificación y los datos de tu negocio en PetCare." },
      { property: "og:title", content: "Mi Perfil - Proveedor — PetCare" },
      { property: "og:description", content: "Perfil verificado de proveedor en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProviderProfilePage,
});

function ProviderProfilePage() {
  const profile = useUserProfile("proveedor");

  return (
    <ProviderShell activeTab="perfil">
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-script text-3xl text-foreground">Mi Perfil - Proveedor</h1>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3.5 py-2 text-xs font-bold text-destructive transition-colors hover:bg-destructive/10"
          >
            Cerrar sesión
            <LogOut className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-xl border-2 border-primary bg-card p-5 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold text-foreground">Estado de cuenta:</span>
            <span className="rounded-full bg-pet-mint px-3 py-0.5 text-xs font-bold text-pet-mint-foreground">
              Verificado
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">
            Tus servicios están visibles para los clientes en PetCare.
          </p>
        </div>

        <section className="max-w-lg space-y-4">
          <h2 className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
            Datos de proveedor
          </h2>
          <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-xs">
            <div>
              <p className="text-base font-extrabold text-foreground">{profile.name}</p>
              <p className="text-xs text-muted-foreground">Proveedor verificado</p>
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
      </div>
    </ProviderShell>
  );
}