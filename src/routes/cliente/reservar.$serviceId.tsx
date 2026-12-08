import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ClientShell } from "@/components/petcare/Shells";
import { PetCareModal } from "@/components/petcare/PetCareModal";
import {
  createBooking,
  formatCOP,
  petsQueryOptions,
  serviceByIdQueryOptions,
} from "@/lib/petcare-api";
import { useUserProfile } from "@/lib/petcare-session";

const DATE_OPTIONS = ["Hoy", "Mañana", "Jue 4", "Vie 5"];
const TIME_OPTIONS = ["09:00", "11:00", "14:00", "16:00"];

export const Route = createFileRoute("/cliente/reservar/$serviceId")({
  head: () => ({
    meta: [
      { title: "Reserva de servicio — PetCare" },
      { name: "description", content: "Selecciona fecha, hora y mascota para confirmar tu reserva en PetCare." },
      { property: "og:title", content: "Reserva de servicio — PetCare" },
      { property: "og:description", content: "Confirma tu cita veterinaria o de cuidado en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ params, context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(serviceByIdQueryOptions(params.serviceId)),
      context.queryClient.ensureQueryData(petsQueryOptions),
    ]);
  },
  errorComponent: ({ error }) => (
    <ClientShell>
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando la reserva: {error instanceof Error ? error.message : String(error)}
      </p>
    </ClientShell>
  ),
  notFoundComponent: () => (
    <ClientShell>
      <p className="text-sm text-muted-foreground">Servicio no encontrado.</p>
    </ClientShell>
  ),
  component: BookingPage,
});

function BookingPage() {
  const { serviceId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profile = useUserProfile("cliente");

  const { data: service } = useSuspenseQuery(serviceByIdQueryOptions(serviceId));
  const { data: pets } = useSuspenseQuery(petsQueryOptions);

  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0] ?? "Hoy");
  const [selectedTime, setSelectedTime] = useState(TIME_OPTIONS[0] ?? "09:00");
  const [selectedPet, setSelectedPet] = useState(pets[0]?.name ?? "Milo");
  const [notes, setNotes] = useState("");
  const [confirmedModal, setConfirmedModal] = useState(false);

  const bookingMutation = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["petcare", "bookings"] });
      setConfirmedModal(true);
    },
  });

  if (!service) {
    return (
      <ClientShell>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm font-bold text-foreground">Este servicio ya no está disponible.</p>
          <Link
            to="/cliente/buscar"
            search={{ categoria: "todos", q: "" }}
            className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            Volver a buscar
          </Link>
        </div>
      </ClientShell>
    );
  }

  function handleConfirm() {
    if (!service) return;
    bookingMutation.mutate({
      service_id: service.id,
      service_name: `${service.name} · ${selectedPet}`,
      provider_name: service.provider_name,
      client_name: profile.name,
      pet_name: selectedPet,
      date_label: selectedDate,
      time_slot: selectedTime,
      notes: notes.trim(),
      total_price: service.price,
      status: "pending",
    });
  }

  return (
    <ClientShell>
      <div className="space-y-4">
        <Link
          to="/cliente/buscar"
          search={{ categoria: "todos", q: "" }}
          aria-label="Volver a resultados"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* Left: booking steps */}
          <div className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-xs">
            <h1 className="font-script text-3xl text-foreground">Reserva de servicio</h1>

            <div className="space-y-2">
              <p className="text-sm font-bold text-foreground">1. Elige la fecha</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {DATE_OPTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                      selectedDate === d
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-foreground">2. Elige la hora</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TIME_OPTIONS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTime(t)}
                    className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                      selectedTime === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-foreground">3. Elige tu mascota</p>
              <div className="grid grid-cols-2 gap-2.5">
                {pets.map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => setSelectedPet(pet.name)}
                    className={`rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors ${
                      selectedPet === pet.name
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {pet.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="booking-notes" className="block text-sm font-bold text-foreground">
                Notas adicionales (opcional)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Alergias, indicaciones especiales o dirección de visita..."
                className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Right: Summary card */}
          <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-6 shadow-xs">
            <h2 className="font-script text-3xl text-foreground">Resumen</h2>
            <p className="text-xs font-bold text-muted-foreground">{service.name}</p>

            <div className="divide-y divide-border rounded-lg border border-border text-sm">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-muted-foreground">Fecha</span>
                <span className="font-bold text-foreground">{selectedDate}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-muted-foreground">Hora</span>
                <span className="font-bold text-foreground">{selectedTime}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-muted-foreground">Mascota</span>
                <span className="font-bold text-foreground">{selectedPet}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="font-bold text-foreground">Total</span>
                <span className="font-extrabold text-primary">{formatCOP(service.price)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={bookingMutation.isPending}
              onClick={handleConfirm}
              className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {bookingMutation.isPending ? "Confirmando..." : "Confirmar reserva"}
            </button>
          </aside>
        </div>
      </div>

      <PetCareModal
        open={confirmedModal}
        message="Servicio reservado con éxito. El pago se realiza directo al proveedor."
        buttonLabel="Aceptar"
        onConfirm={() => {
          setConfirmedModal(false);
          void navigate({ to: "/cliente" });
        }}
      />
    </ClientShell>
  );
}