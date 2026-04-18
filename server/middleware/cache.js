import { Report } from "../models/Report.js";

const TTL_MS = 24 * 60 * 60 * 1000;

export async function getFreshCachedReport(username) {
  const u = String(username).toLowerCase();
  const doc = await Report.findOne({ username: u });
  if (!doc) return null;
  if (doc.expiresAt && doc.expiresAt.getTime() < Date.now()) {
    await Report.deleteOne({ _id: doc._id });
    return null;
  }
  return doc;
}

export function buildExpiresAt() {
  return new Date(Date.now() + TTL_MS);
}
