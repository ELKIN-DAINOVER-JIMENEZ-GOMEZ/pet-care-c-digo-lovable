import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";

export type ServiceRow = Tables<"services">;
export type ServiceInsert = TablesInsert<"services">;
export type ServiceUpdate = TablesUpdate<"services">;
export type BookingRow = Tables<"bookings">;
export type BookingInsert = TablesInsert<"bookings">;
export type PetRow = Tables<"pets">;
export type PetInsert = TablesInsert<"pets">;
export type SuggestionInsert = TablesInsert<"suggestions">;

export type ServiceCategory =
  | "todos"
  | "veterinarias"
  | "farmacias"
  | "tiendas"
  | "peluqueria"
  | "otros";

export const CATEGORY_META: Record<
  Exclude<ServiceCategory, "todos">,
  { label: string; emoji: string; pillClass: string }
> = {
  veterinarias: {
    label: "Veterinarias",
    emoji: "🩺",
    pillClass: "bg-pet-sky text-pet-sky-foreground",
  },
  farmacias: {
    label: "Farmacias",
    emoji: "💊",
    pillClass: "bg-pet-amber text-pet-amber-foreground",
  },
  tiendas: {
    label: "Tiendas",
    emoji: "🛍️",
    pillClass: "bg-pet-lilac text-pet-lilac-foreground",
  },
  peluqueria: {
    label: "Peluquería",
    emoji: "✂️",
    pillClass: "bg-pet-lime text-pet-lime-foreground",
  },
  otros: {
    label: "Otros",
    emoji: "🌷",
    pillClass: "bg-pet-periwinkle text-pet-periwinkle-foreground",
  },
};

export function formatCOP(amount: number): string {
  return `$${amount.toLocaleString("es-CO")}`;
}

export const servicesQueryOptions = queryOptions({
  queryKey: ["petcare", "services"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data;
  },
});

export const serviceByIdQueryOptions = (serviceId: string) =>
  queryOptions({
    queryKey: ["petcare", "services", serviceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("id", serviceId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const bookingsQueryOptions = queryOptions({
  queryKey: ["petcare", "bookings"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const petsQueryOptions = queryOptions({
  queryKey: ["petcare", "pets"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data;
  },
});

export async function createService(input: ServiceInsert) {
  const { data, error } = await supabase.from("services").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function updateService(id: string, input: ServiceUpdate) {
  const { data, error } = await supabase.from("services").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteService(id: string) {
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw error;
}

export async function createBooking(input: BookingInsert) {
  const { data, error } = await supabase.from("bookings").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function updateBookingStatus(id: string, status: "accepted" | "rejected") {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function createPet(input: PetInsert) {
  const { data, error } = await supabase.from("pets").insert(input).select().single();
  if (error) throw error;
  return data;
}

export async function createSuggestion(input: SuggestionInsert) {
  const { data, error } = await supabase.from("suggestions").insert(input).select().single();
  if (error) throw error;
  return data;
}