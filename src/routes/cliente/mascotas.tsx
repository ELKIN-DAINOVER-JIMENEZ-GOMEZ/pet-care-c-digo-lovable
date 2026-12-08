import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ClientShell } from "@/components/petcare/Shells";
import { createPet, petsQueryOptions } from "@/lib/petcare-api";
import miloPhoto from "@/assets/pet-milo.jpg";
import lunaPhoto from "@/assets/pet-luna.jpg";

export const Route = createFileRoute("/cliente/mascotas")({
  head: () => ({
    meta: [
      { title: "Mis mascotas — PetCare" },
      { name: "description", content: "Administra el perfil y cuidados de tus mascotas registradas en PetCare." },
      { property: "og:title", content: "Mis mascotas — PetCare" },
      { property: "og:description", content: "Consulta y agrega tus mascotas en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(petsQueryOptions),
  errorComponent: ({ error }) => (
    <ClientShell activeTab="mascotas">
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando mascotas: {error instanceof Error ? error.message : String(error)}
      </p>
    </ClientShell>
  ),
  notFoundComponent: () => (
    <ClientShell activeTab="mascotas">
      <p className="text-sm text-muted-foreground">No se encontraron mascotas.</p>
    </ClientShell>
  ),
  component: MyPetsPage,
});

function resolvePetPhoto(name: string, species: string, imageUrl: string): string {
  if (imageUrl) return imageUrl;
  const lower = name.toLowerCase();
  if (lower.includes("luna") || species === "Gato") return lunaPhoto;
  return miloPhoto;
}

function MyPetsPage() {
  const queryClient = useQueryClient();
  const { data: pets } = useSuspenseQuery(petsQueryOptions);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<"Perro" | "Gato" | "Otro">("Perro");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const addMutation = useMutation({
    mutationFn: createPet,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["petcare", "pets"] });
      setName("");
      setBreed("");
      setAge("");
      setNotes("");
      setAdding(false);
    },
  });

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !breed.trim() || !age.trim()) {
      setError("Completa el nombre, raza y edad de tu mascota.");
      return;
    }
    setError("");
    addMutation.mutate({
      name: name.trim(),
      species,
      breed: `${breed.trim()} · ${age.trim()}`,
      age: age.trim(),
      notes: notes.trim() || "Sin notas adicionales.",
      image_url: "",
    });
  }

  return (
    <ClientShell activeTab="mascotas">
      <div className="space-y-6">
        <h1 className="font-script text-3xl text-foreground">Mis mascotas</h1>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {pets.map((pet) => (
            <article
              key={pet.id}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <img
                src={resolvePetPhoto(pet.name, pet.species, pet.image_url)}
                alt={pet.name}
                className="h-24 w-28 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 space-y-1.5">
                <h2 className="text-base font-extrabold text-foreground">{pet.name}</h2>
                <p className="text-xs font-semibold text-muted-foreground">{pet.breed}</p>
                <span className="inline-block rounded-full bg-pet-sky px-3 py-0.5 text-[11px] font-bold text-pet-sky-foreground">
                  {pet.species}
                </span>
                <p className="pt-1 text-xs leading-relaxed text-muted-foreground">{pet.notes}</p>
              </div>
            </article>
          ))}

          {!adding ? (
            <div className="flex min-h-36 items-center justify-center rounded-xl border border-dashed border-border bg-card p-6">
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="rounded-lg bg-pet-teal-blue px-5 py-2.5 text-sm font-bold text-pet-teal-blue-foreground shadow-xs transition-opacity hover:opacity-90"
              >
                Agregar mascota
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleAdd}
              className="space-y-3 rounded-xl border border-primary/40 bg-card p-5 shadow-xs"
            >
              <h2 className="text-sm font-extrabold text-foreground">Nueva mascota</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nombre (ej. Toby)"
                  className="rounded-lg border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                />
                <select
                  value={species}
                  onChange={(e) => setSpecies(e.target.value as "Perro" | "Gato" | "Otro")}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                >
                  <option value="Perro">Perro</option>
                  <option value="Gato">Gato</option>
                  <option value="Otro">Otro</option>
                </select>
                <input
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  placeholder="Raza"
                  className="rounded-lg border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                />
                <input
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Edad (ej. 2 años)"
                  className="rounded-lg border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
                />
              </div>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas de cuidado (opcional)"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary"
              />
              {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={addMutation.isPending}
                  className="rounded-lg bg-pet-teal-blue px-4 py-2 text-xs font-bold text-pet-teal-blue-foreground"
                >
                  {addMutation.isPending ? "Guardando..." : "Guardar mascota"}
                </button>
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </ClientShell>
  );
}