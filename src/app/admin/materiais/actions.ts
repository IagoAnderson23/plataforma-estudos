"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { saveFile, ALLOWED_MATERIAL_TYPES, MAX_MATERIAL_SIZE_BYTES } from "@/lib/storage";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Não autorizado.");
  return user;
}

export async function uploadMaterialAction(prevState: { error?: string; success?: boolean } | undefined, formData: FormData) {
  const admin = await requireAdmin();

  const title = String(formData.get("title") || "").trim();
  const subjectId = String(formData.get("subjectId") || "");
  const moduleId = String(formData.get("moduleId") || "") || null;
  const description = String(formData.get("description") || "").trim();
  const file = formData.get("file") as File | null;

  if (!title || !subjectId || !file || file.size === 0) {
    return { error: "Preencha o título, a disciplina e selecione um arquivo." };
  }
  if (!ALLOWED_MATERIAL_TYPES.includes(file.type)) {
    return { error: "Apenas arquivos PDF são aceitos." };
  }
  if (file.size > MAX_MATERIAL_SIZE_BYTES) {
    return { error: "O arquivo excede o limite de 25MB." };
  }

  try {
    const { filePath, mimeType } = await saveFile(file);
    await db.material.create({
      data: {
        title,
        description: description || null,
        subjectId,
        moduleId,
        filePath,
        mimeType,
        status: "REVIEW",
        uploadedById: admin.id,
      },
    });
  } catch (err) {
    console.error("Falha no upload de material", err);
    return { error: "Não foi possível enviar o arquivo. Tente novamente." };
  }

  revalidatePath("/admin/materiais");
  return { success: true };
}

export async function setMaterialStatusAction(materialId: string, status: "DRAFT" | "PROCESSING" | "REVIEW" | "PUBLISHED" | "ARCHIVED") {
  await requireAdmin();
  await db.material.update({ where: { id: materialId }, data: { status } });
  revalidatePath("/admin/materiais");
}

export async function toggleMaterialPublicAction(materialId: string, current: boolean) {
  await requireAdmin();
  await db.material.update({ where: { id: materialId }, data: { publicToStudents: !current } });
  revalidatePath("/admin/materiais");
}

export async function linkMaterialToContentAction(materialId: string, contentId: string) {
  await requireAdmin();
  await db.material.update({ where: { id: materialId }, data: { contentId: contentId || null } });
  revalidatePath("/admin/materiais");
}

export async function deleteMaterialAction(materialId: string) {
  await requireAdmin();
  await db.material.delete({ where: { id: materialId } });
  revalidatePath("/admin/materiais");
}
