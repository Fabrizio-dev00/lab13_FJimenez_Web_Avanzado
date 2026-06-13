import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const nombre = session?.user?.name ?? "Usuario";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-6 py-12">
      <div className="mx-auto max-w-4xl">
        {/* Hero de bienvenida */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-200/40">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 blur-2xl" />
          <div className="relative flex items-center gap-5">
            {session?.user?.image ? (
              <Image
                height={64}
                width={64}
                src={session.user.image}
                alt="Profile"
                className="h-16 w-16 rounded-full object-cover ring-4 ring-white shadow-md"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold text-white shadow-md">
                {nombre.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-indigo-600">Dashboard</p>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Hola, {nombre} 👋
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                {session?.user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* Tarjetas informativas */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Estado</p>
            <p className="mt-1 flex items-center gap-2 text-lg font-semibold text-slate-900">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Autenticado
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Sesión</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">Activa (JWT)</p>
          </div>
          <Link
            href="/profile"
            className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">Tu perfil</p>
            <p className="mt-1 text-lg font-semibold text-indigo-600 group-hover:text-indigo-700">
              Ver detalles →
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
