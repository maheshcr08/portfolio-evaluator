import { Report } from "../models/Report.js";
import { buildExpiresAt, getFreshCachedReport } from "../middleware/cache.js";
import { fetchAggregatedData } from "../services/githubService.js";
import { computeReportPayload } from "../services/scoringService.js";

function clientShareBase() {
  const url = process.env.CLIENT_URL || "http://localhost:5173";
  return url.replace(/\/$/, "");
}

function mapReportDoc(doc) {
  const o = doc.toObject ? doc.toObject() : doc;
  delete o.__v;
  return o;
}

export async function getProfile(req, res, next) {
  try {
    const username = req.params.username?.trim();
    if (!username) {
      const err = new Error("Username is required");
      err.status = 400;
      return next(err);
    }

    const cached = await getFreshCachedReport(username);
    if (cached) {
      return res.json(mapReportDoc(cached));
    }

    const aggregated = await fetchAggregatedData(username);
    const payload = computeReportPayload(aggregated, clientShareBase());
    const expiresAt = buildExpiresAt();

    await Report.findOneAndUpdate(
      { username: payload.username },
      {
        ...payload,
        cachedAt: new Date(),
        expiresAt,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const saved = await Report.findOne({ username: payload.username });
    res.json(mapReportDoc(saved));
  } catch (e) {
    const st = e.status ?? e.response?.status;
    if (st === 404 || String(e.message || "").includes("404")) {
      const err = new Error("GitHub user not found");
      err.status = 404;
      return next(err);
    }
    next(e);
  }
}

export async function getCachedOnly(req, res, next) {
  try {
    const username = req.params.username?.trim();
    if (!username) {
      const err = new Error("Username is required");
      err.status = 400;
      return next(err);
    }
    const cached = await getFreshCachedReport(username);
    if (!cached) {
      const err = new Error("No cached report");
      err.status = 404;
      return next(err);
    }
    res.json(mapReportDoc(cached));
  } catch (e) {
    next(e);
  }
}

export async function compareProfiles(req, res, next) {
  try {
    const u1 = req.query.u1?.trim();
    const u2 = req.query.u2?.trim();
    if (!u1 || !u2) {
      const err = new Error("Query params u1 and u2 are required");
      err.status = 400;
      return next(err);
    }

    async function ensureReport(u) {
      let doc = await getFreshCachedReport(u);
      if (doc) return mapReportDoc(doc);
      const aggregated = await fetchAggregatedData(u);
      const payload = computeReportPayload(aggregated, clientShareBase());
      await Report.findOneAndUpdate(
        { username: payload.username },
        {
          ...payload,
          cachedAt: new Date(),
          expiresAt: buildExpiresAt(),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      const saved = await Report.findOne({ username: payload.username });
      return mapReportDoc(saved);
    }

    const [report1, report2] = await Promise.all([
      ensureReport(u1),
      ensureReport(u2),
    ]);

    res.json({ user1: report1, user2: report2 });
  } catch (e) {
    const st = e.status ?? e.response?.status;
    if (st === 404 || String(e.message || "").includes("404")) {
      const err = new Error("One or both GitHub users were not found");
      err.status = 404;
      return next(err);
    }
    next(e);
  }
}

export function health(req, res) {
  res.json({ status: "ok" });
}
