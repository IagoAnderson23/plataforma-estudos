"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Não autorizado.");
  return user;
}

export async function createStudentAction(prevState: { error?: string; success?: boolean } | undefined, formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const matricula = String(formData.get("matricula") || "").trim();
  const password = String(formData.get("password") || "");

  if (!name || !email || !password) {
    return { error: "Nome, e-mail e senha são obrigatórios." };
  }
  if (password.length < 6) {
    return { error: "A senha deve ter pelo menos 6 caracteres." };
  }

  const existing = await db.user.findFirst({
    where: { OR: [{ email }, ...(matricula ? [{ matricula }] : [])] },
  });
  if (existing) {
    return { error: "Já existe um aluno com este e-mail ou matrícula." };
  }

  const passwordHash = await hashPassword(password);
  await db.user.create({
    data: { name, email, matricula: matricula || null, passwordHash, role: "STUDENT" },
  });

  revalidatePath("/admin/alunos");
  return { success: true };
}

export async function toggleStudentActiveAction(studentId: string, current: boolean) {
  await requireAdmin();
  await db.user.update({ where: { id: studentId }, data: { active: !current } });
  revalidatePath("/admin/alunos");
}
