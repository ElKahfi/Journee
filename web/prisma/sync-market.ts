// Loads web/data/benchmarks + web/data/demand into the database without touching user data.
// Run with: npm run db:market
import { PrismaClient } from "@prisma/client";
import { syncMarket } from "../src/content/market";

const db = new PrismaClient();
syncMarket(db)
  .then(() => console.log("Synced role levels, skill demand and lesson tags."))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
