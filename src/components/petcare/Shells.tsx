import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PetCareHeartMark, PetCareHeroEmblem } from "./BrandLogo";
import { getInitials, useUserProfile } from "@/lib/petcare-session";

export function PetCareFooter() {
  return (
    <footer className="mt-auto bg-pet-footer py-4 text-center text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-1 px-4">
        <PetCareHeartMark className="h-6 w-6 text-primary-foreground" />
        <p className="text-xs opacity-90">© PetCare · Todo su cuidado. Un solo lugar.</p>
      </div>
    </footer>
  );
}

export function AuthShell({
  children,
  backTo,
}: {
  children: ReactNode;
  backTo?: "/" | "/login/cliente" | "/login/proveedor";
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-primary text-primary-foreground shadow-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <PetCareHeartMark className="h-7 w-7 text-primary-foreground" />
            <span className="font-script text-2xl tracking-wide">PetCare</span>
          </Link>
          {backTo ? (
            <Link
              to={backTo}
              aria-label="Volver"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-background text-primary transition-opacity hover:opacity-90"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="grid w-full grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="flex justify-center">
            <PetCareHeroEmblem />
          </div>
          <div className="flex justify-center md:justify-start">
            <div className="w-full max-w-sm">{children}</div>
          </div>
        </div>
      </main>

      <PetCareFooter />
    </div>
  );
}

export function ClientShell({
  children,
  activeTab,
}: {
  children: ReactNode;
  activeTab?: "inicio" | "buscar" | "mascotas" | "sugerencias" | "perfil";
}) {
  const profile = useUserProfile("cliente");
  const initials = getInitials(profile.name);

  const navLinkClass = (isActive: boolean) =>
    `rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-pet-nav-pill text-primary-foreground"
        : "text-primary-foreground/90 hover:bg-pet-nav-pill/50"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 bg-primary text-primary-foreground shadow-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link to="/cliente" className="flex shrink-0 items-center gap-2">
            <PetCareHeartMark className="h-7 w-7 text-primary-foreground" />
            <span className="font-script text-2xl tracking-wide">PetCare</span>
          </Link>

          <nav aria-label="Navegación cliente" className="flex items-center gap-1 overflow-x-auto sm:gap-2">
            <Link to="/cliente" className={navLinkClass(activeTab === "inicio")}>
              Inicio
            </Link>
            <Link
              to="/cliente/buscar"
              search={{ categoria: "todos", q: "" }}
              className={navLinkClass(activeTab === "buscar")}
            >
              Buscar
            </Link>
            <Link to="/cliente/mascotas" className={navLinkClass(activeTab === "mascotas")}>
              Mis mascotas
            </Link>
            <Link to="/cliente/sugerencias" className={navLinkClass(activeTab === "sugerencias")}>
              Sugerencias
            </Link>
          </nav>

          <Link
            to="/cliente/perfil"
            aria-label="Mi perfil"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background text-xs font-extrabold text-primary transition-transform hover:scale-105 ${
              activeTab === "perfil" ? "ring-2 ring-primary-foreground ring-offset-2 ring-offset-primary" : ""
            }`}
          >
            {initials}
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <PetCareFooter />
    </div>
  );
}

export function ProviderShell({
  children,
  activeTab,
}: {
  children: ReactNode;
  activeTab?: "solicitudes" | "servicios" | "perfil";
}) {
  const profile = useUserProfile("proveedor");
  const initials = getInitials(profile.name);

  const navLinkClass = (isActive: boolean) =>
    `rounded-md px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-pet-nav-pill text-primary-foreground"
        : "text-primary-foreground/90 hover:bg-pet-nav-pill/50"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 bg-primary text-primary-foreground shadow-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link to="/proveedor" className="flex shrink-0 items-center gap-2">
            <PetCareHeartMark className="h-7 w-7 text-primary-foreground" />
            <span className="font-script text-2xl tracking-wide">PetCare</span>
          </Link>

          <nav aria-label="Navegación proveedor" className="flex items-center gap-1 sm:gap-2">
            <Link to="/proveedor" className={navLinkClass(activeTab === "solicitudes")}>
              Solicitudes
            </Link>
            <Link to="/proveedor/servicios" className={navLinkClass(activeTab === "servicios")}>
              Servicios
            </Link>
          </nav>

          <Link
            to="/proveedor/perfil"
            aria-label="Mi perfil de proveedor"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background text-xs font-extrabold text-primary transition-transform hover:scale-105 ${
              activeTab === "perfil" ? "ring-2 ring-primary-foreground ring-offset-2 ring-offset-primary" : ""
            }`}
          >
            {initials}
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <PetCareFooter />
    </div>
  );
}