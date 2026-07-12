"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { waLink, WA_MESSAGES, waDisplay } from "@/lib/whatsapp";

function WaGlyph({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.04 4C9.9 4 4.92 8.98 4.92 15.12c0 2.03.54 3.94 1.48 5.6L4.6 27.2l6.66-1.74a11.06 11.06 0 0 0 4.78 1.09h.01c6.13 0 11.11-4.98 11.11-11.12C27.16 8.98 22.18 4 16.04 4Zm0 20.3h-.01a9.2 9.2 0 0 1-4.68-1.28l-.34-.2-3.95 1.03 1.05-3.85-.22-.35a9.14 9.14 0 0 1-1.4-4.86c0-5.07 4.13-9.2 9.2-9.2 2.46 0 4.77.96 6.5 2.7a9.14 9.14 0 0 1 2.69 6.51c0 5.07-4.13 9.2-9.19 9.2Zm5.05-6.89c-.28-.14-1.63-.8-1.89-.9-.25-.09-.44-.14-.62.14-.18.28-.71.9-.87 1.08-.16.18-.32.2-.6.07-.28-.14-1.17-.43-2.22-1.37-.82-.73-1.37-1.63-1.53-1.91-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.18-.28.28-.46.09-.18.05-.35-.02-.49-.07-.14-.62-1.5-.85-2.05-.22-.53-.45-.46-.62-.47l-.53-.01c-.18 0-.48.07-.73.35-.25.28-.96.94-.96 2.3 0 1.35.98 2.66 1.12 2.84.14.18 1.93 2.95 4.68 4.13.65.28 1.16.45 1.56.58.66.21 1.25.18 1.72.11.53-.08 1.63-.67 1.86-1.31.23-.64.23-1.19.16-1.31-.07-.12-.25-.18-.53-.32Z" />
    </svg>
  );
}

export default function WhatsAppButton({ number }: { number?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 print:hidden">
      {open && (
        <div className="w-[290px] overflow-hidden rounded-[18px] border border-line bg-paper shadow-[0_22px_50px_rgba(20,15,8,0.28)] animate-fade-up">
          <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#25D366]">
              <WaGlyph size={22} />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold">Nutrox Support</p>
              <p className="text-[11px] text-white/70">En ligne · répond en quelques minutes</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Fermer"
              className="ml-auto grid h-7 w-7 place-items-center rounded-full text-white/80 hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>
          <div className="space-y-3 p-4">
            <div className="rounded-xl rounded-tl-none bg-cream px-3 py-2 text-[13px] text-ink2">
              Bonjour 👋 Une question sur un produit, une commande ou la livraison ? Écrivez-nous
              sur WhatsApp, on vous répond vite.
            </div>
            <a
              href={number ? waLink(WA_MESSAGES.general, number) : waLink(WA_MESSAGES.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5"
            >
              <WaGlyph size={20} /> Démarrer la discussion
            </a>
            <p className="text-center font-mono text-[11px] text-muted">
              {number ? waDisplay(number) : waDisplay()}
            </p>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Contacter sur WhatsApp"
        className="group grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.5)] transition-transform hover:scale-105"
      >
        {open ? <X size={26} /> : <WaGlyph size={30} />}
        {!open && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-30" />
        )}
      </button>
    </div>
  );
}
