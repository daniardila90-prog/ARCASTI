import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  areasSchema,
  conceptSiteSchema,
  materialitySchema,
  programSchema,
} from "@/lib/validation/wizard";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteParams) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: proposal, error }, { data: areas }, { data: roomTypes }] = await Promise.all([
    supabase.from("proposals").select("*").eq("id", id).single(),
    supabase.from("proposal_areas").select("*").eq("proposal_id", id),
    supabase.from("proposal_room_types").select("*").eq("proposal_id", id),
  ]);

  if (error || !proposal) {
    return NextResponse.json({ error: "Propuesta no encontrada." }, { status: 404 });
  }

  return NextResponse.json({ proposal, areas: areas ?? [], room_types: roomTypes ?? [] });
}

export async function PATCH(req: Request, { params }: RouteParams) {
  const { id } = await params;
  const body = await req.json();
  const step = body?.step as string | undefined;
  const supabase = createAdminClient();

  const { data: existing, error: fetchError } = await supabase
    .from("proposals")
    .select("id, status")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Propuesta no encontrada." }, { status: 404 });
  }
  if (existing.status === "submitted") {
    return NextResponse.json(
      { error: "Esta propuesta ya fue enviada y no se puede editar." },
      { status: 409 }
    );
  }

  if (step === "concept") {
    const parsed = conceptSiteSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
    }
    const { error } = await supabase.from("proposals").update(parsed.data).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (step === "program") {
    const parsed = programSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
    }
    const { error } = await supabase.from("proposals").update(parsed.data).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (step === "areas") {
    const parsed = areasSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
    }
    const { areas, room_types, total_built_area, keys_count } = parsed.data;

    const { error: proposalError } = await supabase
      .from("proposals")
      .update({ total_built_area, keys_count })
      .eq("id", id);
    if (proposalError) return NextResponse.json({ error: proposalError.message }, { status: 500 });

    await supabase.from("proposal_areas").delete().eq("proposal_id", id);
    await supabase.from("proposal_room_types").delete().eq("proposal_id", id);

    const { error: areasError } = await supabase
      .from("proposal_areas")
      .insert(areas.map((a) => ({ ...a, proposal_id: id })));
    if (areasError) return NextResponse.json({ error: areasError.message }, { status: 500 });

    const { error: roomTypesError } = await supabase
      .from("proposal_room_types")
      .insert(room_types.map((r) => ({ ...r, proposal_id: id })));
    if (roomTypesError)
      return NextResponse.json({ error: roomTypesError.message }, { status: 500 });

    return NextResponse.json({ ok: true });
  }

  if (step === "materiality") {
    const parsed = materialitySchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
    }
    const { error } = await supabase.from("proposals").update(parsed.data).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Paso desconocido." }, { status: 400 });
}
