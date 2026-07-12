export type ProposalStatus = "draft" | "submitted";

export type AreaComponent =
  | "habitaciones"
  | "areas_publicas"
  | "alimentos_bebidas"
  | "amenidades"
  | "salones_eventos"
  | "boh"
  | "circulaciones"
  | "estacionamientos";

export const AREA_COMPONENTS: { value: AreaComponent; label: string }[] = [
  { value: "habitaciones", label: "Habitaciones" },
  { value: "areas_publicas", label: "Áreas públicas (lobby, recepción)" },
  { value: "alimentos_bebidas", label: "Alimentos y bebidas (rest./bar/cocina)" },
  { value: "amenidades", label: "Amenidades (spa, gimnasio, piscina)" },
  { value: "salones_eventos", label: "Salones de eventos / reuniones" },
  { value: "boh", label: "Back of House (servicios, lavandería)" },
  { value: "circulaciones", label: "Circulaciones" },
  { value: "estacionamientos", label: "Estacionamientos" },
];

export type FileKind = "pptx" | "pdf" | "render" | "planta" | "corte" | "fachada" | "otro";

export interface ScheduleJson {
  anteproyecto_meses?: number;
  proyecto_meses?: number;
  licencias_meses?: number;
  construccion_meses?: number;
  entrega_meses?: number;
}

export interface BudgetLine {
  rubro: string;
  costo_estimado: number;
  observaciones?: string;
}

export interface Proposal {
  id: string;
  proposal_code: string;
  status: ProposalStatus;
  concept_idea: string | null;
  concept_development: string | null;
  site_opportunities: string | null;
  site_constraints: string | null;
  category_positioning: string | null;
  proposed_keys: number | null;
  program_narrative: string | null;
  guest_experience_narrative: string | null;
  foh_circulation: string | null;
  boh_circulation: string | null;
  structural_system: string | null;
  materials_strategy: string | null;
  sustainability_energy: string | null;
  sustainability_water: string | null;
  sustainability_materials: string | null;
  sustainability_certification: string | null;
  schedule_json: ScheduleJson;
  budget_json: BudgetLine[];
  total_built_area: number | null;
  keys_count: number | null;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
}

export interface ProposalArea {
  id: string;
  proposal_id: string;
  component: AreaComponent;
  num_espacios: number | null;
  area_m2: number | null;
  pct_total: number | null;
  observaciones: string | null;
}

export interface ProposalRoomType {
  id: string;
  proposal_id: string;
  name: string;
  area_m2: number | null;
}

export interface ProposalFile {
  id: string;
  proposal_id: string;
  kind: FileKind;
  storage_path: string;
  file_name: string;
  uploaded_at: string;
}

export interface IdentificationForm {
  id: string;
  proposal_id: string;
  firm_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  nit: string | null;
  submitted_at: string;
  revealed_at: string | null;
  revealed_by: string | null;
}

export interface Evaluation {
  id: string;
  proposal_id: string;
  evaluator_id: string;
  score_concepto: number;
  score_sitio: number;
  score_programa: number;
  score_experiencia: number;
  score_sostenibilidad: number;
  score_viabilidad: number;
  total_score: number;
  comments: string | null;
  created_at: string;
  updated_at: string;
}

export const EVALUATION_CRITERIA: { key: keyof Pick<
  Evaluation,
  | "score_concepto"
  | "score_sitio"
  | "score_programa"
  | "score_experiencia"
  | "score_sostenibilidad"
  | "score_viabilidad"
>; label: string; hint: string }[] = [
  { key: "score_concepto", label: "Concepto de diseño", hint: "Claridad e idea rectora" },
  { key: "score_sitio", label: "Análisis de sitio", hint: "Respuesta al lote y entorno" },
  { key: "score_programa", label: "Programa hotelero", hint: "Resolución del programa y llaves" },
  { key: "score_experiencia", label: "Experiencia del huésped", hint: "Recorrido y momentos clave" },
  { key: "score_sostenibilidad", label: "Sostenibilidad", hint: "Estrategias ambientales" },
  { key: "score_viabilidad", label: "Viabilidad", hint: "Cronograma, presupuesto y áreas" },
];
