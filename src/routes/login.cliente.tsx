import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell } from "@/components/petcare/Shells";
import { saveProfile } from "@/lib/petcare-session";

export const Route = createFileRoute("/login/cliente")({
  head: () => ({
    meta: [
      { title: "Ingreso Cliente — PetCare" },
      { name: "description", content: "Inicia sesión como cliente en PetCare para reservar servicios para tus mascotas." },
      { property: "og:title", content: "Ingreso Cliente — PetCare" },
      { property: "og:description", content: "Accede a tu cuenta de cliente en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginClientePage,
});

function LoginClientePage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("laura.andrade@gmail.com");
  const [password, setPassword] = useState("••••••••");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Por favor ingresa tu correo y contraseña.");
      return;
    }
    setError("");
    saveProfile({ role: "cliente", email: email.trim() });
    void navigate({ to: "/cliente" });
  }

  return (
    <AuthShell backTo="/">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h1 className="font-script text-3xl text-foreground">Ingreso Cliente</h1>

        <div>
          <label htmlFor="cliente-email" className="mb-1 block text-xs font-bold text-muted-foreground">
            Correo
          </label>
          <input
            id="cliente-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label htmlFor="cliente-pass" className="mb-1 block text-xs font-bold text-muted-foreground">
            Contraseña
          </label>
          <input
            id="cliente-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <div className="mt-1.5">
            <Link to="/recuperar" className="text-xs font-semibold text-primary hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}

        <button
          type="submit"
          className="rounded-lg bg-pet-mint px-6 py-2.5 text-sm font-bold text-pet-mint-foreground shadow-xs transition-opacity hover:opacity-90"
        >
          Iniciar Sesión
        </button>
      </form>
    </AuthShell>
  );
}