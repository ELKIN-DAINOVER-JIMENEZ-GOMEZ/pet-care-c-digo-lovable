import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AuthShell } from "@/components/petcare/Shells";
import { PetCareModal } from "@/components/petcare/PetCareModal";

export const Route = createFileRoute("/recuperar")({
  head: () => ({
    meta: [
      { title: "Recuperar Contraseña — PetCare" },
      { name: "description", content: "Recupera el acceso a tu cuenta de cliente o proveedor en PetCare." },
      { property: "og:title", content: "Recuperar Contraseña — PetCare" },
      { property: "og:description", content: "Restablece tu contraseña de PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RecuperarPage,
});

function RecuperarPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<"cliente" | "proveedor">("cliente");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    setError("");
    setModalOpen(true);
  }

  return (
    <AuthShell backTo="/">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="font-script text-3xl text-foreground">Recuperar Contraseña</h1>

        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
            <input
              type="radio"
              name="recover-role"
              checked={role === "cliente"}
              onChange={() => setRole("cliente")}
              className="accent-primary"
            />
            Soy cliente
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
            <input
              type="radio"
              name="recover-role"
              checked={role === "proveedor"}
              onChange={() => setRole("proveedor")}
              className="accent-primary"
            />
            Soy proveedor
          </label>
        </div>

        <div>
          <label htmlFor="recover-email" className="mb-1 block text-xs font-bold text-muted-foreground">
            Correo
          </label>
          <input
            id="recover-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}

        <button
          type="submit"
          className="rounded-lg bg-pet-mint px-6 py-2.5 text-sm font-bold text-pet-mint-foreground shadow-xs transition-opacity hover:opacity-90"
        >
          Recuperar
        </button>
      </form>

      <PetCareModal
        open={modalOpen}
        message="Se envió el mensaje de recuperación"
        buttonLabel="Aceptar"
        onConfirm={() => {
          setModalOpen(false);
          void navigate({ to: role === "cliente" ? "/login/cliente" : "/login/proveedor" });
        }}
      />
    </AuthShell>
  );
}