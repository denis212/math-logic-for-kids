import { config } from "dotenv";
import { db } from "./client";
import { topics, topicTranslations, questions, questionTranslations, steps, stepTranslations } from "./schema";

config({ path: ".env.local" });

async function verifyData() {
  console.log("Verifying sample data...\n");

  // Topics
  const allTopics = await db.select().from(topics);
  console.log(`Topics: ${allTopics.length}`);
  allTopics.forEach((t) => console.log(`  - ${t.id} | ${t.slug} | Grade ${t.gradeLevel}`));

  // Topic translations
  const allTopicTrans = await db.select().from(topicTranslations);
  console.log(`\nTopic Translations: ${allTopicTrans.length}`);
  allTopicTrans.forEach((t) => console.log(`  - ${t.languageCode}: ${t.title}`));

  // Questions
  const allQuestions = await db.select().from(questions);
  console.log(`\nQuestions: ${allQuestions.length}`);
  allQuestions.forEach((q) => console.log(`  - ${q.id} | Topic: ${q.topicId} | Difficulty: ${q.difficulty} | Template: ${q.templateName}`));

  // Question translations
  const allQuestionTrans = await db.select().from(questionTranslations);
  console.log(`\nQuestion Translations: ${allQuestionTrans.length}`);
  allQuestionTrans.forEach((qt) => console.log(`  - ${qt.languageCode}: "${qt.questionText.substring(0, 50)}..." | Answer: ${qt.answer}`));

  // Steps
  const allSteps = await db.select().from(steps);
  console.log(`\nSteps: ${allSteps.length}`);
  allSteps.forEach((s) => console.log(`  - ${s.id} | Question: ${s.questionId} | Order: ${s.orderIndex}`));

  // Step translations
  const allStepTrans = await db.select().from(stepTranslations);
  console.log(`\nStep Translations: ${allStepTrans.length}`);
  allStepTrans.forEach((st) => console.log(`  - ${st.languageCode}: Step for ${st.stepId} | Has narration: ${!!st.narrationText}`));

  console.log("\n✅ Data verification complete!");
  process.exit(0);
}

verifyData().catch((err) => {
  console.error("Error verifying data:", err);
  process.exit(1);
});
