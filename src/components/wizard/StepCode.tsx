"use client";

import { PrimaryButton, StepHeading } from "./ui";

export default function StepCode({
  proposalCode,
  creating,
  onStart,
}: {
  proposalCode: string | null;
  creating: boolean;
  onStart: () => void;
}) {
  return (
    <div>
      <StepHeading
        title="Concurso anónimo"
        description="Su propuesta se evalúa sin conocer la firma. Mantenga el anonimato en todo el proceso: no incluya nombre, logo ni marca de agua en los archivos que suba más adelante."
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <p className="text-sm font-medium text-stone-800">Su código de propuesta</p>
        <p className="mt-1 text-2xl font-semibold tracking-wide text-amber-800">
          {proposalCode ?? "Se generará al continuar"}
        </p>
        <p className="mt-2 text-xs text-stone-600">
          Guarde este código: lo necesitará para identificar su propuesta. Su identidad real solo
          se registra al final, en un formulario separado.
        </p>
      </div>

      <ul className="mt-6 space-y-2 text-sm text-stone-600">
        <li>· Complete las 7 secciones; puede tomar varias sesiones (el progreso se guarda).</li>
        <li>· No incluya nombre, logo ni referencias que identifiquen su firma.</li>
        <li>· Adjunte su PPTX/PDF y renders en la sección de archivos.</li>
      </ul>

      <div className="mt-8">
        <PrimaryButton onClick={onStart} loading={creating}>
          Comenzar
        </PrimaryButton>
      </div>
    </div>
  );
}
