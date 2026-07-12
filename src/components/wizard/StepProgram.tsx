"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { programSchema, type ProgramValues } from "@/lib/validation/wizard";
import { Field, PrimaryButton, SecondaryButton, StepHeading, TextArea, TextInput } from "./ui";

export default function StepProgram({
  proposalId,
  onNext,
  onBack,
}: {
  proposalId: string;
  onNext: () => void;
  onBack: () => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof programSchema>, unknown, ProgramValues>({
    resolver: zodResolver(programSchema),
  });

  async function onSubmit(values: ProgramValues) {
    setServerError(null);
    const res = await fetch(`/api/proposals/${proposalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "program", data: values }),
    });
    if (!res.ok) {
      setServerError("No se pudo guardar. Intenta de nuevo.");
      return;
    }
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <StepHeading
        title="Respuesta al programa y experiencia del huésped"
        description="Cómo su diseño resuelve el programa hotelero y el recorrido del huésped."
      />

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Categoría / posicionamiento" error={errors.category_positioning?.message}>
            <TextInput {...register("category_positioning")} placeholder="Ej.: Hotel boutique 4★ / lifestyle" />
          </Field>
          <Field label="Número de llaves propuesto" error={errors.proposed_keys?.message}>
            <TextInput type="number" min={1} {...register("proposed_keys")} placeholder="Ej.: 120" />
          </Field>
        </div>

        <Field label="Memoria arquitectónica" error={errors.program_narrative?.message}>
          <TextArea
            {...register("program_narrative")}
            placeholder="Organización general, relación entre áreas públicas, habitaciones y servicios, decisiones clave de diseño…"
          />
        </Field>

        <Field label="Narrativa de la experiencia del huésped" error={errors.guest_experience_narrative?.message}>
          <TextArea
            {...register("guest_experience_narrative")}
            placeholder="Llegada y acceso, lobby y check-in, circulación a la habitación, habitación, amenidades y F&B…"
          />
        </Field>

        <Field label="Circulación del huésped (FOH)" error={errors.foh_circulation?.message}>
          <TextArea rows={3} {...register("foh_circulation")} placeholder="Accesos, vestíbulos, ascensores públicos…" />
        </Field>

        <Field label="Circulación de servicio (BOH)" error={errors.boh_circulation?.message}>
          <TextArea rows={3} {...register("boh_circulation")} placeholder="Muelle de carga, montacargas, recorridos de personal…" />
        </Field>
      </div>

      {serverError && <p className="mt-4 text-sm text-red-600">{serverError}</p>}

      <div className="mt-8 flex justify-between">
        <SecondaryButton type="button" onClick={onBack}>
          Atrás
        </SecondaryButton>
        <PrimaryButton type="submit" loading={isSubmitting}>
          Continuar
        </PrimaryButton>
      </div>
    </form>
  );
}
