import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

/**
 * Camada de armazenamento de arquivos.
 *
 * Implementação atual: disco local, dentro de public/uploads.
 * Isso funciona bem para o primeiro estágio da plataforma, mas não é
 * adequado quando a aplicação rodar em uma hospedagem serverless com
 * sistema de arquivos efêmero (como o Vercel).
 *
 * Para trocar de provedor no futuro (Cloudflare R2, Supabase Storage,
 * S3), basta reimplementar as duas funções abaixo mantendo a mesma
 * assinatura. Nenhum outro arquivo da aplicação precisa mudar.
 */

const UPLOADS_DIR = process.env.UPLOADS_DIR || "./public/uploads";

export async function saveFile(file: File): Promise<{ filePath: string; mimeType: string }> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const safeExt = path.extname(file.name).toLowerCase();
  const fileName = `${crypto.randomUUID()}${safeExt}`;

  const dir = path.resolve(process.cwd(), UPLOADS_DIR);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), buffer);

  return {
    filePath: `/uploads/${fileName}`,
    mimeType: file.type || "application/octet-stream",
  };
}

export const ALLOWED_MATERIAL_TYPES = ["application/pdf"];
export const MAX_MATERIAL_SIZE_BYTES = 25 * 1024 * 1024; // 25MB
