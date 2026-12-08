import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProviderShell } from "@/components/petcare/Shells";
import {
  CATEGORY_META,
  createService,
  deleteService,
  formatCOP,
  servicesQueryOptions,
  updateService,
  type ServiceCategory,
  type ServiceRow,
} from "@/lib/petcare-api";

type EditableCategory = Exclude<ServiceCategory, "todos">;

const ICON_BY_CATEGORY: Record<EditableCategory, string> = {
  veterinarias: "stethoscope",
  farmacias: "pill",
  tiendas: "bags",
  peluqueria: "scissors",
  otros: "dog",
};

export const Route = createFileRoute("/proveedor/servicios")({
  head: () => ({
    meta: [
      { title: "Mis servicios y tarifas — PetCare" },
      { name: "description", content: "Administra tus servicios, precios y disponibilidad con persistencia en PetCare." },
      { property: "og:title", content: "Mis servicios y tarifas — PetCare" },
      { property: "og:description", content: "Edita y agrega servicios veterinarios o de cuidado en PetCare." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(servicesQueryOptions),
  errorComponent: ({ error }) => (
    <ProviderShell activeTab="servicios">
      <p role="alert" className="text-sm font-semibold text-destructive">
        Error cargando servicios: {error instanceof Error ? error.message : String(error)}
      </p>
    </ProviderShell>
  ),
  notFoundComponent: () => (
    <ProviderShell activeTab="servicios">
      <p className="text-sm text-muted-foreground">No se encontraron servicios.</p>
    </ProviderShell>
  ),
  component: ProviderServicesPage,
});

function ProviderServicesPage() {
  const queryClient = useQueryClient();
  const { data: services } = useSuspenseQuery(servicesQueryOptions);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<EditableCategory>("veterinarias");
  const [price, setPrice] = useState("60000");
  const [unit, setUnit] = useState("/ consulta");
  const [description, setDescription] = useState("");
  const [isHomeService, setIsHomeService] = useState(true);
  const [is24h, setIs24h] = useState(false);
  const [formError, setFormError] = useState("");

  const createMutation = useMutation({
    mutationFn: createService,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["petcare", "services"] });
      toast.success("Servicio guardado en la base de datos.");
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateService>[1] }) =>
      updateService(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["petcare", "services"] });
      toast.success("Servicio actualizado.");
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteService,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["petcare", "services"] });
      toast.success("Servicio eliminado.");
    },
  });

  function resetForm() {
    setFormOpen(false);
    setEditingId(null);
    setName("");
    setCategory("veterinarias");
    setPrice("60000");
    setUnit("/ consulta");
    setDescription("");
    setIsHomeService(true);
    setIs24h(false);
    setFormError("");
  }

  function startEdit(s: ServiceRow) {
    setEditingId(s.id);
    setName(s.name);
    setCategory(s.category as EditableCategory);
    setPrice(String(s.price));
    setUnit(s.price_label.includes("/") ? `/${s.price_label.split("/")[1] ?? " sesión"}` : "/ sesión");
    setDescription(s.description);
    setIsHomeService(s.is_home_service);
    setIs24h(s.is_24h);
    setFormError("");
    setFormOpen(true);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedPrice = Number(price);
    if (!name.trim()) {
      setFormError("Ingresa el nombre del servicio.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormError("Ingresa una tarifa válida mayor o igual a 0.");
      return;
    }
    setFormError("");
    const rounded = Math.round(parsedPrice);
    const priceLabel = `${formatCOP(rounded)} ${unit.trim()}`.trim();
    const actionType = category === "farmacias" || category === "tiendas" ? "tienda" : "reservar";

    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        data: {
          name: name.trim(),
          category,
          price: rounded,
          price_label: priceLabel,
          description: description.trim(),
          is_home_service: isHomeService,
          is_24h: is24h,
          action_type: actionType,
          icon_key: ICON_BY_CATEGORY[category],
        },
      });
    } else {
      createMutation.mutate({
        name: name.trim(),
        category,
        provider_name: "Compañía Veterinaria",
        price: rounded,
        price_label: priceLabel,
        description: description.trim() || "Servicio verificado por PetCare.",
        is_verified: true,
        is_home_service: isHomeService,
        is_24h: is24h,
        action_type: actionType,
        icon_key: ICON_BY_CATEGORY[category],
        is_active: true,
      });
    }
  }

  return (
    <ProviderShell activeTab="servicios">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-script text-3xl text-foreground">Panel del proveedor</h1>
          <button
            type="button"
            onClick={() => {
              if (formOpen) {
                resetForm();
              } else {
                setFormOpen(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            {formOpen ? "Cerrar formulario" : "Nuevo servicio"}
          </button>
        </div>

        {formOpen ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-primary/40 bg-card p-5 shadow-xs"
          >
            <h2 className="text-sm font-extrabold text-foreground">
              {editingId ? "Editar servicio" : "Agregar nuevo servicio"}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre del servicio"
                className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EditableCategory)}
                className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              >
                {(Object.keys(CATEGORY_META) as EditableCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_META[key].label}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Precio COP"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <input
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="/ consulta"
                  className="w-28 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción breve del servicio"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-foreground">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isHomeService}
                  onChange={(e) => setIsHomeService(e.target.checked)}
                  className="accent-primary"
                />
                Servicio a domicilio
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={is24h}
                  onChange={(e) => setIs24h(e.target.checked)}
                  className="accent-primary"
                />
                Atención 24 Horas
              </label>
            </div>

            {formError ? <p className="text-xs font-semibold text-destructive">{formError}</p> : null}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="rounded-lg bg-pet-mint px-5 py-2 text-xs font-bold text-pet-mint-foreground"
              >
                {editingId ? "Guardar cambios" : "Guardar servicio"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : null}

        <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h2 className="border-b border-border pb-3 text-base font-extrabold text-foreground">
            Mis servicios y tarifas
          </h2>

          <ul className="divide-y divide-border">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-foreground">{service.name}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground">
                      {service.price_label}
                    </span>
                    <span className="rounded-full bg-pet-mint px-2.5 py-0.5 text-[11px] font-bold text-pet-mint-foreground">
                      {CATEGORY_META[service.category as EditableCategory]?.label ?? service.category}
                    </span>
                    {service.is_24h ? (
                      <span className="rounded-full bg-pet-amber px-2.5 py-0.5 text-[11px] font-bold text-pet-amber-foreground">
                        24 Horas
                      </span>
                    ) : null}
                    {service.is_home_service ? (
                      <span className="rounded-full bg-pet-sky px-2.5 py-0.5 text-[11px] font-bold text-pet-sky-foreground">
                        A domicilio
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({
                        id: service.id,
                        data: { is_active: !service.is_active },
                      })
                    }
                    className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-opacity hover:opacity-90 ${
                      service.is_active
                        ? "bg-pet-mint text-pet-mint-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {service.is_active ? "Activo" : "Pausado"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(service)}
                    aria-label={`Editar ${service.name}`}
                    className="rounded-lg border border-border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(service.id)}
                    aria-label={`Eliminar ${service.name}`}
                    className="rounded-lg border border-border p-1.5 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ProviderShell>
  );
}