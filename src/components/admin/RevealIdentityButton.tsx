"use client";

import { useTransition } from "react";
import { revealIdentity } from "@/app/admin/(dashboard)/propuestas/[id]/actions";

export default function RevealIdentityButton({ proposalId }: { proposalId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() =>
        startTransition(async () => {
          if (confirm("¿Revelar la identidad de esta propuesta? Esta acción queda registrada.")) {
            await revealIdentity(proposalId);
          }
        })
      }
      disabled={isPending}
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
    >
      {isPending ? "Revelando…" : "Revelar identidad"}
    </button>
  );
}
