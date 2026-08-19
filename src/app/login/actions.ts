"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { verifyPassword, createSession, destroySession } from "@/lib/auth";

export async function loginAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
) {
  const identifier = String(formData.get("identifier") || "").trim();
  const password = String(formData.get("password") || "");

  if (!identifier || !password) {
    return {
      error: "Informe seu e-mail ou matrícula e a senha.",
    };
  }

  const user = await db.user.findFirst({
    where: {
      OR: [
        { email: identifier },
        { matricula: identifier },
      ],
    },
  });

  if (!user || !user.active) {
    return {
      error:
        "Não foi possível entrar. Confira seus dados e tente novamente.",
    };
  }

  const validPassword = await verifyPassword(
    password,
    user.passwordHash
  );

  if (!validPassword) {
    return {
      error:
        "Não foi possível entrar. Confira seus dados e tente novamente.",
    };
  }

  const role = user.role === "ADMIN" ? "ADMIN" : "STUDENT";

  await createSession({
    userId: user.id,
    role,
  });

  redirect(role === "ADMIN" ? "/admin" : "/aluno");
}

export async function logoutAction() {
  destroySession();
  redirect("/login");
}