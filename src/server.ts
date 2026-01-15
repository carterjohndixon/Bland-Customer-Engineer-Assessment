import "dotenv/config";
import express, { Request, Response } from "express";
import basicAuth from "basic-auth";
import crypto from "crypto";
import { DatabaseStorage } from "./db.js";
import type { InsertUser } from "./schema.js";

const app = express();
app.use(express.json());

const storage = new DatabaseStorage();

const API_USERNAME = "bland-api-key";
const API_PASSWORD = "1234567890";

const pendingContactIds = new Set<string>();

function requireAuth(req: Request, res: Response): boolean {
  const creds = basicAuth(req);

  if (!creds || creds.name !== API_USERNAME || creds.pass !== API_PASSWORD) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }

  return true;
}

app.post("/confirm-user", (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;

  const { first_name, last_name } = req.body || {};

  if (!first_name || !last_name) {
    return res.status(400).json({
      error: "Missing first_name or last_name",
    });
  }

  const contact_id = crypto.randomBytes(6).toString("base64url");
  pendingContactIds.add(contact_id);

  return res.json({ 
    contact_id
  });
});

app.post("/store-user", async (req: Request, res: Response) => {
  if (!requireAuth(req, res)) return;

  const {
    preferred_salary,
    first_name,
    last_name,
    preferred_start_date,
    user_contact_id,
    interview_data_and_time,
  } = req.body || {};

  if (!first_name || !last_name || !user_contact_id) {
    return res.status(400).json({
      error: "Missing required fields: first_name, last_name, user_contact_id",
    });
  }

  if (!pendingContactIds.has(user_contact_id)) {
    return res.status(401).json({
      error: "Invalid contact_id. Call /confirm-user first.",
    });
  }

  try {
    const userData: InsertUser = {
      first_name,
      last_name,
      preferred_start_date: preferred_start_date || null,
      contact_id: user_contact_id,
      preferred_salary: preferred_salary || null,
      interview_data_and_time: interview_data_and_time || null
    };

    const user = await storage.createUser(userData);

    pendingContactIds.delete(user_contact_id);

    return res.status(201).json({
      message: "User stored successfully",
      user,
    });
  } catch (error) {
    console.error("Database error:", error);
    return res.status(500).json({ error: "Failed to store user" });
  }
});

const port = 4005;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});