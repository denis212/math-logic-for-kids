import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Languages ──────────────────────────────────────────────
export const languages = pgTable("languages", {
  code: varchar("code", { length: 10 }).primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
});

// ─── Users ──────────────────────────────────────────────────
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  gradeLevel: integer("grade_level").default(2),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
  languagePreference: one(userLanguagePreference, {
    fields: [users.id],
    references: [userLanguagePreference.userId],
  }),
}));

// ─── User Language Preference ───────────────────────────────
export const userLanguagePreference = pgTable(
  "user_language_preference",
  {
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "Cascade" })
      .notNull(),
    languageCode: varchar("language_code", { length: 10 })
      .references(() => languages.code)
      .notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId] })]
);

// ─── Topics ─────────────────────────────────────────────────
export const topics = pgTable("topics", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  gradeLevel: integer("grade_level").default(2),
  orderIndex: integer("order_index").default(0),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const topicsRelations = relations(topics, ({ many }) => ({
  translations: many(topicTranslations),
  questions: many(questions),
}));

// ─── Topic Translations ─────────────────────────────────────
export const topicTranslations = pgTable(
  "topic_translations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    topicId: uuid("topic_id")
      .references(() => topics.id, { onDelete: "Cascade" })
      .notNull(),
    languageCode: varchar("language_code", { length: 10 })
      .references(() => languages.code)
      .notNull(),
    title: varchar("title", { length: 255 }),
    description: text("description"),
  },
  (t) => [uniqueIndex("topic_translations_unique").on(t.topicId, t.languageCode)]
);

export const topicTranslationsRelations = relations(topicTranslations, ({ one }) => ({
  topic: one(topics, { fields: [topicTranslations.topicId], references: [topics.id] }),
  language: one(languages, { fields: [topicTranslations.languageCode], references: [languages.code] }),
}));

// ─── Questions ──────────────────────────────────────────────
export const questions = pgTable("questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  topicId: uuid("topic_id")
    .references(() => topics.id, { onDelete: "Cascade" })
    .notNull(),
  difficulty: integer("difficulty").default(1),
  templateName: varchar("template_name", { length: 100 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const questionsRelations = relations(questions, ({ one, many }) => ({
  topic: one(topics, { fields: [questions.topicId], references: [topics.id] }),
  translations: many(questionTranslations),
  steps: many(steps),
}));

// ─── Question Translations ──────────────────────────────────
export const questionTranslations = pgTable(
  "question_translations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    questionId: uuid("question_id")
      .references(() => questions.id, { onDelete: "Cascade" })
      .notNull(),
    languageCode: varchar("language_code", { length: 10 })
      .references(() => languages.code)
      .notNull(),
    questionText: text("question_text").notNull(),
    answer: varchar("answer", { length: 255 }).notNull(),
  },
  (t) => [uniqueIndex("question_translations_unique").on(t.questionId, t.languageCode)]
);

export const questionTranslationsRelations = relations(questionTranslations, ({ one }) => ({
  question: one(questions, { fields: [questionTranslations.questionId], references: [questions.id] }),
  language: one(languages, { fields: [questionTranslations.languageCode], references: [languages.code] }),
}));

// ─── Steps ──────────────────────────────────────────────────
export const steps = pgTable("steps", {
  id: uuid("id").defaultRandom().primaryKey(),
  questionId: uuid("question_id")
    .references(() => questions.id, { onDelete: "Cascade" })
    .notNull(),
  orderIndex: integer("order_index").notNull(),
});

export const stepsRelations = relations(steps, ({ one, many }) => ({
  question: one(questions, { fields: [steps.questionId], references: [questions.id] }),
  translations: many(stepTranslations),
}));

// ─── Step Translations ──────────────────────────────────────
export const stepTranslations = pgTable(
  "step_translations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    stepId: uuid("step_id")
      .references(() => steps.id, { onDelete: "Cascade" })
      .notNull(),
    languageCode: varchar("language_code", { length: 10 })
      .references(() => languages.code)
      .notNull(),
    explanationText: text("explanation_text"),
    narrationText: text("narration_text"),
    narrationAudioUrl: text("narration_audio_url"),
  },
  (t) => [uniqueIndex("step_translations_unique").on(t.stepId, t.languageCode)]
);

export const stepTranslationsRelations = relations(stepTranslations, ({ one }) => ({
  step: one(steps, { fields: [stepTranslations.stepId], references: [steps.id] }),
  language: one(languages, { fields: [stepTranslations.languageCode], references: [languages.code] }),
}));

// ─── Attempts ───────────────────────────────────────────────
export const attempts = pgTable("attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "Cascade" })
    .notNull(),
  questionId: uuid("question_id")
    .references(() => questions.id, { onDelete: "Cascade" })
    .notNull(),
  userAnswer: varchar("user_answer", { length: 255 }).notNull(),
  isCorrect: boolean("is_correct").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const attemptsRelations = relations(attempts, ({ one }) => ({
  user: one(users, { fields: [attempts.userId], references: [users.id] }),
  question: one(questions, { fields: [attempts.questionId], references: [questions.id] }),
}));
