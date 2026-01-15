import { pgTable, text, serial, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    createdAt: timestamp("created_at", {withTimezone: true, mode: 'string'}).defaultNow().notNull(),
    first_name: text("first_name"),
    last_name: text("last_name").notNull(),
    preferred_start_date: date("preferred_start_date", {mode: 'string'}),
    username: text("username").unique(),
    password: text("password"),
    contact_id: text("contact_id").unique(),
    preferred_salary: text("preferred_salary"),
    interview_data_and_time: timestamp("interview_data_and_time", {withTimezone: true, mode: 'string'}),
})

export const insertUserSchema = createInsertSchema(users).pick({
    first_name: true,
    last_name: true,
    username: true,
    password: true,
    preferred_start_date: true,
    contact_id: true,
    preferred_salary: true,
    interview_data_and_time: true
})

export type User = {
    id: number,
    createdAt: string,
    first_name: string | null,
    last_name: string | null,
    preferred_start_date: string | null,
    username: string | null,
    password: string | null,
    contact_id: string | null,
    preferred_salary: string | null,
    interview_data_and_time: string | null
};

export type InsertUser = {
    first_name?: string,
    last_name: string,
    preferred_start_date?: string,
    username?: string,
    password?: string,
    contact_id?: string,
    preferred_salary?: string,
    interview_data_and_time?: string | null
}