import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Propuesta enviada — Concurso Arcasti",
};

export default async function ConfirmacionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          ✓
        </div>
        <h1 className="mt-4 text-xl font-semibold text-stone-900">Propuesta enviada</h1>
        <p className="mt-2 text-sm text-stone-600">
          Su propuesta fue recibida correctamente. Conserve su código de propuesta: lo usaremos
          para todas las comunicaciones sobre esta entrega.
        </p>
        {code && (
          <p className="mt-4 text-2xl font-semibold tracking-wide text-amber-800">{code}</p>
        )}
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-stone-700"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
