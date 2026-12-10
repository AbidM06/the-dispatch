/**
 * tests/newsRefresh.test.js — the News tab's REFRESH button and its time label (owner, 2026-12-10).
 *
 * Contract:
 *  1. `GET /api/news` reports `fetchedAt` = when the headlines were really fetched from Finnhub,
 *     not when the response was sent. A cached answer keeps the original fetch time.
 *  2. `GET /api/news?refresh=1` (the REFRESH button) fetches Finnhub again — free — unless the
 *     headlines are under 60 seconds old (a guard against repeated clicks; Finnhub's free tier is
 *     rate-limited). Without `refresh=1` a warm cache is served as before (page loads stay cheap).
 *  3. If a forced refresh fails, the previous headlines are served with their real fetch time and
 *     `refreshFailed` says why — never relabelled as new.
 */
"use strict";

const request = require("supertest");

let mockGetMarketNews, realNow, offset;
function setup() {
  jest.resetModules();
  realNow = Date.now.bind(Date);
  offset = 0;
  jest.spyOn(Date, "now").mockImplementation(() => realNow() + offset);
  mockGetMarketNews = jest.fn(async () => [{ id: 1, headline: "Oil jumps", source: "Reuters", url: "https://example.com/a", datetime: new Date(Date.now()).toISOString() }]);
  jest.mock("../server/providers/finnhub", () => ({
    getMarketNews: (...a) => mockGetMarketNews(...a), getCompanyNews: jest.fn(async () => []),
    getEarningsCalendar: jest.fn(async () => []), getEconomicCalendar: jest.fn(async () => []),
    getNewsSentiment: jest.fn(async () => null), isConfigured: () => true,
    TTL_NEWS_MS: 30 * 60 * 1000, TTL_CALENDAR_MS: 60 * 60 * 1000,
  }));
  return require("../server/index");
}
afterEach(() => { jest.restoreAllMocks(); });

describe("News REFRESH fetches again and labels the real fetch time", () => {
  test("a cached answer keeps the time the headlines were fetched, not the time of the request", async () => {
    const app = setup();
    const first = (await request(app).get("/api/news")).body;
    expect(first.source).toBe("live");
    offset = 5 * 60 * 1000;                                   // five minutes later, page reopened
    const second = (await request(app).get("/api/news")).body;
    expect(second.source).toBe("cache");
    expect(second.fetchedAt).toBe(first.fetchedAt);
    expect(mockGetMarketNews).toHaveBeenCalledTimes(1);           // page loads still use the cache
  });

  test("refresh=1 fetches Finnhub again once the headlines are over 60 seconds old", async () => {
    const app = setup();
    const first = (await request(app).get("/api/news")).body;
    offset = 61 * 1000;
    mockGetMarketNews = jest.fn(async () => [{ id: 2, headline: "Refiners cut runs", source: "Reuters", url: "https://example.com/b", datetime: new Date(Date.now()).toISOString() }]);
    const res = (await request(app).get("/api/news?refresh=1")).body;
    expect(mockGetMarketNews).toHaveBeenCalledTimes(1);
    expect(res.source).toBe("live");
    expect(res.data.headlines[0].headline).toBe("Refiners cut runs");
    expect(Date.parse(res.fetchedAt) - Date.parse(first.fetchedAt)).toBeGreaterThanOrEqual(60 * 1000);
    // The news card reads the same cache, so it now sees the new headlines too.
    expect(require("../server/cache").get("news:market")[0].headline).toBe("Refiners cut runs");
  });

  test("refresh=1 within 60 seconds of the last fetch does not call Finnhub again", async () => {
    const app = setup();
    const first = (await request(app).get("/api/news")).body;
    offset = 20 * 1000;
    const res = (await request(app).get("/api/news?refresh=1")).body;
    expect(mockGetMarketNews).toHaveBeenCalledTimes(1);
    expect(res.source).toBe("cache");
    expect(res.fetchedAt).toBe(first.fetchedAt);
  });

  test("a failed forced refresh serves the old headlines with their old time and says it failed", async () => {
    const app = setup();
    const first = (await request(app).get("/api/news")).body;
    offset = 2 * 60 * 1000;
    mockGetMarketNews = jest.fn(async () => { throw new Error("Finnhub 429"); });
    const res = (await request(app).get("/api/news?refresh=1")).body;
    expect(res.data.headlines[0].headline).toBe("Oil jumps");
    expect(res.fetchedAt).toBe(first.fetchedAt);
    expect(res.source).toBe("cache");
    expect(res.refreshFailed).toMatch(/Finnhub 429/);
  });
});

describe("client: REFRESH asks for a fresh fetch and the label says when headlines were fetched", () => {
  const html = require("fs").readFileSync(require("path").join(__dirname, "../client/index.html"), "utf8");
  test("the REFRESH button calls loadNews(true), which adds refresh=1", () => {
    expect(html).toMatch(/onClick:\s*\(\)\s*=>\s*loadNews\(true\)/);
    expect(html).toMatch(/apiFetch\('\/api\/news'\s*\+\s*\(force\s*\?\s*'\?refresh=1'\s*:\s*''\)\)/);
  });
  test("the header labels the time as the fetch time", () => {
    expect(html).toMatch(/'FETCHED '/);
  });
});
