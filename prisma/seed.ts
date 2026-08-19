import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@plataforma.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "mude-esta-senha";

  const adminHash = await bcrypt.hash(adminPassword, 10);
  const admin = await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Administrador",
      role: "ADMIN",
      passwordHash: adminHash,
    },
  });
  console.log(`Administrador pronto: ${admin.email}`);

  const studentHash = await bcrypt.hash("estudante123", 10);
  const student = await db.user.upsert({
    where: { email: "aluno@plataforma.local" },
    update: {},
    create: {
      email: "aluno@plataforma.local",
      matricula: "2026001",
      name: "Aluno Exemplo",
      role: "STUDENT",
      passwordHash: studentHash,
    },
  });
  console.log(`Aluno de teste pronto: ${student.email} / matrícula ${student.matricula}`);

  const subject = await db.subject.upsert({
    where: { slug: "hematologia" },
    update: {},
    create: {
      name: "Hematologia",
      slug: "hematologia",
      description: "Estudo do sangue, dos órgãos hematopoiéticos e das doenças relacionadas.",
    },
  });

  const module1 = await db.module.upsert({
    where: { id: "seed-modulo-leucocitos" },
    update: {},
    create: {
      id: "seed-modulo-leucocitos",
      subjectId: subject.id,
      name: "Leucócitos",
      order: 1,
    },
  });

  const content1 = await db.content.upsert({
    where: { id: "seed-conteudo-leucocitos" },
    update: {},
    create: {
      id: "seed-conteudo-leucocitos",
      moduleId: module1.id,
      title: "Leucócitos e suas funções",
      subtitle: "Neutrófilos, eosinófilos, basófilos, monócitos e linfócitos",
      body: "Os leucócitos são as células brancas do sangue, responsáveis pela defesa do organismo. Cada tipo tem uma função predominante: neutrófilos atuam contra infecções bacterianas, eosinófilos contra parasitoses e em reações alérgicas, basófilos liberam histamina em processos alérgicos, monócitos realizam fagocitose e originam macrófagos nos tecidos, e linfócitos respondem pela imunidade específica.",
      summary: "Cinco tipos de leucócitos, cada um com um papel definido na defesa do organismo.",
      status: "PUBLISHED",
      order: 1,
      publishedAt: new Date(),
    },
  });

  await db.quiz.upsert({
    where: { contentId: content1.id },
    update: {},
    create: {
      contentId: content1.id,
      title: "Quiz de Leucócitos",
      questions: {
        create: [
          {
            statement: "Qual leucócito é o mais abundante no sangue e atua contra infecções bacterianas?",
            type: "MULTIPLE_CHOICE",
            difficulty: "facil",
            topic: "Neutrófilos",
            explanation: "Os neutrófilos são a primeira linha de defesa contra bactérias e o tipo mais abundante.",
            order: 1,
            answers: {
              create: [
                { text: "Neutrófilo", isCorrect: true, order: 1 },
                { text: "Eosinófilo", isCorrect: false, order: 2 },
                { text: "Basófilo", isCorrect: false, order: 3 },
                { text: "Monócito", isCorrect: false, order: 4 },
              ],
            },
          },
          {
            statement: "Qual leucócito dá origem aos macrófagos nos tecidos?",
            type: "MULTIPLE_CHOICE",
            difficulty: "medio",
            topic: "Monócitos",
            explanation: "O monócito, ao migrar para os tecidos, se diferencia em macrófago.",
            order: 2,
            answers: {
              create: [
                { text: "Linfócito", isCorrect: false, order: 1 },
                { text: "Monócito", isCorrect: true, order: 2 },
                { text: "Neutrófilo", isCorrect: false, order: 3 },
                { text: "Eosinófilo", isCorrect: false, order: 4 },
              ],
            },
          },
        ],
      },
    },
  });

  // SQLite não suporta o argumento `skipDuplicates` em createMany (esse
  // argumento só existe para bancos com suporte a "ON CONFLICT DO NOTHING"
  // em lote, como Postgres e MySQL). Para continuar idempotente no SQLite,
  // cada flashcard recebe um id fixo e determinístico, e é gravado com
  // upsert: na primeira execução cria, nas seguintes apenas confirma que
  // já existe, sem duplicar e sem lançar erro.
  const flashcardsSeed = [
    {
      id: "seed-flashcard-neutrofilo",
      front: "Neutrófilo",
      back: "Leucócito mais abundante. Primeira linha de defesa contra infecções bacterianas.",
    },
    {
      id: "seed-flashcard-eosinofilo",
      front: "Eosinófilo",
      back: "Aumenta em parasitoses e reações alérgicas.",
    },
    {
      id: "seed-flashcard-basofilo",
      front: "Basófilo",
      back: "Libera histamina em reações alérgicas.",
    },
  ];

  for (const flashcard of flashcardsSeed) {
    await db.flashcard.upsert({
      where: { id: flashcard.id },
      update: {
        front: flashcard.front,
        back: flashcard.back,
        contentId: content1.id,
      },
      create: {
        id: flashcard.id,
        contentId: content1.id,
        front: flashcard.front,
        back: flashcard.back,
      },
    });
  }

  // Mesmo raciocínio para as referências: id fixo + upsert no lugar de
  // createMany com skipDuplicates.
  const referencesSeed = [
    {
      id: "seed-referencia-hoffbrand",
      type: "BOOK" as const,
      citation: "HOFFBRAND, A. V.; MOSS, P. A. H. Fundamentos em Hematologia. 7. ed.",
    },
  ];

  for (const reference of referencesSeed) {
    await db.reference.upsert({
      where: { id: reference.id },
      update: {
        type: reference.type,
        citation: reference.citation,
        contentId: content1.id,
      },
      create: {
        id: reference.id,
        contentId: content1.id,
        type: reference.type,
        citation: reference.citation,
      },
    });
  }

  console.log("Disciplina de exemplo criada: Hematologia > Leucócitos.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
