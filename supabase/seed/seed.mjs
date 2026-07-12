// Seed de datos de prueba: 1 admin + 3 propuestas de ejemplo (2 enviadas, 1 en borrador).
// Uso: node --env-file=.env.local supabase/seed/seed.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno.");
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@arcasti.co";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "ArcastiConcurso2026!";

async function ensureAdmin() {
  const { data: existing } = await supabase.auth.admin.listUsers();
  let user = existing.users.find((u) => u.email === ADMIN_EMAIL);

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });
    if (error) throw error;
    user = data.user;
    console.log(`Usuario admin creado: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  } else {
    console.log(`Usuario admin ya existía: ${ADMIN_EMAIL}`);
  }

  const { error: adminInsertError } = await supabase
    .from("admins")
    .upsert({ user_id: user.id, full_name: "Equipo Arcasti" }, { onConflict: "user_id" });
  if (adminInsertError) throw adminInsertError;

  return user.id;
}

const AREA_ROWS = (seed) => [
  { component: "habitaciones", num_espacios: 120, area_m2: 3360 + seed, pct_total: 42 },
  { component: "areas_publicas", num_espacios: 4, area_m2: 850, pct_total: 11 },
  { component: "alimentos_bebidas", num_espacios: 3, area_m2: 620, pct_total: 8 },
  { component: "amenidades", num_espacios: 5, area_m2: 780, pct_total: 10 },
  { component: "salones_eventos", num_espacios: 2, area_m2: 450, pct_total: 6 },
  { component: "boh", num_espacios: 6, area_m2: 900, pct_total: 11 },
  { component: "circulaciones", num_espacios: null, area_m2: 700, pct_total: 9 },
  { component: "estacionamientos", num_espacios: 90, area_m2: 2250, pct_total: 3 },
];

const SAMPLE_PROPOSALS = [
  {
    proposal_code: "ARC-DEMO01",
    status: "submitted",
    concept_idea: "Un refugio urbano que traduce el paisaje local en hospitalidad.",
    concept_development:
      "El proyecto se organiza en torno a un patio central que filtra luz y viento, referenciando los patios coloniales de la región.",
    site_opportunities: "Visuales hacia los cerros orientales, buena orientación solar norte-sur.",
    site_constraints: "Retiro frontal de 5m, altura máxima 8 pisos según POT.",
    category_positioning: "Hotel boutique 4★ / lifestyle",
    proposed_keys: 120,
    program_narrative:
      "Las áreas públicas se ubican en el primer nivel con doble altura; las habitaciones en torres superiores con núcleo central de circulación.",
    guest_experience_narrative:
      "Llegada por un pórtico ajardinado, lobby con doble altura y check-in informal tipo lounge, ascenso directo a habitaciones con vistas.",
    foh_circulation: "Acceso principal por la avenida, vestíbulo único, tres ascensores públicos.",
    boh_circulation: "Muelle de carga posterior, montacargas independiente, corredor de servicio perimetral.",
    structural_system: "Estructura en concreto reforzado con fachada modular prefabricada.",
    materials_strategy: "Piedra local en zócalo, madera y metal en fachada superior; bajo mantenimiento.",
    sustainability_energy: "Paneles solares en cubierta, diseño pasivo para reducir carga de climatización.",
    sustainability_water: "Recolección de aguas lluvias para riego, griferías de bajo consumo.",
    sustainability_materials: "Materiales de bajo impacto, plan de gestión de residuos de obra.",
    sustainability_certification: "EDGE Avanzado",
    schedule_json: {
      anteproyecto_meses: 3,
      proyecto_meses: 6,
      licencias_meses: 4,
      construccion_meses: 24,
      entrega_meses: 1,
    },
    budget_json: [
      { rubro: "Estudios y diseños", costo_estimado: 800000000, observaciones: "" },
      { rubro: "Cimentación y estructura", costo_estimado: 12000000000, observaciones: "" },
      { rubro: "Arquitectura y acabados", costo_estimado: 9000000000, observaciones: "" },
    ],
    total_built_area: 9910,
    keys_count: 120,
    room_types: [
      { name: "Habitación estándar", area_m2: 26 },
      { name: "Habitación superior", area_m2: 32 },
      { name: "Suite", area_m2: 48 },
    ],
    identification: {
      firm_name: "Taller Cerro y Piedra",
      contact_name: "Laura Gómez",
      email: "laura@tallercerroypiedra.co",
      phone: "3001234567",
      nit: "900123456-1",
    },
  },
  {
    proposal_code: "ARC-DEMO02",
    status: "submitted",
    concept_idea: "Hospitalidad como paisaje: el hotel se disuelve en terrazas escalonadas.",
    concept_development:
      "Volumetría escalonada que sigue la topografía del lote, generando terrazas verdes en cada nivel de habitaciones.",
    site_opportunities: "Topografía inclinada aprovechable para terrazas, visuales panorámicas.",
    site_constraints: "Suelo de ladera con restricciones geotécnicas, retiro ambiental de quebrada.",
    category_positioning: "Hotel corporativo 5★",
    proposed_keys: 150,
    program_narrative:
      "Basamento con áreas públicas y centro de convenciones; torres de habitaciones escalonadas hacia atrás siguiendo la pendiente.",
    guest_experience_narrative:
      "Llegada en el nivel superior con lobby mirador, descenso escalonado hacia amenidades y piscina infinita.",
    foh_circulation: "Lobby mirador con ascensores panorámicos hacia cada terraza de habitaciones.",
    boh_circulation: "Vía de servicio independiente en cota inferior con acceso directo a cocina y lavandería.",
    structural_system: "Estructura metálica con losas postensadas para grandes luces en terrazas.",
    materials_strategy: "Concreto visto y vidrio de alto desempeño, vegetación en cada terraza.",
    sustainability_energy: "Fachada de doble piel, ventilación cruzada en zonas comunes.",
    sustainability_water: "Reúso de aguas grises para riego de terrazas verdes.",
    sustainability_materials: "Concreto con contenido reciclado, gestión de escombros certificada.",
    sustainability_certification: "LEED Gold",
    schedule_json: {
      anteproyecto_meses: 4,
      proyecto_meses: 8,
      licencias_meses: 5,
      construccion_meses: 30,
      entrega_meses: 2,
    },
    budget_json: [
      { rubro: "Estudios y diseños", costo_estimado: 1100000000, observaciones: "" },
      { rubro: "Cimentación y estructura", costo_estimado: 18000000000, observaciones: "" },
      { rubro: "Amenidades y mobiliario", costo_estimado: 4000000000, observaciones: "" },
    ],
    total_built_area: 12400,
    keys_count: 150,
    room_types: [
      { name: "Habitación estándar", area_m2: 28 },
      { name: "Habitación superior", area_m2: 34 },
      { name: "Suite panorámica", area_m2: 55 },
    ],
    identification: {
      firm_name: "Estudio Ladera",
      contact_name: "Carlos Restrepo",
      email: "carlos@estudioladera.co",
      phone: "3109876543",
      nit: "900654321-2",
    },
  },
  {
    proposal_code: "ARC-DEMO03",
    status: "draft",
    concept_idea: "Un patio-jardín como corazón del hotel.",
    concept_development: "Propuesta en desarrollo — borrador de trabajo.",
    site_opportunities: "Lote esquinero con doble frente.",
    site_constraints: "Por definir normativa aplicable.",
    category_positioning: "Hotel boutique 3★",
    proposed_keys: 60,
    program_narrative: "En desarrollo.",
    guest_experience_narrative: "En desarrollo.",
    foh_circulation: "En desarrollo.",
    boh_circulation: "En desarrollo.",
    structural_system: "Por definir.",
    materials_strategy: "Por definir.",
    sustainability_energy: "Por definir.",
    sustainability_water: "Por definir.",
    sustainability_materials: "Por definir.",
    sustainability_certification: "",
    schedule_json: {},
    budget_json: [],
    total_built_area: null,
    keys_count: null,
    room_types: [],
    identification: null,
  },
];

async function seedProposals() {
  for (const [i, sample] of SAMPLE_PROPOSALS.entries()) {
    const { room_types, identification, ...proposalData } = sample;

    const { data: existing } = await supabase
      .from("proposals")
      .select("id")
      .eq("proposal_code", sample.proposal_code)
      .maybeSingle();
    if (existing) {
      console.log(`Propuesta ${sample.proposal_code} ya existía, se omite.`);
      continue;
    }

    const { data: proposal, error } = await supabase
      .from("proposals")
      .insert({
        ...proposalData,
        submitted_at: sample.status === "submitted" ? new Date().toISOString() : null,
      })
      .select("id")
      .single();
    if (error) throw error;

    if (AREA_ROWS(i).length > 0 && sample.status === "submitted") {
      const { error: areasError } = await supabase
        .from("proposal_areas")
        .insert(AREA_ROWS(i * 10).map((a) => ({ ...a, proposal_id: proposal.id })));
      if (areasError) throw areasError;
    }

    if (room_types.length > 0) {
      const { error: roomTypesError } = await supabase
        .from("proposal_room_types")
        .insert(room_types.map((r) => ({ ...r, proposal_id: proposal.id })));
      if (roomTypesError) throw roomTypesError;
    }

    if (identification) {
      const { error: idError } = await supabase
        .from("identification_forms")
        .insert({ ...identification, proposal_id: proposal.id });
      if (idError) throw idError;
    }

    console.log(`Propuesta ${sample.proposal_code} creada (${sample.status}).`);
  }
}

async function main() {
  const adminId = await ensureAdmin();
  await seedProposals();
  console.log("\nSeed completo.");
  console.log(`Login admin → ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`Admin user_id: ${adminId}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
