/**
 * Creates (or resets) the first super admin. Run once against a fresh
 * database, or whenever you need to recover access:
 *
 *   DATABASE_URL="postgresql://..." \
 *   ADMIN_EMAIL="you@segunobadje.org" \
 *   ADMIN_PASSWORD="a-strong-password" \
 *   node scripts/seed-admin.js
 */
const { PrismaClient } = require("../generated/prisma/client");
const { PrismaNeon } = require("@prisma/adapter-neon");
const bcrypt = require("bcrypt");

async function main() {
  const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD.");
    process.exit(1);
  }
  if (ADMIN_PASSWORD.length < 10) {
    console.error("Use a password of at least 10 characters.");
    process.exit(1);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaNeon({ connectionString: DATABASE_URL }),
  });

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.admin.upsert({
    where: { email: ADMIN_EMAIL },
    update: { password: hash, isAdmin: true, isSuperAdmin: true },
    create: {
      email: ADMIN_EMAIL,
      password: hash,
      isAdmin: true,
      isSuperAdmin: true,
    },
  });
  process.stdout.write(`Super admin ready: ${ADMIN_EMAIL}.\n`);

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
