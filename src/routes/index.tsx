import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/petcare/Shells";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PetCare — Inicia sesión" },
      { name: "description", content: "Elige tu tipo de acceso en PetCare: Cliente o Proveedor de servicios para mascotas." },
      { property: "og:title", content: "PetCare — Inicia sesión" },
      { property: "og:description", content: "Todo su cuidado. Un solo lugar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoleSelectPage,
});

function RoleSelectPage() {
  return (
    <AuthShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-foreground">Inicia sesión</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ¿Aún no tienes cuenta?{" "}
            <Link to="/registro" className="font-bold text-primary hover:underline">
              Regístrate aquí
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Link
            to="/login/cliente"
            className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-pet-sky hover:shadow-md"
          >
            <span className="text-5xl transition-transform group-hover:scale-105" aria-hidden="true">
              🐕
            </span>
            <span className="w-full rounded-lg bg-pet-sky px-4 py-2 text-center text-sm font-bold text-pet-sky-foreground transition-opacity group-hover:opacity-90">
              Cliente
            </span>
          </Link>

          <Link
            to="/login/proveedor"
            className="group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 shadow-xs transition-all hover:border-pet-teal-blue hover:shadow-md"
          >
            <span className="text-5xl transition-transform group-hover:scale-105" aria-hidden="true">
              📦
            </span>
            <span className="w-full rounded-lg bg-pet-teal-blue px-4 py-2 text-center text-sm font-bold text-pet-teal-blue-foreground transition-opacity group-hover:opacity-90">
              Proveedor
            </span>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
