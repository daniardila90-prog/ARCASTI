"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { conceptSiteSchema, type ConceptSiteValues } from "@/lib/validation/wizard";
import { Field, PrimaryButton, SecondaryButton, StepHeading, TextArea } from "./ui";

export default function StepConcept({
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
  } = useForm<ConceptSiteValues>({ resolver: zodResolver(conceptSiteSchema) });

  async function onSubmit(values: ConceptSiteValues) {
    setServerError(null);
    const res = await fetch(`/api/proposals/${proposalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "concept", data: values }),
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
        title="Concepto de diseño y análisis de sitio"
        description="La idea rectora del proyecto y cómo el lote, el clima y el entorno informan su propuesta."
      />

      <div className="space-y-5">
        <Field label="Idea rectora (una frase)" error={errors.concept_idea?.message}>
          <TextArea rows={2} {...register("concept_idea")} placeholder="Ej.: «Un refugio urbano que traduce el paisaje local en hospitalidad…»" />
        </Field>

        <Field label="Desarrollo del concepto" error={errors.concept_development?.message}>
          <TextArea
            {...register("concept_development")}
            placeholder="Narrativa de diseño: inspiración, atmósfera, relación con el lugar y con la marca/operador…"
          />
        </Field>

        <Field label="Oportunidades del sitio" error={errors.site_opportunities?.message}>
          <TextArea
            {...register("site_opportunities")}
            placeholder="Visuales, orientación solar, accesos, topografía…"
          />
        </Field>

        <Field label="Condicionantes y normativa" error={errors.site_constraints?.message}>
          <TextArea
            {...register("site_constraints")}
            placeholder="Retiros, alturas, POT, restricciones a considerar…"
          />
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
