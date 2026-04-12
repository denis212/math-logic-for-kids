import { config } from "dotenv";
import { db } from "./client";
import {
  steps,
  stepTranslations,
  questions,
  questionTranslations,
  topics,
  topicTranslations,
} from "./schema";
import { eq } from "drizzle-orm";

// Load .env.local for development
config({ path: ".env.local" });

async function cleanupSamples() {
  console.log("Cleaning up sample data...");

  try {
    // Delete in reverse order of dependencies
    // Delete steps and their translations
    const deletedSteps = await db.delete(steps);
    console.log(`Deleted ${deletedSteps.rowCount} steps`);

    // Delete step translations (should cascade, but explicit for safety)
    // No, steps cascade to step_translations, so this isn't needed

    // Delete questions and their translations
    const deletedQuestions = await db.delete(questions);
    console.log(`Deleted ${deletedQuestions.rowCount} questions`);

    // Delete question translations (should cascade)
    // questions cascade to question_translations

    // Delete topics and their translations
    const deletedTopics = await db.delete(topics);
    console.log(`Deleted ${deletedTopics.rowCount} topics`);

    // Delete topic translations (should cascade)
    // topics cascade to topic_translations

    console.log("Done! Sample data cleaned up.");
    process.exit(0);
  } catch (err) {
    console.error("Error cleaning up sample data:", err);
    process.exit(1);
  }
}

cleanupSamples();
