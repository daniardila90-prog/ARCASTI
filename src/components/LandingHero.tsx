"use client";

import Link from "next/link";
import { motion } from "motion/react";

export default function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-stone-950 px-4 py-24 text-white sm:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-xs font-medium uppercase tracking-[0.2em] text-amber-500"
        >
          Concurso anónimo · Arcasti
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Concurso de Diseño Arquitectónico
          <br />
          Proyecto Inmobiliario Hotelero
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-xl text-base text-stone-300"
        >
          Presente su propuesta de forma anónima: solo su código la identifica. Su firma se
          registra aparte y no se revela hasta el cierre de la evaluación.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link
            href="/participar"
            className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-6 py-3 text-sm font-medium text-stone-950 transition hover:bg-amber-400"
          >
            Participar
          </Link>
          <a
            href="/plantilla-concurso-hotel.pptx"
            download
            className="inline-flex items-center justify-center rounded-lg border border-stone-700 px-6 py-3 text-sm font-medium text-stone-200 transition hover:border-stone-500 hover:bg-stone-900"
          >
            Descargar plantilla PPTX
          </a>
        </motion.div>
      </div>
    </section>
  );
}
