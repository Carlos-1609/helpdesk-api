import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import bcrypt from "bcrypt";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const ticketCategories = ["HARDWARE", "SOFTWARE", "ACCESS", "OTHER"];

async function main() {
  const employeeRole = await prisma.userRole.upsert({
    where: { role: "EMPLOYEE" },
    update: {},
    create: { role: "EMPLOYEE" },
  });

  const agentRole = await prisma.userRole.upsert({
    where: { role: "AGENT" },
    update: {},
    create: { role: "AGENT" },
  });

  const categories = await Promise.all(
    ticketCategories.map((category) =>
      prisma.ticketCategory.upsert({
        where: { category },
        update: {},
        create: { category },
      }),
    ),
  );

  const softwareCategory = categories.find(
    (category) => category.category === "SOFTWARE",
  );
  const hardwareCategory = categories.find(
    (category) => category.category === "HARDWARE",
  );

  if (!softwareCategory || !hardwareCategory) {
    throw new Error("Required ticket categories were not seeded");
  }

  const saltRounds = 12;
  const employeePassword = await bcrypt.hash("employee123", saltRounds);
  const firstEmployee = await prisma.user.upsert({
    where: { username: "spike_ol" },
    create: {
      username: "spike_ol",
      passwordHash: employeePassword,
      roleId: employeeRole.id,
    },
    update: {},
  });

  const agentPassword = await bcrypt.hash("agent123", saltRounds);
  await prisma.user.upsert({
    where: { username: "carlos_aoa" },
    create: {
      username: "carlos_aoa",
      passwordHash: agentPassword,
      roleId: agentRole.id,
    },
    update: {},
  });

  await prisma.ticket.upsert({
    where: { id: "seed-ticket-software-issue" },
    create: {
      id: "seed-ticket-software-issue",
      title: "Software Issue",
      description: "The software keeps restarting after 2 hours of use",
      createdById: firstEmployee.id,
      status: "OPEN",
      priority: "HIGH",
      categoryId: softwareCategory.id,
    },
    update: {},
  });

  await prisma.ticket.upsert({
    where: { id: "seed-ticket-hardware-issue" },
    create: {
      id: "seed-ticket-hardware-issue",
      title: "Hardware Issue",
      description: "The hardware is heating too much",
      createdById: firstEmployee.id,
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      categoryId: hardwareCategory.id,
    },
    update: {},
  });

  console.log("Database seed completed successfully.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
