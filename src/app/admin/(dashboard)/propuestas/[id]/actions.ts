"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function saveEvaluation(proposalId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado.");

  const scores = {
    score_concepto: Number(formData.get("score_concepto")),
    score_sitio: Number(formData.get("score_sitio")),
    score_programa: Number(formData.get("score_programa")),
    score_experiencia: Number(formData.get("score_experiencia")),
    score_sostenibilidad: Number(formData.get("score_sostenibilidad")),
    score_viabilidad: Number(formData.get("score_viabilidad")),
  };
  const comments = String(formData.get("comments") ?? "");

  const { error } = await supabase.from("evaluations").upsert(
    {
      proposal_id: proposalId,
      evaluator_id: user.id,
      ...scores,
      comments,
    },
    { onConflict: "proposal_id,evaluator_id" }
  );
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/propuestas/${proposalId}`);
}

export async function revealIdentity(proposalId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("No autenticado.");

  const { error } = await supabase
    .from("identification_forms")
    .update({ revealed_at: new Date().toISOString(), revealed_by: user.id })
    .eq("proposal_id", proposalId);
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/propuestas/${proposalId}`);
}
