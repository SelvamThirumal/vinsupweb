import React, { useEffect, useId, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

/**
 * Accessible native modal confirmation dialog.
 */
export default function ConfirmDialog({
  open,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const action = dialog.returnValue;
    dialog.returnValue = '';
    if (action === 'confirm') {
      onConfirm?.();
    } else {
      onCancel?.();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onCancel={(e) => {
        e.preventDefault();
        dialogRef.current?.close('cancel');
      }}
      className="no-print w-full max-w-md rounded-xl border border-slate-200 bg-white p-0 shadow-xl"
    >
      <div className="p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDECEE] text-[#C92535]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h1 id={titleId} className="text-base font-bold text-slate-900">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <form method="dialog" className="mt-6 flex justify-end gap-2.5">
          <button
            type="submit"
            value="cancel"
            autoFocus
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            className="rounded-lg bg-[#C92535] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A81D2B]"
          >
            {confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  );
}
