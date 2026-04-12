import { config } from "dotenv";
import { db } from "./client";
import {
  topics,
  topicTranslations,
  questions,
  questionTranslations,
  steps,
  stepTranslations,
} from "./schema";
import { eq } from "drizzle-orm";

// Load .env.local for development
config({ path: ".env.local" });

async function seedSamples() {
  console.log("Seeding sample topics and questions...");

  try {
    // First, check if data already exists
    const existingTopics = await db.select().from(topics).limit(1);
    if (existingTopics.length > 0) {
      console.log("Sample data already exists. Skipping seed.");
      process.exit(0);
    }

    // Create topics
    const [multiplicationTopic] = await db
      .insert(topics)
      .values([
        {
          slug: "multiplication",
          gradeLevel: 2,
          orderIndex: 1,
          isActive: true,
        },
      ])
      .returning();

    const [additionTopic] = await db
      .insert(topics)
      .values([
        {
          slug: "addition",
          gradeLevel: 2,
          orderIndex: 2,
          isActive: true,
        },
      ])
      .returning();

    console.log("Created topics");

    // Add topic translations
    await db.insert(topicTranslations).values([
      // Multiplication translations
      {
        topicId: multiplicationTopic.id,
        languageCode: "en",
        title: "Multiplication",
        description: "Learn multiplication as repeated addition",
      },
      {
        topicId: multiplicationTopic.id,
        languageCode: "id",
        title: "Perkalian",
        description: "Pelajari perkalian sebagai penjumlahan berulang",
      },
      // Addition translations
      {
        topicId: additionTopic.id,
        languageCode: "en",
        title: "Addition",
        description: "Learn how to add numbers together",
      },
      {
        topicId: additionTopic.id,
        languageCode: "id",
        title: "Penjumlahan",
        description: "Pelajari cara menjumlahkan angka",
      },
    ]);

    console.log("Created topic translations");

    // Create sample questions for multiplication
    const [question1] = await db
      .insert(questions)
      .values([
        {
          topicId: multiplicationTopic.id,
          difficulty: 1, // easy = 1
          templateName: "multiplication-groups",
        },
      ])
      .returning();

    const [question2] = await db
      .insert(questions)
      .values([
        {
          topicId: multiplicationTopic.id,
          difficulty: 2, // medium = 2
          templateName: "multiplication-groups",
        },
      ])
      .returning();

    // Add question translations
    await db.insert(questionTranslations).values([
      // Question 1 translations
      {
        questionId: question1.id,
        languageCode: "en",
        questionText: "If there are 3 groups of 4 apples each, how many apples are there in total?",
        answer: "12",
      },
      {
        questionId: question1.id,
        languageCode: "id",
        questionText: "Jika ada 3 kelompok masing-masing berisi 4 apel, berapa total apel yang ada?",
        answer: "12",
      },
      // Question 2 translations
      {
        questionId: question2.id,
        languageCode: "en",
        questionText: "A baker makes 5 trays of cookies. Each tray has 6 cookies. How many cookies are there?",
        answer: "30",
      },
      {
        questionId: question2.id,
        languageCode: "id",
        questionText: "Seorang pembuat kue membuat 5 nampan kue. Setiap nampan berisi 6 kue. Berapa banyak kue yang ada?",
        answer: "30",
      },
    ]);

    console.log("Created question translations");

    // Create steps for question 1
    const createdSteps = await db
      .insert(steps)
      .values([
        { questionId: question1.id, orderIndex: 0 },
        { questionId: question1.id, orderIndex: 1 },
        { questionId: question1.id, orderIndex: 2 },
      ])
      .returning();

    // Get all steps for question 1
    const allSteps = await db
      .select()
      .from(steps)
      .where(eq(steps.questionId, question1.id))
      .orderBy(steps.orderIndex);

    // Add step translations
    await db.insert(stepTranslations).values([
      // Step 1 translations
      {
        stepId: allSteps[0].id,
        languageCode: "en",
        explanationText: "First, understand what '3 groups of 4' means. It means we have 3 groups, and each group has 4 items.",
        narrationText: "We have 3 groups, and each group has 4 apples.",
      },
      {
        stepId: allSteps[0].id,
        languageCode: "id",
        explanationText: "Pertama, pahami arti '3 kelompok masing-masing 4'. Ini berarti kita punya 3 kelompok, dan setiap kelompok punya 4 item.",
        narrationText: "Kita punya 3 kelompok, dan setiap kelompok punya 4 apel.",
      },
      // Step 2 translations
      {
        stepId: allSteps[1].id,
        languageCode: "en",
        explanationText: "To find the total, we add 4 three times: 4 + 4 + 4.",
        narrationText: "We add 4 three times: 4 plus 4 plus 4.",
      },
      {
        stepId: allSteps[1].id,
        languageCode: "id",
        explanationText: "Untuk menemukan total, kita tambah 4 tiga kali: 4 + 4 + 4.",
        narrationText: "Kita tambah 4 tiga kali: 4 ditambah 4 ditambah 4.",
      },
      // Step 3 translations
      {
        stepId: allSteps[2].id,
        languageCode: "en",
        explanationText: "4 + 4 = 8, and 8 + 4 = 12. So there are 12 apples in total!",
        narrationText: "4 plus 4 equals 8, and 8 plus 4 equals 12. That's 12 apples!",
      },
      {
        stepId: allSteps[2].id,
        languageCode: "id",
        explanationText: "4 + 4 = 8, dan 8 + 4 = 12. Jadi ada total 12 apel!",
        narrationText: "4 ditambah 4 sama dengan 8, dan 8 ditambah 4 sama dengan 12. Itu 12 apel!",
      },
    ]);

    console.log("Created step translations");

    // Create sample question for addition
    const [additionQuestion] = await db
      .insert(questions)
      .values([
        {
          topicId: additionTopic.id,
          difficulty: "easy",
          templateName: "addition-basic",
        },
      ])
      .returning();

    // Add addition question translations
    await db.insert(questionTranslations).values([
      {
        questionId: additionQuestion.id,
        languageCode: "en",
        questionText: "What is 7 + 5?",
        answer: "12",
      },
      {
        questionId: additionQuestion.id,
        languageCode: "id",
        questionText: "Berapa hasil dari 7 + 5?",
        answer: "12",
      },
    ]);

    // Create steps for addition question
    const [addStep1] = await db
      .insert(steps)
      .values([{ questionId: additionQuestion.id, orderIndex: 0 }])
      .returning();
    const [addStep2] = await db
      .insert(steps)
      .values([{ questionId: additionQuestion.id, orderIndex: 1 }])
      .returning();
    const [addStep3] = await db
      .insert(steps)
      .values([{ questionId: additionQuestion.id, orderIndex: 2 }])
      .returning();

    // Get all steps for addition question
    const addSteps = await db
      .select()
      .from(steps)
      .where(eq(steps.questionId, additionQuestion.id))
      .orderBy(steps.orderIndex);

    // Add addition step translations
    await db.insert(stepTranslations).values([
      // Step 1 translations
      {
        stepId: addSteps[0].id,
        languageCode: "en",
        explanationText: "We need to add 7 and 5 together. Let's count forward from 7.",
        narrationText: "Start with 7 and count forward.",
      },
      {
        stepId: addSteps[0].id,
        languageCode: "id",
        explanationText: "Kita perlu menjumlahkan 7 dan 5. Mari hitung maju dari 7.",
        narrationText: "Mulai dari 7 dan hitung maju.",
      },
      // Step 2 translations
      {
        stepId: addSteps[1].id,
        languageCode: "en",
        explanationText: "Count up 5 from 7: 8, 9, 10, 11, 12.",
        narrationText: "7 plus 5 is 12.",
      },
      {
        stepId: addSteps[1].id,
        languageCode: "id",
        explanationText: "Hitung maju 5 dari 7: 8, 9, 10, 11, 12.",
        narrationText: "7 ditambah 5 adalah 12.",
      },
      // Step 3 translations
      {
        stepId: addSteps[2].id,
        languageCode: "en",
        explanationText: "So, 7 + 5 = 12!",
        narrationText: "7 plus 5 equals 12!",
      },
      {
        stepId: addSteps[2].id,
        languageCode: "id",
        explanationText: "Jadi, 7 + 5 = 12!",
        narrationText: "7 ditambah 5 sama dengan 12!",
      },
    ]);

    console.log("Done! Sample data seeded.");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding sample data:", err);
    process.exit(1);
  }
}

seedSamples();
