"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Não autorizado.");
  return user;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createSubjectAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  if (!name) return;

  await db.subject.create({
    data: { name, description: description || null, slug: `${slugify(name)}-${Date.now().toString(36)}` },
  });
  revalidatePath("/admin/disciplinas");
}

export async function deleteSubjectAction(subjectId: string) {
  await requireAdmin();
  await db.subject.delete({ where: { id: subjectId } });
  revalidatePath("/admin/disciplinas");
}

export async function createModuleAction(subjectId: string, formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;

  const count = await db.module.count({ where: { subjectId } });
  await db.module.create({ data: { subjectId, name, order: count + 1 } });
  revalidatePath(`/admin/disciplinas/${subjectId}`);
}

export async function deleteModuleAction(subjectId: string, moduleId: string) {
  await requireAdmin();
  await db.module.delete({ where: { id: moduleId } });
  revalidatePath(`/admin/disciplinas/${subjectId}`);
}
