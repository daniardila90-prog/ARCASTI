import { createClient } from "@/lib/supabase/server";
import ComparisonTable, { type ComparisonRow } from "@/components/admin/ComparisonTable";
import type { AreaComponent } from "@/lib/supabase/types";

export default async function CompararPage() {
  const supabase = await createClient();

  const { data: proposals } = await supabase
    .from("proposals")
    .select("id, proposal_code, total_built_area, keys_count")
    .eq("status", "submitted");

  const { data: areas } = await supabase
    .from("proposal_areas")
    .select("proposal_id, component, area_m2");

  const { data: evaluations } = await supabase.from("evaluations").select("proposal_id, total_score");

  const rows: ComparisonRow[] = (proposals ?? []).map((p) => {
    const proposalAreas = (areas ?? []).filter((a) => a.proposal_id === p.id);
    const areaMap: Partial<Record<AreaComponent, number | null>> = {};
    for (const a of proposalAreas) {
      areaMap[a.component as AreaComponent] = a.area_m2;
    }
    const proposalScores = (evaluations ?? [])
      .filter((e) => e.proposal_id === p.id)
      .map((e) => e.total_score);
    const avg_score =
      proposalScores.length > 0
        ? proposalScores.reduce((a, b) => a + b, 0) / proposalScores.length
        : null;

    return {
      id: p.id,
      proposal_code: p.proposal_code,
      total_built_area: p.total_built_area,
      keys_count: p.keys_count,
      avg_score,
      areas: areaMap,
    };
  });

  return (
    <div>
      <h1 className="text-xl font-semibold text-stone-900">Comparar propuestas</h1>
      <p className="mt-1 text-sm text-stone-600">
        Cuadro de áreas y métricas clave de todas las propuestas enviadas, con los mismos
        criterios de comparación.
      </p>
      <div className="mt-6">
        {rows.length === 0 ? (
          <p className="text-sm text-stone-400">Aún no hay propuestas enviadas para comparar.</p>
        ) : (
          <ComparisonTable rows={rows} />
        )}
      </div>
    </div>
  );
}
