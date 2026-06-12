import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { PageContent, SiteDesign } from "../lib/types";

/** Тип записи провайдера Auth.js (совместимо с @auth/drizzle-adapter). */
type AdapterAccountType = "oauth" | "oidc" | "email" | "webauthn";

/**
 * Роли RBAC (ТЗ §3):
 * - admin   — полный доступ: схематика, дизайн, пользователи, публикация
 * - editor  — правка содержимого блоков (текст/картинки/ссылки), без схематики и дизайна
 * - viewer  — только предпросмотр «как посетитель», без прав редактирования
 */
export const userRole = pgEnum("user_role", ["admin", "editor", "viewer"]);

/** Статус страницы/сайта в жизненном цикле публикации. */
export const publishStatus = pgEnum("publish_status", ["draft", "published"]);

// ---------------------------------------------------------------------------
// Auth.js (NextAuth) — таблицы, совместимые с @auth/drizzle-adapter,
// расширенные полями role и passwordHash.
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  /** Хеш пароля для Credentials-провайдера (bcrypt). */
  passwordHash: text("password_hash"),
  /** Требовать смену пароля при следующем входе (после сброса админом). */
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  role: userRole("role").notNull().default("viewer"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ],
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

// ---------------------------------------------------------------------------
// Доменные таблицы (ТЗ §6)
// ---------------------------------------------------------------------------

/** Сайт/проект: владелец, настройки дизайна, поддомен, статус публикации. */
export const sites = pgTable(
  "sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** Поддомен мультитенантности: <subdomain>.example.com */
    subdomain: text("subdomain").notNull(),
    /** Настройки темы и стилистики (дизайн-токены), см. lib/types. */
    design: jsonb("design").$type<SiteDesign>().notNull(),
    status: publishStatus("status").notNull().default("draft"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (site) => [uniqueIndex("sites_subdomain_idx").on(site.subdomain)],
);

/** Страница сайта: дерево блоков Puck в JSONB + published-снимок. */
export const pages = pgTable(
  "pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    /** Путь страницы в пределах сайта; "/" — главная. */
    path: text("path").notNull().default("/"),
    /** Рабочая (черновик) версия дерева блоков. */
    content: jsonb("content").$type<PageContent>().notNull(),
    /** Снимок, отдаваемый публично; null — ещё не публиковалась. */
    publishedContent: jsonb("published_content").$type<PageContent>(),
    status: publishStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (page) => [uniqueIndex("pages_site_path_idx").on(page.siteId, page.path)],
);

/** Заявки из блока «Форма обратной связи» (ТЗ §5). */
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  siteId: uuid("site_id")
    .notNull()
    .references(() => sites.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

/** Загруженные изображения: метаданные + ссылка на файл в хранилище. */
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  siteId: uuid("site_id")
    .notNull()
    .references(() => sites.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  /** Ключ объекта в сторадже (R2/Supabase). */
  storageKey: text("storage_key").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Связи (для типобезопасных join-запросов Drizzle)
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
  sites: many(sites),
  accounts: many(accounts),
  sessions: many(sessions),
}));

export const sitesRelations = relations(sites, ({ one, many }) => ({
  owner: one(users, { fields: [sites.ownerId], references: [users.id] }),
  pages: many(pages),
  media: many(media),
  leads: many(leads),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  site: one(sites, { fields: [leads.siteId], references: [sites.id] }),
}));

export const pagesRelations = relations(pages, ({ one }) => ({
  site: one(sites, { fields: [pages.siteId], references: [sites.id] }),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  site: one(sites, { fields: [media.siteId], references: [sites.id] }),
}));

// Удобные типы строк для приложения.
export type User = typeof users.$inferSelect;
export type Site = typeof sites.$inferSelect;
export type NewSite = typeof sites.$inferInsert;
export type Page = typeof pages.$inferSelect;
export type NewPage = typeof pages.$inferInsert;
export type Media = typeof media.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type UserRole = (typeof userRole.enumValues)[number];
