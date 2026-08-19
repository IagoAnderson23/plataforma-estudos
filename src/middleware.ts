import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "plataforma_session";

function getSecretKey() {
  return new TextEncoder().encode(process.env.SESSION_SECRET || "");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isAlunoRoute = pathname.startsWith("/aluno");
  if (!isAdminRoute && !isAlunoRoute) return NextResponse.next();

  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const role = payload.role as string;

    // Um aluno nunca pode alcançar rotas administrativas, mesmo com URL direta.
    if (isAdminRoute && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/aluno", request.url));
    }
    if (isAlunoRoute && role !== "STUDENT") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/aluno/:path*"],
};
