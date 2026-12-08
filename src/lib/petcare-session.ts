import { useEffect, useState } from "react";

export interface UserProfile {
  role: "cliente" | "proveedor";
  name: string;
  email: string;
  address: string;
  city: string;
  phone: string;
}

const DEFAULT_CLIENT: UserProfile = {
  role: "cliente",
  name: "Laura Andrade",
  email: "laura.andrade@gmail.com",
  address: "Carrera 15 #82-45, Apartamento 402",
  city: "Bogotá, Colombia",
  phone: "+57 310 456 7890",
};

const DEFAULT_PROVIDER: UserProfile = {
  role: "proveedor",
  name: "Compañía Veterinaria",
  email: "contacto@veterinaria.com",
  address: "Carrera 15 #82-45, Local 102",
  city: "Bogotá, Colombia",
  phone: "+57 601 555 2340",
};

const STORAGE_KEY_CLIENT = "petcare_client_profile_v1";
const STORAGE_KEY_PROVIDER = "petcare_provider_profile_v1";

export function saveProfile(profile: Partial<UserProfile> & { role: "cliente" | "proveedor" }) {
  if (typeof window === "undefined") return;
  const key = profile.role === "cliente" ? STORAGE_KEY_CLIENT : STORAGE_KEY_PROVIDER;
  const base = profile.role === "cliente" ? DEFAULT_CLIENT : DEFAULT_PROVIDER;
  const merged: UserProfile = { ...base, ...profile };
  window.localStorage.setItem(key, JSON.stringify(merged));
}

export function useUserProfile(role: "cliente" | "proveedor"): UserProfile {
  const fallback = role === "cliente" ? DEFAULT_CLIENT : DEFAULT_PROVIDER;
  const [profile, setProfile] = useState<UserProfile>(fallback);

  useEffect(() => {
    const key = role === "cliente" ? STORAGE_KEY_CLIENT : STORAGE_KEY_PROVIDER;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProfile>;
        setProfile({ ...fallback, ...parsed });
      }
    } catch {
      // ignore corrupted storage
    }
  }, [role]);

  return profile;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PC";
  if (parts.length === 1) return (parts[0] ?? "PC").slice(0, 2).toUpperCase();
  return `${(parts[0] ?? "P")[0] ?? "P"}${(parts[1] ?? "C")[0] ?? "C"}`.toUpperCase();
}