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

/**
 * Helper function to create a question with steps and translations
 */
async function createQuestionWithSteps(
  topicId: string,
  difficulty: number,
  templateName: string,
  questionData: {
    en: { text: string; answer: string };
    id: { text: string; answer: string };
  },
  stepsData: Array<{
    en: { explanation: string; narration: string };
    id: { explanation: string; narration: string };
  }>
) {
  // Create question
  const [question] = await db
    .insert(questions)
    .values([
      {
        topicId,
        difficulty,
        templateName,
      },
    ])
    .returning();

  // Add question translations
  await db.insert(questionTranslations).values([
    {
      questionId: question.id,
      languageCode: "en",
      questionText: questionData.en.text,
      answer: questionData.en.answer,
    },
    {
      questionId: question.id,
      languageCode: "id",
      questionText: questionData.id.text,
      answer: questionData.id.answer,
    },
  ]);

  // Create steps
  await db
    .insert(steps)
    .values(stepsData.map((_, i) => ({ questionId: question.id, orderIndex: i })))
    .returning();

  // Get all steps for this question
  const allSteps = await db
    .select()
    .from(steps)
    .where(eq(steps.questionId, question.id))
    .orderBy(steps.orderIndex);

  // Add step translations
  await db.insert(stepTranslations).values(
    allSteps.map((step, i) => [
      {
        stepId: step.id,
        languageCode: "en",
        explanationText: stepsData[i].en.explanation,
        narrationText: stepsData[i].en.narration,
      },
      {
        stepId: step.id,
        languageCode: "id",
        explanationText: stepsData[i].id.explanation,
        narrationText: stepsData[i].id.narration,
      },
    ]).flat()
  );

  return question;
}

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

    const [subtractionTopic] = await db
      .insert(topics)
      .values([
        {
          slug: "subtraction",
          gradeLevel: 2,
          orderIndex: 3,
          isActive: true,
        },
      ])
      .returning();

    const [divisionTopic] = await db
      .insert(topics)
      .values([
        {
          slug: "division",
          gradeLevel: 3,
          orderIndex: 4,
          isActive: true,
        },
      ])
      .returning();

    const [fractionsTopic] = await db
      .insert(topics)
      .values([
        {
          slug: "fractions",
          gradeLevel: 3,
          orderIndex: 5,
          isActive: true,
        },
      ])
      .returning();

    console.log("Created 5 topics");

    // Add topic translations
    await db.insert(topicTranslations).values([
      // Multiplication
      { topicId: multiplicationTopic.id, languageCode: "en", title: "Multiplication", description: "Learn multiplication as repeated addition" },
      { topicId: multiplicationTopic.id, languageCode: "id", title: "Perkalian", description: "Pelajari perkalian sebagai penjumlahan berulang" },
      // Addition
      { topicId: additionTopic.id, languageCode: "en", title: "Addition", description: "Learn how to add numbers together" },
      { topicId: additionTopic.id, languageCode: "id", title: "Penjumlahan", description: "Pelajari cara menjumlahkan angka" },
      // Subtraction
      { topicId: subtractionTopic.id, languageCode: "en", title: "Subtraction", description: "Learn subtraction by taking away" },
      { topicId: subtractionTopic.id, languageCode: "id", title: "Pengurangan", description: "Pelajari pengurangan dengan mengambil" },
      // Division
      { topicId: divisionTopic.id, languageCode: "en", title: "Division", description: "Learn division by sharing equally" },
      { topicId: divisionTopic.id, languageCode: "id", title: "Pembagian", description: "Pelajari pembagian dengan berbagi sama" },
      // Fractions
      { topicId: fractionsTopic.id, languageCode: "en", title: "Fractions", description: "Learn fractions as parts of a whole" },
      { topicId: fractionsTopic.id, languageCode: "id", title: "Pecahan", description: "Pelajari pecahan sebagai bagian dari keseluruhan" },
    ]);

    console.log("Created topic translations");

    // ==================== MULTIPLICATION QUESTIONS ====================
    console.log("Creating multiplication questions...");

    await createQuestionWithSteps(multiplicationTopic.id, 1, "multiplication-groups",
      { en: { text: "If there are 3 groups of 4 apples each, how many apples are there in total?", answer: "12" },
        id: { text: "Jika ada 3 kelompok masing-masing berisi 4 apel, berapa total apel yang ada?", answer: "12" } },
      [
        { en: { explanation: "First, understand what '3 groups of 4' means. It means we have 3 groups, and each group has 4 items.", narration: "We have 3 groups, and each group has 4 apples." },
          id: { explanation: "Pertama, pahami arti '3 kelompok masing-masing 4'. Ini berarti kita punya 3 kelompok, dan setiap kelompok punya 4 item.", narration: "Kita punya 3 kelompok, dan setiap kelompok punya 4 apel." } },
        { en: { explanation: "To find the total, we add 4 three times: 4 + 4 + 4.", narration: "We add 4 three times: 4 plus 4 plus 4." },
          id: { explanation: "Untuk menemukan total, kita tambah 4 tiga kali: 4 + 4 + 4.", narration: "Kita tambah 4 tiga kali: 4 ditambah 4 ditambah 4." } },
        { en: { explanation: "4 + 4 = 8, and 8 + 4 = 12. So there are 12 apples in total!", narration: "4 plus 4 equals 8, and 8 plus 4 equals 12. That's 12 apples!" },
          id: { explanation: "4 + 4 = 8, dan 8 + 4 = 12. Jadi ada total 12 apel!", narration: "4 ditambah 4 sama dengan 8, dan 8 ditambah 4 sama dengan 12. Itu 12 apel!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 2, "multiplication-groups",
      { en: { text: "A baker makes 5 trays of cookies. Each tray has 6 cookies. How many cookies are there?", answer: "30" },
        id: { text: "Seorang pembuat kue membuat 5 nampan kue. Setiap nampan berisi 6 kue. Berapa banyak kue yang ada?", answer: "30" } },
      [
        { en: { explanation: "We have 5 trays, and each tray has 6 cookies. We need to find the total.", narration: "5 trays with 6 cookies each." },
          id: { explanation: "Kita punya 5 nampan, dan setiap nampan berisi 6 kue. Kita perlu menemukan total.", narration: "5 nampan dengan 6 kue setiap nampan." } },
        { en: { explanation: "We add 6 five times: 6 + 6 + 6 + 6 + 6.", narration: "Add 6 five times: 6 plus 6 plus 6 plus 6 plus 6." },
          id: { explanation: "Kita tambah 6 lima kali: 6 + 6 + 6 + 6 + 6.", narration: "Tambah 6 lima kali: 6 ditambah 6 ditambah 6 ditambah 6 ditambah 6." } },
        { en: { explanation: "6 + 6 = 12, 12 + 6 = 18, 18 + 6 = 24, 24 + 6 = 30. Total: 30 cookies!", narration: "The total is 30 cookies!" },
          id: { explanation: "6 + 6 = 12, 12 + 6 = 18, 18 + 6 = 24, 24 + 6 = 30. Total: 30 kue!", narration: "Totalnya adalah 30 kue!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 1, "multiplication-groups",
      { en: { text: "2 groups of 5 stars. How many stars are there?", answer: "10" },
        id: { text: "2 kelompok dengan 5 bintang. Berapa banyak bintang yang ada?", answer: "10" } },
      [
        { en: { explanation: "We have 2 groups, and each group has 5 stars.", narration: "2 groups with 5 stars each." },
          id: { explanation: "Kita punya 2 kelompok, dan setiap kelompok punya 5 bintang.", narration: "2 kelompok dengan 5 bintang setiap kelompok." } },
        { en: { explanation: "Add 5 two times: 5 + 5.", narration: "Add 5 two times: 5 plus 5." },
          id: { explanation: "Tambah 5 dua kali: 5 + 5.", narration: "Tambah 5 dua kali: 5 ditambah 5." } },
        { en: { explanation: "5 + 5 = 10. There are 10 stars!", narration: "5 plus 5 equals 10. That's 10 stars!" },
          id: { explanation: "5 + 5 = 10. Ada 10 bintang!", narration: "5 ditambah 5 sama dengan 10. Itu 10 bintang!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 1, "multiplication-groups",
      { en: { text: "4 groups of 3 pencils. How many pencils are there?", answer: "12" },
        id: { text: "4 kelompok dengan 3 pensil. Berapa banyak pensil yang ada?", answer: "12" } },
      [
        { en: { explanation: "We have 4 groups, each with 3 pencils.", narration: "4 groups with 3 pencils each." },
          id: { explanation: "Kita punya 4 kelompok, masing-masing dengan 3 pensil.", narration: "4 kelompok dengan 3 pensil setiap kelompok." } },
        { en: { explanation: "Add 3 four times: 3 + 3 + 3 + 3.", narration: "Add 3 four times." },
          id: { explanation: "Tambah 3 empat kali: 3 + 3 + 3 + 3.", narration: "Tambah 3 empat kali." } },
        { en: { explanation: "3 + 3 = 6, 6 + 3 = 9, 9 + 3 = 12. Total: 12 pencils!", narration: "There are 12 pencils!" },
          id: { explanation: "3 + 3 = 6, 6 + 3 = 9, 9 + 3 = 12. Total: 12 pensil!", narration: "Ada 12 pensil!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 2, "multiplication-groups",
      { en: { text: "There are 6 baskets. Each basket has 7 oranges. How many oranges in total?", answer: "42" },
        id: { text: "Ada 6 keranjang. Setiap keranjang berisi 7 jeruk. Berapa total jeruk?", answer: "42" } },
      [
        { en: { explanation: "6 baskets, each with 7 oranges.", narration: "6 baskets with 7 oranges each." },
          id: { explanation: "6 keranjang, masing-masing dengan 7 jeruk.", narration: "6 keranjang dengan 7 jeruk setiap keranjang." } },
        { en: { explanation: "Add 7 six times: 7 + 7 + 7 + 7 + 7 + 7.", narration: "Add 7 six times." },
          id: { explanation: "Tambah 7 enam kali: 7 + 7 + 7 + 7 + 7 + 7.", narration: "Tambah 7 enam kali." } },
        { en: { explanation: "Keep adding: 14, 21, 28, 35, 42. Total: 42 oranges!", narration: "The total is 42 oranges!" },
          id: { explanation: "Terus tambah: 14, 21, 28, 35, 42. Total: 42 jeruk!", narration: "Totalnya adalah 42 jeruk!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 3, "multiplication-groups",
      { en: { text: "A library has 8 shelves. Each shelf holds 9 books. How many books are there?", answer: "72" },
        id: { text: "Sebuah perpustakaan punya 8 rak. Setiap rak muat 9 buku. Berapa banyak buku yang ada?", answer: "72" } },
      [
        { en: { explanation: "8 shelves, each with 9 books. We need 8 groups of 9.", narration: "8 shelves with 9 books each." },
          id: { explanation: "8 rak, masing-masing dengan 9 buku. Kita butuh 8 kelompok dari 9.", narration: "8 rak dengan 9 buku setiap rak." } },
        { en: { explanation: "Add 9 eight times: 9 + 9 + 9 + 9 + 9 + 9 + 9 + 9.", narration: "Add 9 eight times." },
          id: { explanation: "Tambah 9 delapan kali: 9 + 9 + 9 + 9 + 9 + 9 + 9 + 9.", narration: "Tambah 9 delapan kali." } },
        { en: { explanation: "9, 18, 27, 36, 45, 54, 63, 72. Total: 72 books!", narration: "The total is 72 books!" },
          id: { explanation: "9, 18, 27, 36, 45, 54, 63, 72. Total: 72 buku!", narration: "Totalnya adalah 72 buku!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 2, "multiplication-groups",
      { en: { text: "A farmer has 3 fields. Each field has 10 tomato plants. How many plants total?", answer: "30" },
        id: { text: "Seorang petani punya 3 ladang. Setiap ladang punya 10 tanaman tomat. Berapa total tanaman?", answer: "30" } },
      [
        { en: { explanation: "3 fields with 10 plants each.", narration: "3 fields with 10 plants each." },
          id: { explanation: "3 ladang dengan 10 tanaman setiap ladang.", narration: "3 ladang dengan 10 tanaman setiap ladang." } },
        { en: { explanation: "Add 10 three times: 10 + 10 + 10.", narration: "Add 10 three times: 10 plus 10 plus 10." },
          id: { explanation: "Tambah 10 tiga kali: 10 + 10 + 10.", narration: "Tambah 10 tiga kali: 10 ditambah 10 ditambah 10." } },
        { en: { explanation: "10 + 10 = 20, 20 + 10 = 30. Total: 30 plants!", narration: "The total is 30 plants!" },
          id: { explanation: "10 + 10 = 20, 20 + 10 = 30. Total: 30 tanaman!", narration: "Totalnya adalah 30 tanaman!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 1, "multiplication-groups",
      { en: { text: "How many in 5 groups of 2?", answer: "10" },
        id: { text: "Berapa banyak 5 kelompok dari 2?", answer: "10" } },
      [
        { en: { explanation: "5 groups, each with 2 items.", narration: "5 groups with 2 items each." },
          id: { explanation: "5 kelompok, masing-masing dengan 2 item.", narration: "5 kelompok dengan 2 item setiap kelompok." } },
        { en: { explanation: "Add 2 five times: 2 + 2 + 2 + 2 + 2.", narration: "Add 2 five times." },
          id: { explanation: "Tambah 2 lima kali: 2 + 2 + 2 + 2 + 2.", narration: "Tambah 2 lima kali." } },
        { en: { explanation: "2, 4, 6, 8, 10. Total: 10!", narration: "The total is 10!" },
          id: { explanation: "2, 4, 6, 8, 10. Total: 10!", narration: "Totalnya adalah 10!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 3, "multiplication-groups",
      { en: { text: "7 days in a week. For 4 weeks, how many days total?", answer: "28" },
        id: { text: "7 hari dalam seminggu. Untuk 4 minggu, berapa total hari?", answer: "28" } },
      [
        { en: { explanation: "4 weeks, each with 7 days. That's 4 groups of 7.", narration: "4 weeks with 7 days each." },
          id: { explanation: "4 minggu, masing-masing dengan 7 hari. Itu 4 kelompok dari 7.", narration: "4 minggu dengan 7 hari setiap minggu." } },
        { en: { explanation: "Add 7 four times: 7 + 7 + 7 + 7.", narration: "Add 7 four times." },
          id: { explanation: "Tambah 7 empat kali: 7 + 7 + 7 + 7.", narration: "Tambah 7 empat kali." } },
        { en: { explanation: "7, 14, 21, 28. Total: 28 days!", narration: "The total is 28 days!" },
          id: { explanation: "7, 14, 21, 28. Total: 28 hari!", narration: "Totalnya adalah 28 hari!" } },
      ]
    );

    await createQuestionWithSteps(multiplicationTopic.id, 2, "multiplication-groups",
      { en: { text: "A spider has 8 legs. How many legs do 6 spiders have?", answer: "48" },
        id: { text: "Seekor laba-laba punya 8 kaki. Berapa kaki yang dimiliki 6 laba-laba?", answer: "48" } },
      [
        { en: { explanation: "6 spiders, each with 8 legs.", narration: "6 spiders with 8 legs each." },
          id: { explanation: "6 laba-laba, masing-masing dengan 8 kaki.", narration: "6 laba-laba dengan 8 kaki setiap laba-laba." } },
        { en: { explanation: "Add 8 six times: 8 + 8 + 8 + 8 + 8 + 8.", narration: "Add 8 six times." },
          id: { explanation: "Tambah 8 enam kali: 8 + 8 + 8 + 8 + 8 + 8.", narration: "Tambah 8 enam kali." } },
        { en: { explanation: "8, 16, 24, 32, 40, 48. Total: 48 legs!", narration: "The total is 48 legs!" },
          id: { explanation: "8, 16, 24, 32, 40, 48. Total: 48 kaki!", narration: "Totalnya adalah 48 kaki!" } },
      ]
    );

    // ==================== ADDITION QUESTIONS ====================
    console.log("Creating addition questions...");

    await createQuestionWithSteps(additionTopic.id, 1, "addition-basic",
      { en: { text: "What is 7 + 5?", answer: "12" },
        id: { text: "Berapa hasil dari 7 + 5?", answer: "12" } },
      [
        { en: { explanation: "We need to add 7 and 5 together. Let's count forward from 7.", narration: "Start with 7 and count forward." },
          id: { explanation: "Kita perlu menjumlahkan 7 dan 5. Mari hitung maju dari 7.", narration: "Mulai dari 7 dan hitung maju." } },
        { en: { explanation: "Count up 5 from 7: 8, 9, 10, 11, 12.", narration: "7 plus 5 is 12." },
          id: { explanation: "Hitung maju 5 dari 7: 8, 9, 10, 11, 12.", narration: "7 ditambah 5 adalah 12." } },
        { en: { explanation: "So, 7 + 5 = 12!", narration: "7 plus 5 equals 12!" },
          id: { explanation: "Jadi, 7 + 5 = 12!", narration: "7 ditambah 5 sama dengan 12!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 1, "addition-basic",
      { en: { text: "What is 8 + 4?", answer: "12" },
        id: { text: "Berapa hasil dari 8 + 4?", answer: "12" } },
      [
        { en: { explanation: "Start with 8 and add 4.", narration: "Start with 8 and count forward 4." },
          id: { explanation: "Mulai dari 8 dan tambah 4.", narration: "Mulai dari 8 dan hitung maju 4." } },
        { en: { explanation: "Count from 8: 9, 10, 11, 12.", narration: "8, 9, 10, 11, 12." },
          id: { explanation: "Hitung dari 8: 9, 10, 11, 12.", narration: "8, 9, 10, 11, 12." } },
        { en: { explanation: "8 + 4 = 12!", narration: "8 plus 4 equals 12!" },
          id: { explanation: "8 + 4 = 12!", narration: "8 ditambah 4 sama dengan 12!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 1, "addition-basic",
      { en: { text: "What is 6 + 9?", answer: "15" },
        id: { text: "Berapa hasil dari 6 + 9?", answer: "15" } },
      [
        { en: { explanation: "Start with 6 and add 9.", narration: "Start with 6 and count forward 9." },
          id: { explanation: "Mulai dari 6 dan tambah 9.", narration: "Mulai dari 6 dan hitung maju 9." } },
        { en: { explanation: "Count from 6: 7, 8, 9, 10, 11, 12, 13, 14, 15.", narration: "6, 7, 8, 9, 10, 11, 12, 13, 14, 15." },
          id: { explanation: "Hitung dari 6: 7, 8, 9, 10, 11, 12, 13, 14, 15.", narration: "6, 7, 8, 9, 10, 11, 12, 13, 14, 15." } },
        { en: { explanation: "6 + 9 = 15!", narration: "6 plus 9 equals 15!" },
          id: { explanation: "6 + 9 = 15!", narration: "6 ditambah 9 sama dengan 15!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 2, "addition-basic",
      { en: { text: "What is 13 + 8?", answer: "21" },
        id: { text: "Berapa hasil dari 13 + 8?", answer: "21" } },
      [
        { en: { explanation: "Start with 13 and add 8. We can use a friendly number: 13 + 7 = 20, then +1 more.", narration: "Use friendly numbers to make it easier." },
          id: { explanation: "Mulai dari 13 dan tambah 8. Kita bisa pakai angka ramah: 13 + 7 = 20, lalu +1 lagi.", narration: "Pakai angka ramah untuk mempermudah." } },
        { en: { explanation: "13 + 7 = 20, then 20 + 1 = 21. Or just count: 14, 15, 16, 17, 18, 19, 20, 21.", narration: "13 plus 8 equals 21." },
          id: { explanation: "13 + 7 = 20, lalu 20 + 1 = 21. Atau hitung saja: 14, 15, 16, 17, 18, 19, 20, 21.", narration: "13 ditambah 8 sama dengan 21." } },
        { en: { explanation: "13 + 8 = 21!", narration: "13 plus 8 equals 21!" },
          id: { explanation: "13 + 8 = 21!", narration: "13 ditambah 8 sama dengan 21!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 2, "addition-basic",
      { en: { text: "What is 15 + 7?", answer: "22" },
        id: { text: "Berapa hasil dari 15 + 7?", answer: "22" } },
      [
        { en: { explanation: "Start with 15. To add 7, we can do 15 + 5 = 20, then +2 more.", narration: "Break 7 into 5 and 2." },
          id: { explanation: "Mulai dari 15. Untuk tambah 7, kita bisa 15 + 5 = 20, lalu +2 lagi.", narration: "Pecah 7 menjadi 5 dan 2." } },
        { en: { explanation: "15 + 5 = 20, then 20 + 2 = 22.", narration: "15 plus 7 equals 22." },
          id: { explanation: "15 + 5 = 20, lalu 20 + 2 = 22.", narration: "15 ditambah 7 sama dengan 22." } },
        { en: { explanation: "15 + 7 = 22!", narration: "15 plus 7 equals 22!" },
          id: { explanation: "15 + 7 = 22!", narration: "15 ditambah 7 sama dengan 22!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 1, "addition-basic",
      { en: { text: "What is 9 + 3?", answer: "12" },
        id: { text: "Berapa hasil dari 9 + 3?", answer: "12" } },
      [
        { en: { explanation: "Start with 9 and add 3.", narration: "Start with 9 and count forward 3." },
          id: { explanation: "Mulai dari 9 dan tambah 3.", narration: "Mulai dari 9 dan hitung maju 3." } },
        { en: { explanation: "Count from 9: 10, 11, 12.", narration: "9, 10, 11, 12." },
          id: { explanation: "Hitung dari 9: 10, 11, 12.", narration: "9, 10, 11, 12." } },
        { en: { explanation: "9 + 3 = 12!", narration: "9 plus 3 equals 12!" },
          id: { explanation: "9 + 3 = 12!", narration: "9 ditambah 3 sama dengan 12!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 3, "addition-basic",
      { en: { text: "What is 24 + 18?", answer: "42" },
        id: { text: "Berapa hasil dari 24 + 18?", answer: "42" } },
      [
        { en: { explanation: "Add the tens first: 20 + 10 = 30. Then add the ones: 4 + 8 = 12. Total: 30 + 12 = 42.", narration: "Add tens, then ones." },
          id: { explanation: "Tambah puluhan dulu: 20 + 10 = 30. Lalu tambah satuan: 4 + 8 = 12. Total: 30 + 12 = 42.", narration: "Tambah puluhan, lalu satuan." } },
        { en: { explanation: "24 + 18 = 42!", narration: "24 plus 18 equals 42!" },
          id: { explanation: "24 + 18 = 42!", narration: "24 ditambah 18 sama dengan 42!" } },
        { en: { explanation: "We did it! 24 + 18 = 42.", narration: "Great job!" },
          id: { explanation: "Kita berhasil! 24 + 18 = 42.", narration: "Kerja bagus!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 2, "addition-basic",
      { en: { text: "What is 11 + 9?", answer: "20" },
        id: { text: "Berapa hasil dari 11 + 9?", answer: "20" } },
      [
        { en: { explanation: "Start with 11. 11 + 9 = 20 because 9 is 1 less than 10.", narration: "11 plus 9 is 20." },
          id: { explanation: "Mulai dari 11. 11 + 9 = 20 karena 9 adalah 1 kurang dari 10.", narration: "11 ditambah 9 adalah 20." } },
        { en: { explanation: "Think: 11 + 9 = 11 + (10 - 1) = 21 - 1 = 20.", narration: "11 plus 9 equals 20." },
          id: { explanation: "Pikir: 11 + 9 = 11 + (10 - 1) = 21 - 1 = 20.", narration: "11 ditambah 9 sama dengan 20." } },
        { en: { explanation: "11 + 9 = 20!", narration: "11 plus 9 equals 20!" },
          id: { explanation: "11 + 9 = 20!", narration: "11 ditambah 9 sama dengan 20!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 1, "addition-basic",
      { en: { text: "What is 5 + 6?", answer: "11" },
        id: { text: "Berapa hasil dari 5 + 6?", answer: "11" } },
      [
        { en: { explanation: "Start with 5 and add 6.", narration: "Start with 5 and count forward 6." },
          id: { explanation: "Mulai dari 5 dan tambah 6.", narration: "Mulai dari 5 dan hitung maju 6." } },
        { en: { explanation: "Count from 5: 6, 7, 8, 9, 10, 11.", narration: "5, 6, 7, 8, 9, 10, 11." },
          id: { explanation: "Hitung dari 5: 6, 7, 8, 9, 10, 11.", narration: "5, 6, 7, 8, 9, 10, 11." } },
        { en: { explanation: "5 + 6 = 11!", narration: "5 plus 6 equals 11!" },
          id: { explanation: "5 + 6 = 11!", narration: "5 ditambah 6 sama dengan 11!" } },
      ]
    );

    await createQuestionWithSteps(additionTopic.id, 3, "addition-basic",
      { en: { text: "What is 35 + 27?", answer: "62" },
        id: { text: "Berapa hasil dari 35 + 27?", answer: "62" } },
      [
        { en: { explanation: "Add tens: 30 + 20 = 50. Add ones: 5 + 7 = 12. Total: 50 + 12 = 62.", narration: "Add tens and ones separately." },
          id: { explanation: "Tambah puluhan: 30 + 20 = 50. Tambah satuan: 5 + 7 = 12. Total: 50 + 12 = 62.", narration: "Tambah puluhan dan satuan secara terpisah." } },
        { en: { explanation: "35 + 27 = 62!", narration: "35 plus 27 equals 62!" },
          id: { explanation: "35 + 27 = 62!", narration: "35 ditambah 27 sama dengan 62!" } },
        { en: { explanation: "Great! 35 + 27 = 62.", narration: "Excellent work!" },
          id: { explanation: "Hebat! 35 + 27 = 62.", narration: "Kerja luar biasa!" } },
      ]
    );

    // ==================== SUBTRACTION QUESTIONS ====================
    console.log("Creating subtraction questions...");

    await createQuestionWithSteps(subtractionTopic.id, 1, "subtraction",
      { en: { text: "What is 10 minus 4?", answer: "6" },
        id: { text: "Berapa 10 dikurang 4?", answer: "6" } },
      [
        { en: { explanation: "We need to take 4 away from 10. Let's count backward.", narration: "We need to take 4 away from 10." },
          id: { explanation: "Kita perlu mengambil 4 dari 10. Mari hitung mundur.", narration: "Kita perlu mengambil 4 dari 10." } },
        { en: { explanation: "Count back 4 from 10: 9, 8, 7, 6.", narration: "10, 9, 8, 7, 6." },
          id: { explanation: "Hitung mundur 4 dari 10: 9, 8, 7, 6.", narration: "10, 9, 8, 7, 6." } },
        { en: { explanation: "So, 10 - 4 = 6!", narration: "10 minus 4 equals 6!" },
          id: { explanation: "Jadi, 10 - 4 = 6!", narration: "10 dikurang 4 sama dengan 6!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 1, "subtraction",
      { en: { text: "What is 8 minus 3?", answer: "5" },
        id: { text: "Berapa 8 dikurang 3?", answer: "5" } },
      [
        { en: { explanation: "Take 3 away from 8. Count backward.", narration: "Take 3 away from 8." },
          id: { explanation: "Ambil 3 dari 8. Hitung mundur.", narration: "Ambil 3 dari 8." } },
        { en: { explanation: "Count back 3 from 8: 7, 6, 5.", narration: "8, 7, 6, 5." },
          id: { explanation: "Hitung mundur 3 dari 8: 7, 6, 5.", narration: "8, 7, 6, 5." } },
        { en: { explanation: "8 - 3 = 5!", narration: "8 minus 3 equals 5!" },
          id: { explanation: "8 - 3 = 5!", narration: "8 dikurang 3 sama dengan 5!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 2, "subtraction",
      { en: { text: "What is 15 minus 7?", answer: "8" },
        id: { text: "Berapa 15 dikurang 7?", answer: "8" } },
      [
        { en: { explanation: "Take 7 away from 15. We can count back: 14, 13, 12, 11, 10, 9, 8.", narration: "Count back 7 from 15." },
          id: { explanation: "Ambil 7 dari 15. Kita bisa hitung mundur: 14, 13, 12, 11, 10, 9, 8.", narration: "Hitung mundur 7 dari 15." } },
        { en: { explanation: "Or think: 15 - 5 = 10, then -2 more = 8.", narration: "15 minus 7 equals 8." },
          id: { explanation: "Atau pikir: 15 - 5 = 10, lalu -2 lagi = 8.", narration: "15 dikurang 7 sama dengan 8." } },
        { en: { explanation: "15 - 7 = 8!", narration: "15 minus 7 equals 8!" },
          id: { explanation: "15 - 7 = 8!", narration: "15 dikurang 7 sama dengan 8!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 2, "subtraction",
      { en: { text: "What is 20 minus 6?", answer: "14" },
        id: { text: "Berapa 20 dikurang 6?", answer: "14" } },
      [
        { en: { explanation: "Take 6 away from 20. Count back: 19, 18, 17, 16, 15, 14.", narration: "Count back 6 from 20." },
          id: { explanation: "Ambil 6 dari 20. Hitung mundur: 19, 18, 17, 16, 15, 14.", narration: "Hitung mundur 6 dari 20." } },
        { en: { explanation: "Or think: 20 - 10 = 10, then +4 back = 14.", narration: "20 minus 6 equals 14." },
          id: { explanation: "Atau pikir: 20 - 10 = 10, lalu +4 kembali = 14.", narration: "20 dikurang 6 sama dengan 14." } },
        { en: { explanation: "20 - 6 = 14!", narration: "20 minus 6 equals 14!" },
          id: { explanation: "20 - 6 = 14!", narration: "20 dikurang 6 sama dengan 14!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 1, "subtraction",
      { en: { text: "What is 12 minus 1?", answer: "11" },
        id: { text: "Berapa 12 dikurang 1?", answer: "11" } },
      [
        { en: { explanation: "Take 1 away from 12. That's just the number before 12.", narration: "One less than 12." },
          id: { explanation: "Ambil 1 dari 12. Itu angka sebelum 12.", narration: "Satu kurang dari 12." } },
        { en: { explanation: "12 - 1 = 11!", narration: "12 minus 1 equals 11!" },
          id: { explanation: "12 - 1 = 11!", narration: "12 dikurang 1 sama dengan 11!" } },
        { en: { explanation: "The answer is 11.", narration: "11!" },
          id: { explanation: "Jawabannya adalah 11.", narration: "11!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 3, "subtraction",
      { en: { text: "What is 45 minus 18?", answer: "27" },
        id: { text: "Berapa 45 dikurang 18?", answer: "27" } },
      [
        { en: { explanation: "Subtract tens: 40 - 10 = 30. Subtract ones: 5 - 8 = -3. Total: 30 - 3 = 27.", narration: "Subtract tens and ones." },
          id: { explanation: "Kurangi puluhan: 40 - 10 = 30. Kurangi satuan: 5 - 8 = -3. Total: 30 - 3 = 27.", narration: "Kurangi puluhan dan satuan." } },
        { en: { explanation: "45 - 18 = 27!", narration: "45 minus 18 equals 27!" },
          id: { explanation: "45 - 18 = 27!", narration: "45 dikurang 18 sama dengan 27!" } },
        { en: { explanation: "Great job! 45 - 18 = 27.", narration: "Excellent!" },
          id: { explanation: "Kerja bagus! 45 - 18 = 27.", narration: "Luar biasa!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 2, "subtraction",
      { en: { text: "What is 25 minus 9?", answer: "16" },
        id: { text: "Berapa 25 dikurang 9?", answer: "16" } },
      [
        { en: { explanation: "25 - 9. We can do 25 - 5 = 20, then -4 more = 16.", narration: "Break 9 into 5 and 4." },
          id: { explanation: "25 - 9. Kita bisa 25 - 5 = 20, lalu -4 lagi = 16.", narration: "Pecah 9 menjadi 5 dan 4." } },
        { en: { explanation: "25 - 5 = 20, 20 - 4 = 16.", narration: "25 minus 9 equals 16." },
          id: { explanation: "25 - 5 = 20, 20 - 4 = 16.", narration: "25 dikurang 9 sama dengan 16." } },
        { en: { explanation: "25 - 9 = 16!", narration: "25 minus 9 equals 16!" },
          id: { explanation: "25 - 9 = 16!", narration: "25 dikurang 9 sama dengan 16!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 1, "subtraction",
      { en: { text: "What is 14 minus 5?", answer: "9" },
        id: { text: "Berapa 14 dikurang 5?", answer: "9" } },
      [
        { en: { explanation: "Take 5 away from 14. Count back: 13, 12, 11, 10, 9.", narration: "Count back 5 from 14." },
          id: { explanation: "Ambil 5 dari 14. Hitung mundur: 13, 12, 11, 10, 9.", narration: "Hitung mundur 5 dari 14." } },
        { en: { explanation: "14, 13, 12, 11, 10, 9. Answer is 9!", narration: "14 minus 5 equals 9." },
          id: { explanation: "14, 13, 12, 11, 10, 9. Jawabannya 9!", narration: "14 dikurang 5 sama dengan 9." } },
        { en: { explanation: "14 - 5 = 9!", narration: "14 minus 5 equals 9!" },
          id: { explanation: "14 - 5 = 9!", narration: "14 dikurang 5 sama dengan 9!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 3, "subtraction",
      { en: { text: "What is 100 minus 37?", answer: "63" },
        id: { text: "Berapa 100 dikurang 37?", answer: "63" } },
      [
        { en: { explanation: "100 - 37. Subtract 30 first: 100 - 30 = 70. Then subtract 7: 70 - 7 = 63.", narration: "Subtract in parts." },
          id: { explanation: "100 - 37. Kurangi 30 dulu: 100 - 30 = 70. Lalu kurangi 7: 70 - 7 = 63.", narration: "Kurangi secara bertahap." } },
        { en: { explanation: "100 - 37 = 63!", narration: "100 minus 37 equals 63!" },
          id: { explanation: "100 - 37 = 63!", narration: "100 dikurang 37 sama dengan 63!" } },
        { en: { explanation: "Excellent! 100 - 37 = 63.", narration: "Great work!" },
          id: { explanation: "Luar biasa! 100 - 37 = 63.", narration: "Kerja bagus!" } },
      ]
    );

    await createQuestionWithSteps(subtractionTopic.id, 2, "subtraction",
      { en: { text: "What is 32 minus 15?", answer: "17" },
        id: { text: "Berapa 32 dikurang 15?", answer: "17" } },
      [
        { en: { explanation: "32 - 15. Subtract 10: 32 - 10 = 22. Then subtract 5: 22 - 5 = 17.", narration: "Subtract in two steps." },
          id: { explanation: "32 - 15. Kurangi 10: 32 - 10 = 22. Lalu kurangi 5: 22 - 5 = 17.", narration: "Kurangi dalam dua langkah." } },
        { en: { explanation: "32 - 15 = 17!", narration: "32 minus 15 equals 17!" },
          id: { explanation: "32 - 15 = 17!", narration: "32 dikurang 15 sama dengan 17!" } },
        { en: { explanation: "Great! 32 - 15 = 17.", narration: "Awesome job!" },
          id: { explanation: "Hebat! 32 - 15 = 17.", narration: "Kerja luar biasa!" } },
      ]
    );

    // ==================== DIVISION QUESTIONS ====================
    console.log("Creating division questions...");

    await createQuestionWithSteps(divisionTopic.id, 1, "division",
      { en: { text: "Divide 12 by 3. What is the answer?", answer: "4" },
        id: { text: "Bagi 12 dengan 3. Berapa hasilnya?", answer: "4" } },
      [
        { en: { explanation: "We want to share 12 items into 3 equal groups.", narration: "Share 12 into 3 equal groups." },
          id: { explanation: "Kita ingin membagi 12 item ke dalam 3 kelompok yang sama.", narration: "Bagi 12 ke dalam 3 kelompok yang sama." } },
        { en: { explanation: "How many in each group? 3, 6, 9, 12. Each group has 4!", narration: "4 in each group." },
          id: { explanation: "Berapa di setiap kelompok? 3, 6, 9, 12. Setiap kelompok punya 4!", narration: "4 di setiap kelompok." } },
        { en: { explanation: "12 ÷ 3 = 4!", narration: "12 divided by 3 equals 4!" },
          id: { explanation: "12 ÷ 3 = 4!", narration: "12 dibagi 3 sama dengan 4!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 1, "division",
      { en: { text: "What is 10 divided by 2?", answer: "5" },
        id: { text: "Berapa 10 dibagi 2?", answer: "5" } },
      [
        { en: { explanation: "Share 10 items into 2 equal groups.", narration: "Share 10 into 2 equal groups." },
          id: { explanation: "Bagi 10 item ke dalam 2 kelompok yang sama.", narration: "Bagi 10 ke dalam 2 kelompok yang sama." } },
        { en: { explanation: "Half of 10 is 5. Each group has 5!", narration: "5 in each group." },
          id: { explanation: "Setengah dari 10 adalah 5. Setiap kelompok punya 5!", narration: "5 di setiap kelompok." } },
        { en: { explanation: "10 ÷ 2 = 5!", narration: "10 divided by 2 equals 5!" },
          id: { explanation: "10 ÷ 2 = 5!", narration: "10 dibagi 2 sama dengan 5!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 2, "division",
      { en: { text: "Divide 15 by 5. What is the answer?", answer: "3" },
        id: { text: "Bagi 15 dengan 5. Berapa hasilnya?", answer: "3" } },
      [
        { en: { explanation: "Share 15 items into 5 equal groups.", narration: "Share 15 into 5 equal groups." },
          id: { explanation: "Bagi 15 item ke dalam 5 kelompok yang sama.", narration: "Bagi 15 ke dalam 5 kelompok yang sama." } },
        { en: { explanation: "Think: 5 + 5 + 5 = 15. So 3 groups of 5 equals 15. Each group has 3!", narration: "3 in each group." },
          id: { explanation: "Pikir: 5 + 5 + 5 = 15. Jadi 3 kelompok dari 5 sama dengan 15. Setiap kelompok punya 3!", narration: "3 di setiap kelompok." } },
        { en: { explanation: "15 ÷ 5 = 3!", narration: "15 divided by 5 equals 3!" },
          id: { explanation: "15 ÷ 5 = 3!", narration: "15 dibagi 5 sama dengan 3!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 2, "division",
      { en: { text: "What is 20 divided by 4?", answer: "5" },
        id: { text: "Berapa 20 dibagi 4?", answer: "5" } },
      [
        { en: { explanation: "Share 20 items into 4 equal groups.", narration: "Share 20 into 4 equal groups." },
          id: { explanation: "Bagi 20 item ke dalam 4 kelompok yang sama.", narration: "Bagi 20 ke dalam 4 kelompok yang sama." } },
        { en: { explanation: "Think: 4 + 4 + 4 + 4 + 4 = 20. That's 5 groups of 4. Each group has 5!", narration: "5 in each group." },
          id: { explanation: "Pikir: 4 + 4 + 4 + 4 + 4 = 20. Itu 5 kelompok dari 4. Setiap kelompok punya 5!", narration: "5 di setiap kelompok." } },
        { en: { explanation: "20 ÷ 4 = 5!", narration: "20 divided by 4 equals 5!" },
          id: { explanation: "20 ÷ 4 = 5!", narration: "20 dibagi 4 sama dengan 5!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 1, "division",
      { en: { text: "What is 8 divided by 2?", answer: "4" },
        id: { text: "Berapa 8 dibagi 2?", answer: "4" } },
      [
        { en: { explanation: "Share 8 items into 2 equal groups.", narration: "Share 8 into 2 equal groups." },
          id: { explanation: "Bagi 8 item ke dalam 2 kelompok yang sama.", narration: "Bagi 8 ke dalam 2 kelompok yang sama." } },
        { en: { explanation: "Half of 8 is 4. Each group has 4!", narration: "4 in each group." },
          id: { explanation: "Setengah dari 8 adalah 4. Setiap kelompok punya 4!", narration: "4 di setiap kelompok." } },
        { en: { explanation: "8 ÷ 2 = 4!", narration: "8 divided by 2 equals 4!" },
          id: { explanation: "8 ÷ 2 = 4!", narration: "8 dibagi 2 sama dengan 4!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 3, "division",
      { en: { text: "Divide 24 by 6. What is the answer?", answer: "4" },
        id: { text: "Bagi 24 dengan 6. Berapa hasilnya?", answer: "4" } },
      [
        { en: { explanation: "Share 24 items into 6 equal groups.", narration: "Share 24 into 6 equal groups." },
          id: { explanation: "Bagi 24 item ke dalam 6 kelompok yang sama.", narration: "Bagi 24 ke dalam 6 kelompok yang sama." } },
        { en: { explanation: "Think: 6 × 4 = 24. So 24 ÷ 6 = 4. Each group has 4!", narration: "4 in each group." },
          id: { explanation: "Pikir: 6 × 4 = 24. Jadi 24 ÷ 6 = 4. Setiap kelompok punya 4!", narration: "4 di setiap kelompok." } },
        { en: { explanation: "24 ÷ 6 = 4!", narration: "24 divided by 6 equals 4!" },
          id: { explanation: "24 ÷ 6 = 4!", narration: "24 dibagi 6 sama dengan 4!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 2, "division",
      { en: { text: "What is 18 divided by 3?", answer: "6" },
        id: { text: "Berapa 18 dibagi 3?", answer: "6" } },
      [
        { en: { explanation: "Share 18 items into 3 equal groups.", narration: "Share 18 into 3 equal groups." },
          id: { explanation: "Bagi 18 item ke dalam 3 kelompok yang sama.", narration: "Bagi 18 ke dalam 3 kelompok yang sama." } },
        { en: { explanation: "Think: 3 + 3 + 3 + 3 + 3 + 3 = 18. That's 6 groups of 3. Each group has 6!", narration: "6 in each group." },
          id: { explanation: "Pikir: 3 + 3 + 3 + 3 + 3 + 3 = 18. Itu 6 kelompok dari 3. Setiap kelompok punya 6!", narration: "6 di setiap kelompok." } },
        { en: { explanation: "18 ÷ 3 = 6!", narration: "18 divided by 3 equals 6!" },
          id: { explanation: "18 ÷ 3 = 6!", narration: "18 dibagi 3 sama dengan 6!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 1, "division",
      { en: { text: "What is 6 divided by 1?", answer: "6" },
        id: { text: "Berapa 6 dibagi 1?", answer: "6" } },
      [
        { en: { explanation: "Share 6 items into 1 group. All items go into one group!", narration: "All 6 in one group." },
          id: { explanation: "Bagi 6 item ke dalam 1 kelompok. Semua item masuk ke satu kelompok!", narration: "Semua 6 dalam satu kelompok." } },
        { en: { explanation: "6 ÷ 1 = 6!", narration: "6 divided by 1 equals 6!" },
          id: { explanation: "6 ÷ 1 = 6!", narration: "6 dibagi 1 sama dengan 6!" } },
        { en: { explanation: "Any number divided by 1 is itself!", narration: "Any number divided by 1 is itself." },
          id: { explanation: "Setiap angka dibagi 1 adalah dirinya sendiri!", narration: "Setiap angka dibagi 1 adalah dirinya sendiri." } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 3, "division",
      { en: { text: "What is 30 divided by 5?", answer: "6" },
        id: { text: "Berapa 30 dibagi 5?", answer: "6" } },
      [
        { en: { explanation: "Share 30 items into 5 equal groups.", narration: "Share 30 into 5 equal groups." },
          id: { explanation: "Bagi 30 item ke dalam 5 kelompok yang sama.", narration: "Bagi 30 ke dalam 5 kelompok yang sama." } },
        { en: { explanation: "Think: 5 × 6 = 30. So 30 ÷ 5 = 6. Each group has 6!", narration: "6 in each group." },
          id: { explanation: "Pikir: 5 × 6 = 30. Jadi 30 ÷ 5 = 6. Setiap kelompok punya 6!", narration: "6 di setiap kelompok." } },
        { en: { explanation: "30 ÷ 5 = 6!", narration: "30 divided by 5 equals 6!" },
          id: { explanation: "30 ÷ 5 = 6!", narration: "30 dibagi 5 sama dengan 6!" } },
      ]
    );

    await createQuestionWithSteps(divisionTopic.id, 2, "division",
      { en: { text: "What is 16 divided by 4?", answer: "4" },
        id: { text: "Berapa 16 dibagi 4?", answer: "4" } },
      [
        { en: { explanation: "Share 16 items into 4 equal groups.", narration: "Share 16 into 4 equal groups." },
          id: { explanation: "Bagi 16 item ke dalam 4 kelompok yang sama.", narration: "Bagi 16 ke dalam 4 kelompok yang sama." } },
        { en: { explanation: "Think: 4 + 4 + 4 + 4 = 16. That's 4 groups of 4. Each group has 4!", narration: "4 in each group." },
          id: { explanation: "Pikir: 4 + 4 + 4 + 4 = 16. Itu 4 kelompok dari 4. Setiap kelompok punya 4!", narration: "4 di setiap kelompok." } },
        { en: { explanation: "16 ÷ 4 = 4!", narration: "16 divided by 4 equals 4!" },
          id: { explanation: "16 ÷ 4 = 4!", narration: "16 dibagi 4 sama dengan 4!" } },
      ]
    );

    // ==================== FRACTIONS QUESTIONS ====================
    console.log("Creating fractions questions...");

    await createQuestionWithSteps(fractionsTopic.id, 1, "fractions",
      { en: { text: "What is 1/2 of 8?", answer: "4" },
        id: { text: "Berapa 1/2 dari 8?", answer: "4" } },
      [
        { en: { explanation: "1/2 means one half. Half of 8 is what we need.", narration: "Find half of 8." },
          id: { explanation: "1/2 berarti setengah. Setengah dari 8 adalah yang kita butuh.", narration: "Cari setengah dari 8." } },
        { en: { explanation: "Divide 8 into 2 equal parts: 4 and 4. So 1/2 of 8 = 4.", narration: "8 divided by 2 equals 4." },
          id: { explanation: "Bagi 8 ke dalam 2 bagian yang sama: 4 dan 4. Jadi 1/2 dari 8 = 4.", narration: "8 dibagi 2 sama dengan 4." } },
        { en: { explanation: "1/2 of 8 = 4!", narration: "One half of 8 is 4!" },
          id: { explanation: "1/2 dari 8 = 4!", narration: "Setengah dari 8 adalah 4!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 1, "fractions",
      { en: { text: "What is 1/2 of 10?", answer: "5" },
        id: { text: "Berapa 1/2 dari 10?", answer: "5" } },
      [
        { en: { explanation: "Find half of 10.", narration: "Find half of 10." },
          id: { explanation: "Cari setengah dari 10.", narration: "Cari setengah dari 10." } },
        { en: { explanation: "Divide 10 into 2 equal parts: 5 and 5. So 1/2 of 10 = 5.", narration: "10 divided by 2 equals 5." },
          id: { explanation: "Bagi 10 ke dalam 2 bagian yang sama: 5 dan 5. Jadi 1/2 dari 10 = 5.", narration: "10 dibagi 2 sama dengan 5." } },
        { en: { explanation: "1/2 of 10 = 5!", narration: "One half of 10 is 5!" },
          id: { explanation: "1/2 dari 10 = 5!", narration: "Setengah dari 10 adalah 5!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 2, "fractions",
      { en: { text: "What is 1/4 of 12?", answer: "3" },
        id: { text: "Berapa 1/4 dari 12?", answer: "3" } },
      [
        { en: { explanation: "1/4 means one-fourth. Divide 12 into 4 equal parts.", narration: "Find one-fourth of 12." },
          id: { explanation: "1/4 berarti seperempat. Bagi 12 ke dalam 4 bagian yang sama.", narration: "Cari seperempat dari 12." } },
        { en: { explanation: "12 ÷ 4 = 3. So 1/4 of 12 = 3.", narration: "12 divided by 4 equals 3." },
          id: { explanation: "12 ÷ 4 = 3. Jadi 1/4 dari 12 = 3.", narration: "12 dibagi 4 sama dengan 3." } },
        { en: { explanation: "1/4 of 12 = 3!", narration: "One-fourth of 12 is 3!" },
          id: { explanation: "1/4 dari 12 = 3!", narration: "Seperempat dari 12 adalah 3!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 2, "fractions",
      { en: { text: "What is 1/4 of 20?", answer: "5" },
        id: { text: "Berapa 1/4 dari 20?", answer: "5" } },
      [
        { en: { explanation: "Find one-fourth of 20.", narration: "Find one-fourth of 20." },
          id: { explanation: "Cari seperempat dari 20.", narration: "Cari seperempat dari 20." } },
        { en: { explanation: "20 ÷ 4 = 5. So 1/4 of 20 = 5.", narration: "20 divided by 4 equals 5." },
          id: { explanation: "20 ÷ 4 = 5. Jadi 1/4 dari 20 = 5.", narration: "20 dibagi 4 sama dengan 5." } },
        { en: { explanation: "1/4 of 20 = 5!", narration: "One-fourth of 20 is 5!" },
          id: { explanation: "1/4 dari 20 = 5!", narration: "Seperempat dari 20 adalah 5!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 1, "fractions",
      { en: { text: "What is 1/2 of 6?", answer: "3" },
        id: { text: "Berapa 1/2 dari 6?", answer: "3" } },
      [
        { en: { explanation: "Find half of 6.", narration: "Find half of 6." },
          id: { explanation: "Cari setengah dari 6.", narration: "Cari setengah dari 6." } },
        { en: { explanation: "Divide 6 into 2 equal parts: 3 and 3. So 1/2 of 6 = 3.", narration: "6 divided by 2 equals 3." },
          id: { explanation: "Bagi 6 ke dalam 2 bagian yang sama: 3 dan 3. Jadi 1/2 dari 6 = 3.", narration: "6 dibagi 2 sama dengan 3." } },
        { en: { explanation: "1/2 of 6 = 3!", narration: "One half of 6 is 3!" },
          id: { explanation: "1/2 dari 6 = 3!", narration: "Setengah dari 6 adalah 3!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 3, "fractions",
      { en: { text: "What is 1/4 of 16?", answer: "4" },
        id: { text: "Berapa 1/4 dari 16?", answer: "4" } },
      [
        { en: { explanation: "Find one-fourth of 16.", narration: "Find one-fourth of 16." },
          id: { explanation: "Cari seperempat dari 16.", narration: "Cari seperempat dari 16." } },
        { en: { explanation: "Think: 4 + 4 + 4 + 4 = 16. So one part (1/4) = 4.", narration: "16 divided by 4 equals 4." },
          id: { explanation: "Pikir: 4 + 4 + 4 + 4 = 16. Jadi satu bagian (1/4) = 4.", narration: "16 dibagi 4 sama dengan 4." } },
        { en: { explanation: "1/4 of 16 = 4!", narration: "One-fourth of 16 is 4!" },
          id: { explanation: "1/4 dari 16 = 4!", narration: "Seperempat dari 16 adalah 4!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 2, "fractions",
      { en: { text: "What is 1/2 of 14?", answer: "7" },
        id: { text: "Berapa 1/2 dari 14?", answer: "7" } },
      [
        { en: { explanation: "Find half of 14.", narration: "Find half of 14." },
          id: { explanation: "Cari setengah dari 14.", narration: "Cari setengah dari 14." } },
        { en: { explanation: "Divide 14 into 2 equal parts: 7 and 7. So 1/2 of 14 = 7.", narration: "14 divided by 2 equals 7." },
          id: { explanation: "Bagi 14 ke dalam 2 bagian yang sama: 7 dan 7. Jadi 1/2 dari 14 = 7.", narration: "14 dibagi 2 sama dengan 7." } },
        { en: { explanation: "1/2 of 14 = 7!", narration: "One half of 14 is 7!" },
          id: { explanation: "1/2 dari 14 = 7!", narration: "Setengah dari 14 adalah 7!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 1, "fractions",
      { en: { text: "What is 1/2 of 4?", answer: "2" },
        id: { text: "Berapa 1/2 dari 4?", answer: "2" } },
      [
        { en: { explanation: "Find half of 4.", narration: "Find half of 4." },
          id: { explanation: "Cari setengah dari 4.", narration: "Cari setengah dari 4." } },
        { en: { explanation: "Divide 4 into 2 equal parts: 2 and 2. So 1/2 of 4 = 2.", narration: "4 divided by 2 equals 2." },
          id: { explanation: "Bagi 4 ke dalam 2 bagian yang sama: 2 dan 2. Jadi 1/2 dari 4 = 2.", narration: "4 dibagi 2 sama dengan 2." } },
        { en: { explanation: "1/2 of 4 = 2!", narration: "One half of 4 is 2!" },
          id: { explanation: "1/2 dari 4 = 2!", narration: "Setengah dari 4 adalah 2!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 3, "fractions",
      { en: { text: "What is 1/4 of 24?", answer: "6" },
        id: { text: "Berapa 1/4 dari 24?", answer: "6" } },
      [
        { en: { explanation: "Find one-fourth of 24.", narration: "Find one-fourth of 24." },
          id: { explanation: "Cari seperempat dari 24.", narration: "Cari seperempat dari 24." } },
        { en: { explanation: "Think: 6 + 6 + 6 + 6 = 24. So one part (1/4) = 6.", narration: "24 divided by 4 equals 6." },
          id: { explanation: "Pikir: 6 + 6 + 6 + 6 = 24. Jadi satu bagian (1/4) = 6.", narration: "24 dibagi 4 sama dengan 6." } },
        { en: { explanation: "1/4 of 24 = 6!", narration: "One-fourth of 24 is 6!" },
          id: { explanation: "1/4 dari 24 = 6!", narration: "Seperempat dari 24 adalah 6!" } },
      ]
    );

    await createQuestionWithSteps(fractionsTopic.id, 2, "fractions",
      { en: { text: "What is 1/4 of 8?", answer: "2" },
        id: { text: "Berapa 1/4 dari 8?", answer: "2" } },
      [
        { en: { explanation: "Find one-fourth of 8.", narration: "Find one-fourth of 8." },
          id: { explanation: "Cari seperempat dari 8.", narration: "Cari seperempat dari 8." } },
        { en: { explanation: "Think: 2 + 2 + 2 + 2 = 8. So one part (1/4) = 2.", narration: "8 divided by 4 equals 2." },
          id: { explanation: "Pikir: 2 + 2 + 2 + 2 = 8. Jadi satu bagian (1/4) = 2.", narration: "8 dibagi 4 sama dengan 2." } },
        { en: { explanation: "1/4 of 8 = 2!", narration: "One-fourth of 8 is 2!" },
          id: { explanation: "1/4 dari 8 = 2!", narration: "Seperempat dari 8 adalah 2!" } },
      ]
    );

    console.log("Done! Sample data seeded.");
    console.log("Summary:");
    console.log("- 5 topics created");
    console.log("- 50 questions created (10 per topic)");
    console.log("- 150 steps created (3 per question)");
    console.log("- All content bilingual (EN/ID)");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding sample data:", err);
    process.exit(1);
  }
}

seedSamples();
