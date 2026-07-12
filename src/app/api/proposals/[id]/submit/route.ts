import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { identificationSchema } from "@/lib/validation/wizard";

type RouteParams = { params: Promise<{ id: string }> };

const REQUIRED_PROPOSAL_FIELDS = [
  "concept_idea",
  "concept_development",
  "site_opportunities",
  "site_constraints",
  "category_positioning",
  "proposed_keys",
  "program_narrative",
  "guest_experience_narrative",
  "foh_circulation",
  "boh_circulation",
  "structural_system",
  "materials_strategy",
  "sustainability_energy",
  "sustainability_water",
  "sustainability_materials",
  "total_built_area",
  "keys_count",
] as const;

export async function POST(req: Request, { params }: RouteParams) {
  const { id } = await params;
  const body = await req.json();
  const parsed = identificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const supabase = createAdminClient();

  const { data: proposal, error: fetchError } = await supabase
    .from("proposals")
    .select("*")
    .eq("id", id)
    .single();
  if (fetchError || !proposal) {
    return NextResponse.json({ error: "Propuesta no encontrada." }, { status: 404 });
  }
  if (proposal.status === "submitted") {
    return NextResponse.json({ error: "Esta propuesta ya fue enviada." }, { status: 409 });
  }

  const missing = REQUIRED_PROPOSAL_FIELDS.filter(
    (field) => proposal[field] === null || proposal[field] === undefined || proposal[field] === ""
  );
  const { count: areasCount } = await supabase
    .from("proposal_areas")
    .select("id", { count: "exact", head: true })
    .eq("proposal_id", id);
  const { count: filesCount } = await supabase
    .from("proposal_files")
    .select("id", { count: "exact", head: true })
    .eq("proposal_id", id);

  if (missing.length > 0 || !areasCount || !filesCount) {
    return NextResponse.json(
      {
        error: "La propuesta está incompleta.",
        missing_fields: missing,
        missing_areas: !areasCount,
        missing_files: !filesCount,
      },
      { status: 422 }
    );
  }

  const { error: identificationError } = await supabase.from("identification_forms").insert({
    proposal_id: id,
    firm_name: parsed.data.firm_name,
    contact_name: parsed.data.contact_name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    nit: parsed.data.nit,
  });
  if (identificationError) {
    return NextResponse.json({ error: identificationError.message }, { status: 500 });
  }

  const { error: updateError } = await supabase
    .from("proposals")
    .update({ status: "submitted", submitted_at: new Date().toISOString() })
    .eq("id", id);
  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, proposal_code: proposal.proposal_code });
}
