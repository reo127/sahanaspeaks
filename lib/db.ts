import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { MongoClient, type Db } from "mongodb";
import {
  DEFAULT_LEADS,
  DEFAULT_REVIEWS,
  DEFAULT_SESSIONS,
  DEFAULT_SETTINGS,
} from "./seed";
import type {
  Booking,
  Lead,
  LeadStatus,
  OtpRecord,
  PaymentStatus,
  PublicSiteData,
  Review,
  SessionTopic,
  SiteSettings,
} from "./types";

interface LocalStore {
  leads: Lead[];
  bookings: Booking[];
  otps: OtpRecord[];
  reviews: Review[];
  sessions: SessionTopic[];
  settings: SiteSettings;
}

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "local-db.json");

declare global {
  var __sahanaMongoClientPromise: Promise<MongoClient> | undefined;
  var __sahanaWriteQueue: Promise<void> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }
  const dbName = process.env.MONGODB_DB?.trim() || "sahana_speaks";

  if (!globalThis.__sahanaMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 6000,
    });
    globalThis.__sahanaMongoClientPromise = client.connect();
  }

  const client = await globalThis.__sahanaMongoClientPromise;
  const db = client.db(dbName);
  await ensureMongoSeeded(db);
  return db;
}

let mongoSeeded = false;
async function ensureMongoSeeded(db: Db) {
  if (mongoSeeded) return;
  const sessionsCol = db.collection<SessionTopic>("sessions");
  const reviewsCol = db.collection<Review>("reviews");
  const settingsCol = db.collection<SiteSettings>("settings");

  const [sessionCount, reviewCount, existingSettings] = await Promise.all([
    sessionsCol.countDocuments(),
    reviewsCol.countDocuments(),
    settingsCol.findOne({ id: "global" }),
  ]);

  if (sessionCount === 0) {
    await sessionsCol.insertMany(DEFAULT_SESSIONS);
  }
  if (reviewCount === 0) {
    await reviewsCol.insertMany(DEFAULT_REVIEWS);
  }
  if (!existingSettings) {
    await settingsCol.insertOne(DEFAULT_SETTINGS);
  }
  mongoSeeded = true;
}

async function readLocalStore(): Promise<LocalStore> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      leads: parsed.leads ?? DEFAULT_LEADS,
      bookings: parsed.bookings ?? [],
      otps: parsed.otps ?? [],
      reviews: parsed.reviews ?? DEFAULT_REVIEWS,
      sessions: parsed.sessions ?? DEFAULT_SESSIONS,
      settings: parsed.settings ?? DEFAULT_SETTINGS,
    };
  } catch {
    const initial: LocalStore = {
      leads: DEFAULT_LEADS,
      bookings: [],
      otps: [],
      reviews: DEFAULT_REVIEWS,
      sessions: DEFAULT_SESSIONS,
      settings: DEFAULT_SETTINGS,
    };
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(data: LocalStore): Promise<void> {
  const prev = globalThis.__sahanaWriteQueue ?? Promise.resolve();
  const next = prev.then(async () => {
    await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  });
  globalThis.__sahanaWriteQueue = next.catch(() => {});
  await next;
}

function stripMongoId<T extends Record<string, unknown>>(doc: T): Omit<T, "_id"> {
  const { _id, ...rest } = doc;
  void _id;
  return rest;
}

// ---------- PUBLIC & SHARED READS ----------

export async function getPublicSiteData(): Promise<PublicSiteData> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const [sessions, reviews, settings] = await Promise.all([
      db.collection<SessionTopic>("sessions").find({ active: true }).sort({ order: 1 }).toArray(),
      db.collection<Review>("reviews").find({}).sort({ createdAt: -1 }).toArray(),
      db.collection<SiteSettings>("settings").findOne({ id: "global" }),
    ]);

    return {
      sessions: sessions.map((s) => stripMongoId(s as unknown as Record<string, unknown>) as unknown as SessionTopic),
      reviews: reviews.map((r) => stripMongoId(r as unknown as Record<string, unknown>) as unknown as Review),
      settings: settings
        ? (stripMongoId(settings as unknown as Record<string, unknown>) as unknown as SiteSettings)
        : DEFAULT_SETTINGS,
      dbMode: "mongodb",
    };
  }

  const store = await readLocalStore();
  return {
    sessions: store.sessions.filter((s) => s.active).sort((a, b) => a.order - b.order),
    reviews: [...store.reviews].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    settings: store.settings,
    dbMode: "local-fallback",
  };
}

// ---------- LEADS ----------

export async function listLeads(): Promise<Lead[]> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const docs = await db
      .collection<Lead>("leads")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as Lead);
  }
  const store = await readLocalStore();
  return [...store.leads].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createLead(
  input: Omit<Lead, "id" | "status" | "createdAt">
): Promise<Lead> {
  const lead: Lead = {
    ...input,
    id: `lead-${crypto.randomUUID()}`,
    status: "new",
    notes: input.notes ?? "",
    createdAt: new Date().toISOString(),
  };

  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<Lead>("leads").insertOne(lead);
    return lead;
  }

  const store = await readLocalStore();
  store.leads.unshift(lead);
  await writeLocalStore(store);
  return lead;
}

export async function updateLead(
  id: string,
  patch: Partial<Pick<Lead, "status" | "notes" | "paymentStatus" | "bookingId">>
): Promise<Lead | null> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db
      .collection<Lead>("leads")
      .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after" });
    return res
      ? (stripMongoId(res as unknown as Record<string, unknown>) as unknown as Lead)
      : null;
  }

  const store = await readLocalStore();
  const idx = store.leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;
  store.leads[idx] = { ...store.leads[idx], ...patch };
  await writeLocalStore(store);
  return store.leads[idx];
}

export async function deleteLead(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db.collection<Lead>("leads").deleteOne({ id });
    return res.deletedCount > 0;
  }

  const store = await readLocalStore();
  const before = store.leads.length;
  store.leads = store.leads.filter((l) => l.id !== id);
  if (store.leads.length === before) return false;
  await writeLocalStore(store);
  return true;
}

// ---------- BOOKINGS & PAYMENTS ----------

export async function createBooking(
  input: Omit<Booking, "id" | "createdAt" | "updatedAt">
): Promise<Booking> {
  const now = new Date().toISOString();
  const booking: Booking = {
    ...input,
    email: input.email.trim().toLowerCase(),
    id: `bkg-${crypto.randomUUID()}`,
    createdAt: now,
    updatedAt: now,
  };

  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<Booking>("bookings").insertOne(booking);
    return booking;
  }

  const store = await readLocalStore();
  store.bookings.unshift(booking);
  await writeLocalStore(store);
  return booking;
}

export async function listBookings(): Promise<Booking[]> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const docs = await db
      .collection<Booking>("bookings")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as Booking);
  }
  const store = await readLocalStore();
  return [...store.bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function listBookingsByEmail(email: string): Promise<Booking[]> {
  const normalized = email.trim().toLowerCase();
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const docs = await db
      .collection<Booking>("bookings")
      .find({ email: normalized })
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as Booking);
  }
  const store = await readLocalStore();
  return store.bookings
    .filter((b) => b.email.trim().toLowerCase() === normalized)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getBookingById(id: string): Promise<Booking | null> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db.collection<Booking>("bookings").findOne({ id });
    return doc
      ? (stripMongoId(doc as unknown as Record<string, unknown>) as unknown as Booking)
      : null;
  }
  const store = await readLocalStore();
  return store.bookings.find((b) => b.id === id) ?? null;
}

export async function getBookingByOrderId(orderId: string): Promise<Booking | null> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db
      .collection<Booking>("bookings")
      .findOne({ razorpayOrderId: orderId });
    return doc
      ? (stripMongoId(doc as unknown as Record<string, unknown>) as unknown as Booking)
      : null;
  }
  const store = await readLocalStore();
  return store.bookings.find((b) => b.razorpayOrderId === orderId) ?? null;
}

export async function updateBooking(
  id: string,
  patch: Partial<Omit<Booking, "id" | "createdAt">>
): Promise<Booking | null> {
  const fullPatch = { ...patch, updatedAt: new Date().toISOString() };
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db
      .collection<Booking>("bookings")
      .findOneAndUpdate({ id }, { $set: fullPatch }, { returnDocument: "after" });
    return res
      ? (stripMongoId(res as unknown as Record<string, unknown>) as unknown as Booking)
      : null;
  }

  const store = await readLocalStore();
  const idx = store.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  store.bookings[idx] = { ...store.bookings[idx], ...fullPatch };
  await writeLocalStore(store);
  return store.bookings[idx];
}

// ---------- EMAIL OTP RECORDS ----------

export async function saveOtpRecord(record: OtpRecord): Promise<void> {
  const normalizedEmail = record.email.trim().toLowerCase();
  const doc: OtpRecord = { ...record, email: normalizedEmail };

  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db
      .collection<OtpRecord>("otp_tokens")
      .updateOne({ email: normalizedEmail }, { $set: doc }, { upsert: true });
    return;
  }

  const store = await readLocalStore();
  store.otps = store.otps.filter((o) => o.email !== normalizedEmail);
  store.otps.push(doc);
  await writeLocalStore(store);
}

export async function getOtpRecord(email: string): Promise<OtpRecord | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db
      .collection<OtpRecord>("otp_tokens")
      .findOne({ email: normalizedEmail });
    return doc
      ? (stripMongoId(doc as unknown as Record<string, unknown>) as unknown as OtpRecord)
      : null;
  }
  const store = await readLocalStore();
  return store.otps.find((o) => o.email === normalizedEmail) ?? null;
}

export async function incrementOtpAttempts(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db
      .collection<OtpRecord>("otp_tokens")
      .updateOne({ email: normalizedEmail }, { $inc: { attempts: 1 } });
    return;
  }
  const store = await readLocalStore();
  const idx = store.otps.findIndex((o) => o.email === normalizedEmail);
  if (idx !== -1) {
    store.otps[idx].attempts += 1;
    await writeLocalStore(store);
  }
}

export async function deleteOtpRecord(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<OtpRecord>("otp_tokens").deleteOne({ email: normalizedEmail });
    return;
  }
  const store = await readLocalStore();
  store.otps = store.otps.filter((o) => o.email !== normalizedEmail);
  await writeLocalStore(store);
}

// ---------- REVIEWS ----------

export async function listReviews(): Promise<Review[]> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const docs = await db
      .collection<Review>("reviews")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as Review);
  }

  const store = await readLocalStore();
  return [...store.reviews].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createReview(
  input: Omit<Review, "id" | "createdAt">
): Promise<Review> {
  const review: Review = {
    ...input,
    id: `rev-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  };

  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<Review>("reviews").insertOne(review);
    return review;
  }

  const store = await readLocalStore();
  store.reviews.unshift(review);
  await writeLocalStore(store);
  return review;
}

export async function updateReview(
  id: string,
  patch: Partial<Omit<Review, "id" | "createdAt">>
): Promise<Review | null> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db
      .collection<Review>("reviews")
      .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after" });
    return res
      ? (stripMongoId(res as unknown as Record<string, unknown>) as unknown as Review)
      : null;
  }

  const store = await readLocalStore();
  const idx = store.reviews.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  store.reviews[idx] = { ...store.reviews[idx], ...patch };
  await writeLocalStore(store);
  return store.reviews[idx];
}

export async function deleteReview(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db.collection<Review>("reviews").deleteOne({ id });
    return res.deletedCount > 0;
  }

  const store = await readLocalStore();
  const before = store.reviews.length;
  store.reviews = store.reviews.filter((r) => r.id !== id);
  if (store.reviews.length === before) return false;
  await writeLocalStore(store);
  return true;
}

// ---------- SESSIONS & PRICING ----------

export async function listAllSessions(): Promise<SessionTopic[]> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const docs = await db
      .collection<SessionTopic>("sessions")
      .find({})
      .sort({ order: 1 })
      .toArray();
    return docs.map((d) => stripMongoId(d as unknown as Record<string, unknown>) as unknown as SessionTopic);
  }
  const store = await readLocalStore();
  return [...store.sessions].sort((a, b) => a.order - b.order);
}

export async function createSession(
  input: Omit<SessionTopic, "id">
): Promise<SessionTopic> {
  const session: SessionTopic = {
    ...input,
    id: `sess-${crypto.randomUUID()}`,
  };

  if (isMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<SessionTopic>("sessions").insertOne(session);
    return session;
  }

  const store = await readLocalStore();
  store.sessions.push(session);
  await writeLocalStore(store);
  return session;
}

export async function updateSession(
  id: string,
  patch: Partial<Omit<SessionTopic, "id">>
): Promise<SessionTopic | null> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db
      .collection<SessionTopic>("sessions")
      .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after" });
    return res
      ? (stripMongoId(res as unknown as Record<string, unknown>) as unknown as SessionTopic)
      : null;
  }

  const store = await readLocalStore();
  const idx = store.sessions.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  store.sessions[idx] = { ...store.sessions[idx], ...patch };
  await writeLocalStore(store);
  return store.sessions[idx];
}

export async function deleteSession(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db.collection<SessionTopic>("sessions").deleteOne({ id });
    return res.deletedCount > 0;
  }

  const store = await readLocalStore();
  const before = store.sessions.length;
  store.sessions = store.sessions.filter((s) => s.id !== id);
  if (store.sessions.length === before) return false;
  await writeLocalStore(store);
  return true;
}

// ---------- SITE SETTINGS ----------

export async function getSiteSettings(): Promise<SiteSettings> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db.collection<SiteSettings>("settings").findOne({ id: "global" });
    return doc
      ? (stripMongoId(doc as unknown as Record<string, unknown>) as unknown as SiteSettings)
      : DEFAULT_SETTINGS;
  }
  const store = await readLocalStore();
  return store.settings;
}

export async function updateSiteSettings(
  patch: Partial<Omit<SiteSettings, "id">>
): Promise<SiteSettings> {
  if (isMongoConfigured()) {
    const db = await getMongoDb();
    const current = await getSiteSettings();
    const updated: SiteSettings = { ...current, ...patch, id: "global" };
    await db
      .collection<SiteSettings>("settings")
      .updateOne({ id: "global" }, { $set: updated }, { upsert: true });
    return updated;
  }

  const store = await readLocalStore();
  store.settings = { ...store.settings, ...patch, id: "global" };
  await writeLocalStore(store);
  return store.settings;
}

export type { LeadStatus, PaymentStatus };
