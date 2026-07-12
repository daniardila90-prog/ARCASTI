"use client";

import { useEffect, useState } from "react";
import type { FileKind, ProposalFile } from "@/lib/supabase/types";
import { PrimaryButton, SecondaryButton, StepHeading } from "./ui";

const KIND_LABELS: { value: FileKind; label: string }[] = [
  { value: "pptx", label: "PPTX (plantilla diligenciada)" },
  { value: "pdf", label: "PDF (exportación)" },
  { value: "render", label: "Render" },
  { value: "planta", label: "Planta" },
  { value: "corte", label: "Corte / fachada" },
  { value: "fachada", label: "Fachada" },
  { value: "otro", label: "Otro" },
];

export default function StepFiles({
  proposalId,
  onNext,
  onBack,
}: {
  proposalId: string;
  onNext: () => void;
  onBack: () => void;
}) {
  const [files, setFiles] = useState<ProposalFile[]>([]);
  const [kind, setKind] = useState<FileKind>("pptx");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/proposals/${proposalId}/files`)
      .then((r) => r.json())
      .then(setFiles);
  }, [proposalId]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      const res = await fetch(`/api/proposals/${proposalId}/files`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Error al subir el archivo.");
      }
      const fileRow = await res.json();
      setFiles((prev) => [...prev, fileRow]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir el archivo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDelete(fileId: string) {
    await fetch(`/api/proposals/${proposalId}/files?fileId=${fileId}`, { method: "DELETE" });
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  }

  function handleContinue() {
    if (files.length === 0) {
      setError("Sube al menos el PPTX o PDF de tu propuesta antes de continuar.");
      return;
    }
    onNext();
  }

  return (
    <div>
      <StepHeading
        title="Archivos de la propuesta"
        description="Suba su PPTX (basado en la plantilla) y PDF, además de plantas, cortes, fachadas y renders. No incluya nombre, logo ni marca de agua identificable."
      />

      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="block text-sm font-medium text-stone-800">Tipo de archivo</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as FileKind)}
            className="mt-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm outline-none focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20"
          >
            {KIND_LABELS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex cursor-pointer items-center rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-2 text-sm text-stone-600 hover:bg-stone-100">
          {uploading ? "Subiendo…" : "Elegir archivo"}
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <ul className="mt-6 divide-y divide-stone-100 rounded-lg border border-stone-200">
        {files.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-stone-400">Aún no hay archivos subidos.</li>
        )}
        {files.map((f) => (
          <li key={f.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <div>
              <span className="font-medium text-stone-800">{f.file_name}</span>
              <span className="ml-2 text-xs text-stone-500">
                {KIND_LABELS.find((k) => k.value === f.kind)?.label}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(f.id)}
              className="text-xs text-stone-500 hover:text-red-600"
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex justify-between">
        <SecondaryButton type="button" onClick={onBack}>
          Atrás
        </SecondaryButton>
        <PrimaryButton type="button" onClick={handleContinue}>
          Continuar
        </PrimaryButton>
      </div>
    </div>
  );
}
