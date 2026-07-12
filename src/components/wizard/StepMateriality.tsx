"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { materialitySchema, type MaterialityValues } from "@/lib/validation/wizard";
import { Field, PrimaryButton, SecondaryButton, StepHeading, TextArea, TextInput } from "./ui";

export default function StepMateriality({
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
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof materialitySchema>, unknown, MaterialityValues>({
    resolver: zodResolver(materialitySchema),
    defaultValues: { schedule_json: {}, budget_json: [{ rubro: "", costo_estimado: undefined, observaciones: "" }] },
  });

  const budgetFields = useFieldArray({ control, name: "budget_json" });

  async function onSubmit(values: MaterialityValues) {
    setServerError(null);
    const res = await fetch(`/api/proposals/${proposalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "materiality", data: values }),
    });
    if (!res.ok) {
      setServerError("No se pudo guardar. Revisa los datos e intenta de nuevo.");
      return;
    }
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <StepHeading
        title="Materialidad, sostenibilidad, cronograma y presupuesto"
        description="Paleta de materiales, estrategia de sostenibilidad y orden de magnitud de la inversión."
      />

      <div className="space-y-5">
        <Field label="Sistema estructural y constructivo" error={errors.structural_system?.message}>
          <TextArea rows={3} {...register("structural_system")} placeholder="Estructura en concreto / metálica, sistema de fachada, prefabricación…" />
        </Field>
        <Field label="Estrategia de materiales" error={errors.materials_strategy?.message}>
          <TextArea rows={3} {...register("materials_strategy")} placeholder="Materiales principales y su relación con el concepto y el mantenimiento hotelero…" />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Energía y clima" error={errors.sustainability_energy?.message}>
            <TextArea rows={3} {...register("sustainability_energy")} placeholder="Diseño pasivo, eficiencia energética, energías renovables…" />
          </Field>
          <Field label="Agua" error={errors.sustainability_water?.message}>
            <TextArea rows={3} {...register("sustainability_water")} placeholder="Reúso de aguas grises, recolección pluvial, ahorro en habitaciones…" />
          </Field>
          <Field label="Materiales y residuos" error={errors.sustainability_materials?.message}>
            <TextArea rows={3} {...register("sustainability_materials")} placeholder="Materiales de bajo impacto, gestión de residuos operativos…" />
          </Field>
          <Field label="Certificación objetivo" error={errors.sustainability_certification?.message}>
            <TextInput {...register("sustainability_certification")} placeholder="LEED / EDGE / otra — nivel buscado" />
          </Field>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-medium text-stone-800">Fases del proyecto (meses)</h3>
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Field label="Anteproyecto">
            <TextInput type="number" min={0} {...register("schedule_json.anteproyecto_meses")} />
          </Field>
          <Field label="Proyecto">
            <TextInput type="number" min={0} {...register("schedule_json.proyecto_meses")} />
          </Field>
          <Field label="Licencias">
            <TextInput type="number" min={0} {...register("schedule_json.licencias_meses")} />
          </Field>
          <Field label="Construcción">
            <TextInput type="number" min={0} {...register("schedule_json.construccion_meses")} />
          </Field>
          <Field label="Entrega">
            <TextInput type="number" min={0} {...register("schedule_json.entrega_meses")} />
          </Field>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-medium text-stone-800">Presupuesto estimado (COP)</h3>
        {errors.budget_json?.root?.message && (
          <p className="mt-1 text-xs text-red-600">{errors.budget_json.root.message}</p>
        )}
        <div className="mt-3 space-y-3">
          {budgetFields.fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3">
              <Field label="Rubro" error={errors.budget_json?.[index]?.rubro?.message}>
                <TextInput {...register(`budget_json.${index}.rubro`)} placeholder="Ej.: Estudios y diseños" />
              </Field>
              <Field label="Costo estimado (COP)" error={errors.budget_json?.[index]?.costo_estimado?.message}>
                <TextInput type="number" min={0} {...register(`budget_json.${index}.costo_estimado`)} className="w-40" />
              </Field>
              <Field label="Observaciones">
                <TextInput {...register(`budget_json.${index}.observaciones`)} className="w-40" />
              </Field>
              <button
                type="button"
                onClick={() => budgetFields.remove(index)}
                className="mb-1 text-xs text-stone-500 hover:text-red-600"
              >
                Quitar
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            budgetFields.append({ rubro: "", costo_estimado: undefined as unknown as number, observaciones: "" })
          }
          className="mt-3 text-sm font-medium text-amber-700 hover:text-amber-800"
        >
          + Agregar rubro
        </button>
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
