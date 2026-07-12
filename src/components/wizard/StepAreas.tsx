"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { areasSchema, type AreasValues } from "@/lib/validation/wizard";
import { AREA_COMPONENTS } from "@/lib/supabase/types";
import { Field, PrimaryButton, SecondaryButton, StepHeading, TextInput } from "./ui";

export default function StepAreas({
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
  } = useForm<z.input<typeof areasSchema>, unknown, AreasValues>({
    resolver: zodResolver(areasSchema),
    defaultValues: {
      areas: AREA_COMPONENTS.map((c) => ({
        component: c.value,
        num_espacios: undefined,
        area_m2: undefined,
        pct_total: undefined,
        observaciones: "",
      })),
      room_types: [{ name: "", area_m2: undefined }],
    },
  });

  const areaFields = useFieldArray({ control, name: "areas" });
  const roomTypeFields = useFieldArray({ control, name: "room_types" });

  async function onSubmit(values: AreasValues) {
    setServerError(null);
    const res = await fetch(`/api/proposals/${proposalId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: "areas", data: values }),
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
        title="Cuadro de áreas"
        description="Diligencie esta tabla estandarizada: permite comparar todas las propuestas con los mismos criterios."
      />

      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-stone-50 text-left text-xs text-stone-500">
            <tr>
              <th className="px-3 py-2 font-medium">Componente</th>
              <th className="px-3 py-2 font-medium">N° espacios</th>
              <th className="px-3 py-2 font-medium">Área (m²)</th>
              <th className="px-3 py-2 font-medium">% del total</th>
              <th className="px-3 py-2 font-medium">Observaciones</th>
            </tr>
          </thead>
          <tbody>
            {areaFields.fields.map((field, index) => (
              <tr key={field.id} className="border-t border-stone-100">
                <td className="px-3 py-2 text-stone-700">
                  {AREA_COMPONENTS.find((c) => c.value === field.component)?.label}
                </td>
                <td className="px-3 py-2">
                  <TextInput type="number" min={0} {...register(`areas.${index}.num_espacios`)} className="w-24" />
                </td>
                <td className="px-3 py-2">
                  <TextInput type="number" min={0} step="0.1" {...register(`areas.${index}.area_m2`)} className="w-28" />
                </td>
                <td className="px-3 py-2">
                  <TextInput type="number" min={0} max={100} step="0.1" {...register(`areas.${index}.pct_total`)} className="w-24" />
                </td>
                <td className="px-3 py-2">
                  <TextInput {...register(`areas.${index}.observaciones`)} className="w-48" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Área total construida (m²)" error={errors.total_built_area?.message}>
          <TextInput type="number" min={0} step="0.1" {...register("total_built_area")} />
        </Field>
        <Field label="N° de llaves (habitaciones)" error={errors.keys_count?.message}>
          <TextInput type="number" min={1} {...register("keys_count")} />
        </Field>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-medium text-stone-800">Tipologías de habitación</h3>
        <p className="mt-1 text-xs text-stone-500">Presente las tipologías principales con su área.</p>
        {errors.room_types?.root?.message && (
          <p className="mt-1 text-xs text-red-600">{errors.room_types.root.message}</p>
        )}

        <div className="mt-3 space-y-3">
          {roomTypeFields.fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3">
              <Field label="Nombre" error={errors.room_types?.[index]?.name?.message} >
                <TextInput {...register(`room_types.${index}.name`)} placeholder="Ej.: Habitación estándar" />
              </Field>
              <Field label="Área (m²)" error={errors.room_types?.[index]?.area_m2?.message}>
                <TextInput type="number" min={0} step="0.1" {...register(`room_types.${index}.area_m2`)} className="w-32" />
              </Field>
              <button
                type="button"
                onClick={() => roomTypeFields.remove(index)}
                className="mb-1 text-xs text-stone-500 hover:text-red-600"
              >
                Quitar
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => roomTypeFields.append({ name: "", area_m2: undefined as unknown as number })}
          className="mt-3 text-sm font-medium text-amber-700 hover:text-amber-800"
        >
          + Agregar tipología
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
