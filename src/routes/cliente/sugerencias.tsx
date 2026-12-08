import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { ClientShell } from "@/components/petcare/Shells";
import { PetCareModal } from "@/components/petcare/PetCareModal";
import { createSuggestion } from "@/lib/petcare-api";

export const Route = createFileRoute("/cliente/sugerencias")({
  head: () => ({
    meta: [
      { title: "Buzón de sugerencias — PetCare" },
      { name: "description", content: "Envía tus comentarios y sugerencias para mejorar PetCare." },
      { property: "og:title", content: "Buzón de sugerencias — PetCare" },
      { property: "og:description", content: "Ayúdanos a mejorar el cuidado de tus mascotas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SuggestionsPage,
});

function SuggestionsPage() {
  const [subject, setSubject] = useState("Mejorar la plataforma");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const suggestionMutation = useMutation({
    mutationFn: createSuggestion,
    onSuccess: () => {
      setMessage("");
      setModalOpen(true);
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!message.trim()) {
      setError("Por favor escribe tu sugerencia antes de enviar.");
      return;
    }
    setError("");
    suggestionMutation.mutate({ subject, message: message.trim() });
  }

  return (
    <ClientShell activeTab="sugerencias">
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-7 shadow-xs">
        <h1 className="font-script text-3xl text-foreground">Buzón de sugerencias</h1>
        <p className="mt-1 text-xs font-semibold text-muted-foreground">
          Ayúdanos a mejorar tu experiencia y el cuidado de tus mascotas
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="sug-subject" className="mb-1.5 block text-xs font-bold text-foreground">
              Asunto
            </label>
            <select
              id="sug-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="Mejorar la plataforma">Mejorar la plataforma</option>
              <option value="Nuevo servicio o categoría">Nuevo servicio o categoría</option>
              <option value="Atención de un proveedor">Atención de un proveedor</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div>
            <label htmlFor="sug-message" className="mb-1.5 block text-xs font-bold text-foreground">
              Mensaje
            </label>
            <textarea
              id="sug-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Cuéntanos cómo podemos mejorar..."
              className="w-full rounded-lg border border-primary/50 bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={suggestionMutation.isPending}
              className="rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {suggestionMutation.isPending ? "Enviando..." : "Enviar sugerencia"}
            </button>
          </div>
        </form>
      </div>

      <PetCareModal
        open={modalOpen}
        message="Sugerencia enviada con éxito"
        buttonLabel="OK"
        onConfirm={() => setModalOpen(false)}
      />
    </ClientShell>
  );
}