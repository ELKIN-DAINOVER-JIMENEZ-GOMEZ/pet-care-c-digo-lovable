import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AuthShell } from "@/components/petcare/Shells";
import { PetCareModal } from "@/components/petcare/PetCareModal";
import { saveProfile } from "@/lib/petcare-session";

export const Route = createFileRoute("/registro")({
  head: () => ({
    meta: [
      { title: "Registro de usuario — PetCare" },
      { name: "description", content: "Crea tu cuenta de cliente o proveedor en PetCare." },
      { property: "og:title", content: "Registro de usuario — PetCare" },
      { property: "og:description", content: "Únete a PetCare como cliente o proveedor verificado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegistroPage,
});

function RegistroPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<"cliente" | "proveedor">("cliente");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !email.trim() || !password.trim()) {
      setError("Completa todos los campos obligatorios para continuar.");
      return;
    }
    setError("");
    saveProfile({
      role,
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
    setModalOpen(true);
  }

  const modalMessage =
    role === "cliente"
      ? "Se envió el mensaje de registro"
      : "Se envió la solicitud de registro para verificación";

  return (
    <AuthShell backTo="/">
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <h1 className="font-script text-3xl text-foreground">Registro de usuario</h1>

        <div className="space-y-1.5">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
            <input
              type="radio"
              name="reg-role"
              checked={role === "cliente"}
              onChange={() => setRole("cliente")}
              className="accent-primary"
            />
            Soy cliente
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
            <input
              type="radio"
              name="reg-role"
              checked={role === "proveedor"}
              onChange={() => setRole("proveedor")}
              className="accent-primary"
            />
            Soy proveedor
          </label>
        </div>

        <div className="grid grid-cols-[110px_1fr] items-center gap-2.5">
          <label htmlFor="reg-name" className="text-xs font-bold text-muted-foreground">
            {role === "cliente" ? "Nombre" : "Negocio"}
          </label>
          <input
            id="reg-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={role === "cliente" ? "Laura Andrade" : "Compañía Veterinaria"}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />

          <label htmlFor="reg-address" className="text-xs font-bold text-muted-foreground">
            Dirección
          </label>
          <input
            id="reg-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Carrera 15 #82-45"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />

          <label htmlFor="reg-phone" className="text-xs font-bold text-muted-foreground">
            Teléfono
          </label>
          <input
            id="reg-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+57 310 000 0000"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />

          <label htmlFor="reg-email" className="text-xs font-bold text-muted-foreground">
            Correo
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />

          <label htmlFor="reg-pass" className="text-xs font-bold text-muted-foreground">
            Contraseña
          </label>
          <input
            id="reg-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>

        {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}

        <button
          type="submit"
          className="rounded-lg bg-pet-mint px-6 py-2.5 text-sm font-bold text-pet-mint-foreground shadow-xs transition-opacity hover:opacity-90"
        >
          Registrarse
        </button>
      </form>

      <PetCareModal
        open={modalOpen}
        message={modalMessage}
        buttonLabel="Aceptar"
        onConfirm={() => {
          setModalOpen(false);
          void navigate({ to: role === "cliente" ? "/cliente" : "/proveedor" });
        }}
      />
    </AuthShell>
  );
}