import { useEffect } from "react";

interface PetCareModalProps {
  open: boolean;
  message: string;
  buttonLabel?: string;
  onConfirm: () => void;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Matches the prototype's vibrant sky-cyan confirmation dialog (#7ED8F5)
 * with centered white text and bottom-right blue action button (#2185D0).
 */
export function PetCareModal({
  open,
  message,
  buttonLabel = "Aceptar",
  onConfirm,
  onOpenChange,
}: PetCareModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (onOpenChange) onOpenChange(false);
        else onConfirm();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onConfirm, onOpenChange]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notificación de PetCare"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4 backdrop-blur-[1px]"
      onClick={() => (onOpenChange ? onOpenChange(false) : onConfirm())}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-pet-modal px-8 py-8 text-center shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-lg font-bold leading-relaxed text-primary-foreground sm:text-xl">
          {message}
        </p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-pet-modal-btn px-6 py-2 text-sm font-bold text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}