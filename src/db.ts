import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import type { InsertUser, User } from "./schema.ts";
import { users } from "./schema.ts";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is required");
}
  
const client = postgres(connectionString as string);
const db = drizzle(client);

function convertToUser(dbUser: typeof users.$inferSelect): User {
    return {
      id: dbUser.id,
      username: dbUser.username,
      password: dbUser.password,
      first_name: dbUser.first_name,
      last_name: dbUser.last_name,
      preferred_start_date: dbUser.preferred_start_date,
      contact_id: dbUser.contact_id,
      preferred_salary: dbUser.preferred_salary,
      createdAt: dbUser.createdAt,
      interview_data_and_time: dbUser.interview_data_and_time
    };
  }


export async function insertUser(user: InsertUser): Promise<User> {
  const result = await db.insert(users).values({
    first_name: user.first_name ?? null,
    last_name: user.last_name,
    preferred_start_date: user.preferred_start_date ?? null,
    contact_id: user.contact_id ?? null,
    preferred_salary: user.preferred_salary ?? null,
    username: user.username ?? null,
    password: user.password ?? null,
    interview_data_and_time: user.interview_data_and_time ?? null
  }).returning();
  
  return convertToUser(result[0]);
}

export interface IStorage {
    createUser(user: InsertUser): Promise<User>;
}

export class DatabaseStorage implements IStorage {
    async createUser(user: InsertUser): Promise<User> {
        return await insertUser(user);
    }
}

export { db };