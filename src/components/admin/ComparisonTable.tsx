"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AREA_COMPONENTS, type AreaComponent } from "@/lib/supabase/types";

export interface ComparisonRow {
  id: string;
  proposal_code: string;
  total_built_area: number | null;
  keys_count: number | null;
  avg_score: number | null;
  areas: Partial<Record<AreaComponent, number | null>>;
}

type SortKey = "proposal_code" | "total_built_area" | "keys_count" | "avg_score" | "area_per_key";

export default function ComparisonTable({ rows }: { rows: ComparisonRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("proposal_code");
  const [asc, setAsc] = useState(true);

  const sorted = useMemo(() => {
    const withDerived = rows.map((r) => ({
      ...r,
      area_per_key:
        r.total_built_area && r.keys_count ? r.total_built_area / r.keys_count : null,
    }));
    return withDerived.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "string" || typeof bv === "string") {
        return asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
      }
      return asc ? Number(av) - Number(bv) : Number(bv) - Number(av);
    });
  }, [rows, sortKey, asc]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setAsc((a) => !a);
    else {
      setSortKey(key);
      setAsc(true);
    }
  }

  function exportCsv() {
    const headers = [
      "codigo",
      "area_total_m2",
      "num_llaves",
      "indice_m2_llave",
      "puntaje_promedio",
      ...AREA_COMPONENTS.map((c) => c.value),
    ];
    const lines = sorted.map((r) =>
      [
        r.proposal_code,
        r.total_built_area ?? "",
        r.keys_count ?? "",
        r.area_per_key ? r.area_per_key.toFixed(1) : "",
        r.avg_score ? r.avg_score.toFixed(1) : "",
        ...AREA_COMPONENTS.map((c) => r.areas[c.value] ?? ""),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "propuestas-comparacion.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          onClick={exportCsv}
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Exportar CSV
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full min-w-[960px] text-sm">
          <thead className="bg-stone-50 text-left text-xs text-stone-500">
            <tr>
              <SortableTh label="Código" sortKey="proposal_code" current={sortKey} asc={asc} onClick={toggleSort} />
              <SortableTh label="Área total (m²)" sortKey="total_built_area" current={sortKey} asc={asc} onClick={toggleSort} />
              <SortableTh label="N° llaves" sortKey="keys_count" current={sortKey} asc={asc} onClick={toggleSort} />
              <SortableTh label="m²/llave" sortKey="area_per_key" current={sortKey} asc={asc} onClick={toggleSort} />
              <SortableTh label="Puntaje" sortKey="avg_score" current={sortKey} asc={asc} onClick={toggleSort} />
              {AREA_COMPONENTS.map((c) => (
                <th key={c.value} className="px-3 py-2 font-medium">
                  {c.label}
                </th>
              ))}
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.id} className="border-t border-stone-100">
                <td className="px-3 py-2 font-medium text-stone-800">{r.proposal_code}</td>
                <td className="px-3 py-2 text-stone-600">{r.total_built_area ?? "—"}</td>
                <td className="px-3 py-2 text-stone-600">{r.keys_count ?? "—"}</td>
                <td className="px-3 py-2 text-stone-600">
                  {r.area_per_key ? r.area_per_key.toFixed(1) : "—"}
                </td>
                <td className="px-3 py-2 text-stone-600">
                  {r.avg_score ? r.avg_score.toFixed(1) : "Sin evaluar"}
                </td>
                {AREA_COMPONENTS.map((c) => (
                  <td key={c.value} className="px-3 py-2 text-stone-600">
                    {r.areas[c.value] ?? "—"}
                  </td>
                ))}
                <td className="px-3 py-2 text-right">
                  <Link
                    href={`/admin/propuestas/${r.id}`}
                    className="text-sm font-medium text-amber-700 hover:text-amber-800"
                  >
                    Ver →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SortableTh({
  label,
  sortKey,
  current,
  asc,
  onClick,
}: {
  label: string;
  sortKey: SortKey;
  current: SortKey;
  asc: boolean;
  onClick: (key: SortKey) => void;
}) {
  return (
    <th className="px-3 py-2 font-medium">
      <button onClick={() => onClick(sortKey)} className="flex items-center gap-1 hover:text-stone-800">
        {label}
        {current === sortKey && <span>{asc ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
}
