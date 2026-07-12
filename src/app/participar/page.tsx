import type { Metadata } from "next";
import WizardShell from "@/components/wizard/WizardShell";

export const metadata: Metadata = {
  title: "Participar — Concurso de Diseño Arquitectónico Arcasti",
};

export default function ParticiparPage() {
  return (
    <main className="min-h-screen bg-stone-50">
      <WizardShell />
    </main>
  );
}
