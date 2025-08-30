// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice",
      password: "hashedpassword123"
    }
  });

  await prisma.post.createMany({
    data: [
      { title: "Hello World", content: "First post", authorId: alice.id },
      { title: "Second Post", content: "Another post", authorId: alice.id }
    ]
  });

  console.log("Seeded users and posts");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());