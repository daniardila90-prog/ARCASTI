import Link from "next/link";
import LandingHero from "@/components/LandingHero";
import FadeInSection from "@/components/FadeInSection";

const REQUISITOS = [
  "Código de propuesta visible (sin nombre ni logo)",
  "Concepto de diseño e idea rectora",
  "Análisis de sitio y zonificación FOH/BOH",
  "Plantas, cortes, fachadas y tipologías",
  "Renders y áreas públicas / amenidades",
  "Cuadro de áreas completo (m² y N° de llaves)",
  "Materialidad, sostenibilidad y cronograma",
  "Formulario de identificación enviado aparte",
];

const SECCIONES = [
  { title: "Concepto de diseño", desc: "La idea rectora y la narrativa de diseño del proyecto." },
  { title: "Análisis de sitio", desc: "Oportunidades, condicionantes y normativa del lote." },
  { title: "Programa hotelero", desc: "Categoría, número de llaves y memoria arquitectónica." },
  { title: "Experiencia del huésped", desc: "El recorrido de la llegada a la habitación y amenidades." },
  { title: "Cuadro de áreas", desc: "Tabla estandarizada para comparar todas las propuestas." },
  { title: "Materialidad y sostenibilidad", desc: "Sistema constructivo y estrategias ambientales." },
  { title: "Cronograma y presupuesto", desc: "Fases del proyecto y orden de magnitud de la inversión." },
  { title: "Archivos de soporte", desc: "PPTX, PDF, plantas, cortes, fachadas y renders." },
];

export default function Home() {
  return (
    <main>
      <LandingHero />

      <FadeInSection className="mx-auto max-w-4xl px-4 py-20">
        <h2 className="text-2xl font-semibold text-stone-900">Cómo funciona</h2>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Su propuesta se evalúa sin conocer la firma. Complete el formulario en línea con la
          misma estructura de la plantilla oficial, adjunte sus archivos y envíe su identidad en
          un formulario separado que solo se revela al cierre de la evaluación.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {SECCIONES.map((s) => (
            <div key={s.title} className="rounded-xl border border-stone-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-stone-900">{s.title}</h3>
              <p className="mt-1.5 text-sm text-stone-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </FadeInSection>

      <FadeInSection className="bg-stone-100">
        <div className="mx-auto max-w-4xl px-4 py-20">
          <h2 className="text-2xl font-semibold text-stone-900">
            Lista de verificación de entrega
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-stone-600">
            Confirme que su propuesta incluye todo lo siguiente antes de enviarla.
          </p>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {REQUISITOS.map((r) => (
              <li key={r} className="flex items-start gap-2.5 text-sm text-stone-700">
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-amber-100 text-xs text-amber-700">
                  ✓
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </FadeInSection>

      <FadeInSection className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-2xl font-semibold text-stone-900">¿Listo para participar?</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-stone-600">
          Complete el formulario de participación en línea. Puede guardar su progreso y continuar
          más tarde con su código de propuesta.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/participar"
            className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-stone-700"
          >
            Participar
          </Link>
          <a
            href="/plantilla-concurso-hotel.pptx"
            download
            className="inline-flex items-center justify-center rounded-lg border border-stone-300 px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
          >
            Descargar plantilla PPTX
          </a>
        </div>
      </FadeInSection>

      <footer className="border-t border-stone-200 px-4 py-10 text-center text-xs text-stone-500">
        Dudas sobre el concurso: contacto@arcasti.co
      </footer>
    </main>
  );
}
