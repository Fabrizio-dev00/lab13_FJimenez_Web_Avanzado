// Protege las rutas privadas. Si no hay sesión, NextAuth redirige a /signIn.
import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/signIn" },
});

export const config = {
  matcher: ["/dashboard", "/profile"],
};
