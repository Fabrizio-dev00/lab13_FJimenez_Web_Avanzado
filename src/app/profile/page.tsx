import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Image from "next/image";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const nombre = session?.user?.name ?? "Usuario";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-slate-50 to-slate-100 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40">
          {/* Cabecera con gradiente */}
          <div className="h-28 bg-gradient-to-r from-indigo-500 to-violet-600" />

          <div className="px-8 pb-8">
            {/* Avatar superpuesto */}
            <div className="-mt-12 mb-4">
              {session?.user?.image ? (
                <Image
                  height={96}
                  width={96}
                  src={session.user.image}
                  alt="Profile"
                  className="h-24 w-24 rounded-full object-cover ring-4 ring-white shadow-lg"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-3xl font-bold text-white ring-4 ring-white shadow-lg">
                  {nombre.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {nombre}
            </h1>
            <p className="text-sm text-slate-500">{session?.user?.email}</p>

            {/* Detalles */}
            <dl className="mt-8 divide-y divide-slate-100">
              <div className="flex items-center justify-between py-3">
                <dt className="text-sm font-medium text-slate-500">Nombre</dt>
                <dd className="text-sm font-medium text-slate-900">{nombre}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-sm font-medium text-slate-500">Email</dt>
                <dd className="text-sm font-medium text-slate-900">
                  {session?.user?.email}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-sm font-medium text-slate-500">
                  Tipo de sesión
                </dt>
                <dd className="text-sm font-medium text-slate-900">JWT</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
