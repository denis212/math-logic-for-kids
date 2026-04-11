import { config } from "dotenv";
import { db } from "./client";
import { languages } from "./schema";

// Load .env.local for development
config({ path: ".env.local" });

async function seed() {
  console.log("Seeding languages...");

  await db.insert(languages).values([
    { code: "en", name: "English" },
    { code: "id", name: "Bahasa Indonesia" },
  ]).onConflictDoNothing();

  console.log("Done! Languages seeded.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
