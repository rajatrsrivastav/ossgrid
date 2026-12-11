"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function ExplorerFilterDrawer({ children, onClose, resultLabel }: {
  children: ReactNode;
  onClose: () => void;
  resultLabel: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog ref={dialogRef} aria-label="Filters" onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-[var(--text-primary)] backdrop:bg-black/60">
      <div className="absolute inset-x-0 bottom-0 flex h-[min(82dvh,680px)] flex-col border-t border-[var(--og-line)] bg-[var(--og-bg)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[420px] lg:border-l lg:border-t-0">
        {children}
        <button type="button" onClick={onClose} className="btn btn-primary mt-4 w-full shrink-0">
          Show {resultLabel}
        </button>
      </div>
    </dialog>
  );
}
