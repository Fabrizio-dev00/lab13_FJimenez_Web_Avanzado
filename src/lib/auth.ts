// Configuración central de NextAuth: proveedores, callbacks y sesión.
// Se mantiene aquí (y no dentro de route.ts) porque los route handlers de
// Next.js sólo deben exportar métodos HTTP. Así podemos importar authOptions
// desde server components y middleware sin romper el build.
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

// Política de bloqueo: tras MAX_ATTEMPTS intentos fallidos, la cuenta se
// bloquea durante LOCK_MINUTES minutos.
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID as string,
      clientSecret: process.env.GITHUB_SECRET as string,
    }),
    CredentialsProvider({
      name: "Credenciales",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Ingresa tu email y contraseña.");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        // No revelamos si el email existe o no: mismo mensaje genérico.
        if (!user || !user.password) {
          throw new Error("Credenciales inválidas.");
        }

        // ¿Cuenta bloqueada por intentos fallidos?
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          const minutos = Math.ceil(
            (user.lockedUntil.getTime() - Date.now()) / 60000
          );
          throw new Error(
            `Cuenta bloqueada por demasiados intentos. Intenta en ${minutos} min.`
          );
        }

        const valido = await bcrypt.compare(credentials.password, user.password);

        if (!valido) {
          const intentos = user.failedAttempts + 1;
          const debeBloquear = intentos >= MAX_ATTEMPTS;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedAttempts: debeBloquear ? 0 : intentos,
              lockedUntil: debeBloquear
                ? new Date(Date.now() + LOCK_MINUTES * 60000)
                : null,
            },
          });

          if (debeBloquear) {
            throw new Error(
              `Cuenta bloqueada por ${LOCK_MINUTES} minutos tras ${MAX_ATTEMPTS} intentos fallidos.`
            );
          }
          throw new Error(
            `Credenciales inválidas. Te quedan ${MAX_ATTEMPTS - intentos} intento(s).`
          );
        }

        // Login correcto: reiniciamos el contador de intentos.
        if (user.failedAttempts > 0 || user.lockedUntil) {
          await prisma.user.update({
            where: { id: user.id },
            data: { failedAttempts: 0, lockedUntil: null },
          });
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  // CredentialsProvider exige estrategia JWT (no sesiones en BD).
  session: { strategy: "jwt" },
  pages: {
    signIn: "/signIn",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
