import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AREA_COMPONENTS, type Evaluation, type ProposalArea, type ProposalFile, type ProposalRoomType } from "@/lib/supabase/types";
import EvaluationForm from "@/components/admin/EvaluationForm";
import RevealIdentityButton from "@/components/admin/RevealIdentityButton";

const FILE_KIND_LABELS: Record<string, string> = {
  pptx: "PPTX",
  pdf: "PDF",
  render: "Render",
  planta: "Planta",
  corte: "Corte / fachada",
  fachada: "Fachada",
  otro: "Otro",
};

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: proposal } = await supabase.from("proposals").select("*").eq("id", id).single();
  if (!proposal) notFound();

  const [{ data: areas }, { data: roomTypes }, { data: files }, { data: identification }, { data: evaluations }, { data: userData }] =
    await Promise.all([
      supabase.from("proposal_areas").select("*").eq("proposal_id", id),
      supabase.from("proposal_room_types").select("*").eq("proposal_id", id),
      supabase.from("proposal_files").select("*").eq("proposal_id", id),
      supabase.from("identification_forms").select("*").eq("proposal_id", id).maybeSingle(),
      supabase.from("evaluations").select("*").eq("proposal_id", id),
      supabase.auth.getUser(),
    ]);

  const currentUserId = userData.user?.id;
  const myEvaluation = (evaluations as Evaluation[] | null)?.find(
    (e) => e.evaluator_id === currentUserId
  ) ?? null;

  const filesWithUrls = await Promise.all(
    ((files as ProposalFile[] | null) ?? []).map(async (f) => {
      const { data: signed } = await supabase.storage
        .from("proposal-files")
        .createSignedUrl(f.storage_path, 60 * 10);
      return { ...f, url: signed?.signedUrl ?? null };
    })
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">{proposal.proposal_code}</h1>
          <p className="mt-1 text-sm text-stone-500">
            {proposal.status === "submitted" ? "Enviada" : "Borrador"}
            {proposal.submitted_at &&
              ` · ${new Date(proposal.submitted_at).toLocaleString("es-CO")}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Concepto de diseño">
            <Field label="Idea rectora" value={proposal.concept_idea} />
            <Field label="Desarrollo del concepto" value={proposal.concept_development} />
          </Section>

          <Section title="Análisis de sitio">
            <Field label="Oportunidades del sitio" value={proposal.site_opportunities} />
            <Field label="Condicionantes y normativa" value={proposal.site_constraints} />
          </Section>

          <Section title="Programa hotelero y experiencia del huésped">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Categoría / posicionamiento" value={proposal.category_positioning} />
              <Field label="N° de llaves propuesto" value={proposal.proposed_keys} />
            </div>
            <Field label="Memoria arquitectónica" value={proposal.program_narrative} />
            <Field label="Experiencia del huésped" value={proposal.guest_experience_narrative} />
            <Field label="Circulación FOH" value={proposal.foh_circulation} />
            <Field label="Circulación BOH" value={proposal.boh_circulation} />
          </Section>

          <Section title="Cuadro de áreas">
            <div className="overflow-x-auto rounded-lg border border-stone-200">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="bg-stone-50 text-left text-xs text-stone-500">
                  <tr>
                    <th className="px-3 py-2">Componente</th>
                    <th className="px-3 py-2">N° espacios</th>
                    <th className="px-3 py-2">Área (m²)</th>
                    <th className="px-3 py-2">% total</th>
                    <th className="px-3 py-2">Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  {((areas as ProposalArea[] | null) ?? []).map((a) => (
                    <tr key={a.id} className="border-t border-stone-100">
                      <td className="px-3 py-2 text-stone-700">
                        {AREA_COMPONENTS.find((c) => c.value === a.component)?.label}
                      </td>
                      <td className="px-3 py-2 text-stone-600">{a.num_espacios ?? "—"}</td>
                      <td className="px-3 py-2 text-stone-600">{a.area_m2 ?? "—"}</td>
                      <td className="px-3 py-2 text-stone-600">{a.pct_total ?? "—"}</td>
                      <td className="px-3 py-2 text-stone-600">{a.observaciones || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <Field label="Área total construida (m²)" value={proposal.total_built_area} />
              <Field label="N° de llaves" value={proposal.keys_count} />
            </div>
            <div className="mt-3">
              <span className="text-xs font-medium text-stone-500">Tipologías de habitación</span>
              <ul className="mt-1 space-y-1 text-sm text-stone-700">
                {((roomTypes as ProposalRoomType[] | null) ?? []).map((r) => (
                  <li key={r.id}>
                    {r.name} — {r.area_m2} m²
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section title="Materialidad y sostenibilidad">
            <Field label="Sistema estructural y constructivo" value={proposal.structural_system} />
            <Field label="Estrategia de materiales" value={proposal.materials_strategy} />
            <Field label="Energía y clima" value={proposal.sustainability_energy} />
            <Field label="Agua" value={proposal.sustainability_water} />
            <Field label="Materiales y residuos" value={proposal.sustainability_materials} />
            <Field label="Certificación objetivo" value={proposal.sustainability_certification} />
          </Section>

          <Section title="Cronograma y presupuesto">
            <pre className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-xs text-stone-600">
              {JSON.stringify(proposal.schedule_json, null, 2)}
            </pre>
            <pre className="whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-xs text-stone-600">
              {JSON.stringify(proposal.budget_json, null, 2)}
            </pre>
          </Section>

          <Section title="Archivos">
            <ul className="divide-y divide-stone-100">
              {filesWithUrls.length === 0 && (
                <li className="py-3 text-sm text-stone-400">Sin archivos.</li>
              )}
              {filesWithUrls.map((f) => (
                <li key={f.id} className="flex items-center justify-between py-2 text-sm">
                  <span>
                    {f.file_name}{" "}
                    <span className="text-xs text-stone-400">
                      ({FILE_KIND_LABELS[f.kind] ?? f.kind})
                    </span>
                  </span>
                  {f.url && (
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-700 hover:text-amber-800"
                    >
                      Descargar
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Identidad">
            {identification ? (
              identification.revealed_at ? (
                <div className="space-y-1 text-sm text-stone-700">
                  <p>
                    <span className="font-medium">Firma:</span> {identification.firm_name}
                  </p>
                  <p>
                    <span className="font-medium">Contacto:</span> {identification.contact_name}
                  </p>
                  <p>
                    <span className="font-medium">Correo:</span> {identification.email}
                  </p>
                  <p>
                    <span className="font-medium">Teléfono:</span> {identification.phone}
                  </p>
                  {identification.nit && (
                    <p>
                      <span className="font-medium">NIT:</span> {identification.nit}
                    </p>
                  )}
                  <p className="pt-2 text-xs text-stone-400">
                    Revelada el {new Date(identification.revealed_at).toLocaleString("es-CO")}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-stone-500">
                    Identidad oculta mientras dure la evaluación anónima.
                  </p>
                  <div className="mt-3">
                    <RevealIdentityButton proposalId={id} />
                  </div>
                </div>
              )
            ) : (
              <p className="text-sm text-stone-400">No se ha enviado el formulario de identificación.</p>
            )}
          </Section>
        </div>

        <div>
          <div className="sticky top-6 rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-stone-900">Rúbrica de evaluación</h2>
            <p className="mt-1 text-xs text-stone-500">
              {(evaluations?.length ?? 0)} evaluación(es) registrada(s) de otros evaluadores.
            </p>
            <div className="mt-5">
              <EvaluationForm proposalId={id} myEvaluation={myEvaluation} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-stone-900">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div>
      <span className="block text-xs font-medium text-stone-500">{label}</span>
      <p className="mt-0.5 whitespace-pre-wrap text-sm text-stone-800">{value || "—"}</p>
    </div>
  );
}
