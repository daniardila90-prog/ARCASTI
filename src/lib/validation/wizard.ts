import { z } from "zod";

export const conceptSiteSchema = z.object({
  concept_idea: z.string().min(1, "Escribe la idea rectora.").max(300),
  concept_development: z.string().min(1, "Describe el desarrollo del concepto."),
  site_opportunities: z.string().min(1, "Describe las oportunidades del sitio."),
  site_constraints: z.string().min(1, "Describe los condicionantes y normativa."),
});
export type ConceptSiteValues = z.infer<typeof conceptSiteSchema>;

export const programSchema = z.object({
  category_positioning: z.string().min(1, "Indica la categoría / posicionamiento."),
  proposed_keys: z.coerce.number().int().positive("Debe ser un número mayor a 0."),
  program_narrative: z.string().min(1, "Describe la memoria arquitectónica."),
  guest_experience_narrative: z.string().min(1, "Describe la experiencia del huésped."),
  foh_circulation: z.string().min(1, "Describe la circulación del huésped (FOH)."),
  boh_circulation: z.string().min(1, "Describe la circulación de servicio (BOH)."),
});
export type ProgramValues = z.infer<typeof programSchema>;

const AREA_COMPONENT_VALUES = [
  "habitaciones",
  "areas_publicas",
  "alimentos_bebidas",
  "amenidades",
  "salones_eventos",
  "boh",
  "circulaciones",
  "estacionamientos",
] as const;

export const areaRowSchema = z.object({
  component: z.enum(AREA_COMPONENT_VALUES),
  num_espacios: z.coerce.number().int().nonnegative().nullable().optional(),
  area_m2: z.coerce.number().nonnegative().nullable().optional(),
  pct_total: z.coerce.number().min(0).max(100).nullable().optional(),
  observaciones: z.string().optional(),
});

export const roomTypeSchema = z.object({
  name: z.string().min(1, "Nombre de la tipología requerido."),
  area_m2: z.coerce.number().positive("El área debe ser mayor a 0."),
});

export const areasSchema = z.object({
  areas: z.array(areaRowSchema).min(1),
  room_types: z.array(roomTypeSchema).min(1, "Agrega al menos una tipología de habitación."),
  total_built_area: z.coerce.number().positive("Indica el área total construida."),
  keys_count: z.coerce.number().int().positive("Indica el número de llaves."),
});
export type AreasValues = z.infer<typeof areasSchema>;

export const materialitySchema = z.object({
  structural_system: z.string().min(1, "Describe el sistema estructural y constructivo."),
  materials_strategy: z.string().min(1, "Describe la estrategia de materiales."),
  sustainability_energy: z.string().min(1, "Describe la estrategia de energía y clima."),
  sustainability_water: z.string().min(1, "Describe la estrategia de agua."),
  sustainability_materials: z.string().min(1, "Describe materiales y residuos."),
  sustainability_certification: z.string().optional(),
  schedule_json: z.object({
    anteproyecto_meses: z.coerce.number().nonnegative().optional(),
    proyecto_meses: z.coerce.number().nonnegative().optional(),
    licencias_meses: z.coerce.number().nonnegative().optional(),
    construccion_meses: z.coerce.number().nonnegative().optional(),
    entrega_meses: z.coerce.number().nonnegative().optional(),
  }),
  budget_json: z
    .array(
      z.object({
        rubro: z.string().min(1),
        costo_estimado: z.coerce.number().nonnegative(),
        observaciones: z.string().optional(),
      })
    )
    .min(1, "Agrega al menos un rubro de presupuesto."),
});
export type MaterialityValues = z.infer<typeof materialitySchema>;

export const identificationSchema = z.object({
  firm_name: z.string().min(1, "Nombre de la firma requerido."),
  contact_name: z.string().min(1, "Nombre de contacto requerido."),
  email: z.string().email("Correo inválido."),
  phone: z.string().min(1, "Teléfono requerido."),
  nit: z.string().optional(),
});
export type IdentificationValues = z.infer<typeof identificationSchema>;
