"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface TestRegistration {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: Date;
}

function isTestRegistration(reg: TestRegistration): boolean {
  const lowerName = (reg.fullName || "").toLowerCase();
  const lowerEmail = (reg.email || "").toLowerCase();

  // Check for placeholder patterns in email
  const testPatterns = [
    /^example@/i,
    /^test@/i,
    /^user@/i,
    /^admin@/i,
    /^info@/i,
    /^support@/i,
  ];

  for (const pattern of testPatterns) {
    if (pattern.test(lowerEmail)) return true;
  }

  // Check for common test names in full name
  const testNames = ["test user", "example user", "test registrant", "sample user"];
  if (testNames.some(name => lowerName.includes(name))) return true;

  // Check phone patterns (Saudi: 05..., international: +9665..., +9715..., etc.)
  const phonePatterns = [
    /^05\d{8}$/,      // Saudi mobile
    /^\+9665\d{8}$/, // Saudi international
    /^\+9715\d{8}$/, // UAE
    /^\+1\d{10}$/,   // US/Canada
  ];

  for (const pattern of phonePatterns) {
    if (pattern.test(reg.phone)) return true;
  }

  // Check for very short phone numbers or obviously fake ones
  if ((reg.phone || "").length < 8) return true;

  // Check registration date (very old or very recent test data)
  const now = new Date();
  const diffDays = (now.getTime() - (reg.createdAt || now).getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays > 365 || diffDays < 1) return true;

  return false;
}

async function main() {
  console.log("=== Test Registration Deletion Script ===\n");
  console.log("This script will delete test registrations from the database.\n");
  console.log("⚠️  WARNING: This modifies the database directly!\n");

  // Get all registrations
  const allRegs = await prisma.registration.findMany({
    include: {
      ticket: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Filter test registrations
  const testRegs = allRegs.filter((reg) => isTestRegistration({
    id: reg.id,
    fullName: reg.fullName || "Unknown",
    email: reg.email || "unknown@unknown",
    phone: reg.phone || "unknown",
    createdAt: reg.createdAt,
  }) as any);

  console.log(`Total registrations in DB: ${allRegs.length}`);
  console.log(`Test registrations found: ${testRegs.length}\n`);

  // Show details of test registrations
  if (testRegs.length > 0) {
    console.log("Test registrations to be deleted:\n");
    testRegs.forEach((reg, i) => {
      const dateStr = reg.createdAt ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(reg.createdAt) : "unknown";
      console.log(`${i + 1}. ID: ${reg.id}`);
      console.log(`   Name: ${reg.fullName}`);
      console.log(`   Email: ${reg.email}`);
      console.log(`   Phone: ${reg.phone}`);
      console.log(`   Registered: ${dateStr}`);
      console.log();
    });
  }

  // Ask for confirmation
  if (testRegs.length === 0) {
    console.log("No test registrations found. Nothing to delete.\n");
    await prisma.$disconnect();
    return;
  }

  // Ask for confirmation
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("⚠️  Type 'YES, DELETE TESTS' to confirm deletion, or any other key to cancel:");

  const confirmation = await new Promise<string>((resolve) => {
    readline.question("", (answer: string) => {
      resolve(answer);
    });
  });

  readline.close();

  if (confirmation !== "YES, DELETE TESTS") {
    console.log("Deletion cancelled. No registrations were deleted.\n");
    await prisma.$disconnect();
    return;
  }

  // Delete test registrations
  console.log("\nDeleting test registrations...");

  for (const reg of testRegs) {
    // Also delete associated ticket if exists
    if (reg.ticket?.id) {
      try {
        await prisma.ticket.delete({
          where: { id: reg.ticket.id },
        });
        console.log(`  Deleted ticket: ${reg.ticket.id}`);
      } catch (e) {
        console.log(`  Ticket ${reg.ticket.id} not found, skipping.`);
      }
    }

    await prisma.registration.delete({
      where: { id: reg.id },
    });
    console.log(`  Deleted registration: ${reg.id} (${reg.fullName} - ${reg.email})`);
  }

  // Final summary
  const remainingRegs = await prisma.registration.count();
  console.log(`\n=== Deletion Summary ===`);
  console.log(`  Registrations deleted: ${testRegs.length}`);
  console.log(`  Registrations remaining: ${remainingRegs}`);
  console.log(`  ⚠️  Verify the database is in the expected state before proceeding with further operations.\n`);

  await prisma.$disconnect();
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });