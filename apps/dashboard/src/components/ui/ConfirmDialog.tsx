'use client';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] p-6 space-y-4 shadow-2xl">
        <h3 className="text-base font-bold text-[#10243A] dark:text-[#F7F4ED]">{title}</h3>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{description}</p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-4 py-2 text-xs font-medium hover:bg-[#10243A]/5 dark:hover:bg-white/5"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white ${
              destructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#10243A] dark:bg-[#D9C8A7] dark:text-[#10243A] hover:opacity-90'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
