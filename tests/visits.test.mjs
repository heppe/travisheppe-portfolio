import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ACCOUNT_TAG,
  SITE_TAG,
  VISITS_QUERY,
  aggregateDailyTotals,
  handleVisitsRequest,
  parseRangeDays,
  resolveDateRange,
} from "../functions/_lib/visits.js";

function memoryCache() {
  const store = new Map();
  return {
    store,
    async match(request) {
      const hit = store.get(request.url);
      return hit ? hit.clone() : undefined;
    },
    async put(request, response) {
      store.set(request.url, response.clone());
    },
  };
}

function graphqlSuccess(groups) {
  return {
    data: {
      viewer: {
        accounts: [
          {
            rumPageloadEventsAdaptiveGroups: groups,
          },
        ],
      },
    },
    errors: null,
  };
}

function mockFetch(handler) {
  const calls = [];
  async function fetchImpl(url, init) {
    calls.push({ url, init });
    return handler(url, init, calls.length);
  }
  fetchImpl.calls = calls;
  return fetchImpl;
}

function jsonFetch(payload, status = 200) {
  return mockFetch(async () => {
    return new Response(JSON.stringify(payload), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
}

async function readJson(response) {
  return {
    status: response.status,
    headers: response.headers,
    body: await response.json(),
    text: null,
  };
}

describe("parseRangeDays", () => {
  it("defaults to 30 and accepts only the allowed ranges", () => {
    assert.equal(parseRangeDays(null), 30);
    assert.equal(parseRangeDays("7"), 7);
    assert.equal(parseRangeDays("90"), 90);
    assert.equal(parseRangeDays("14"), null);
    assert.equal(parseRangeDays("30;drop"), null);
  });
});

describe("resolveDateRange", () => {
  it("clamps the start date to when analytics began", () => {
    const range = resolveDateRange(30, new Date("2026-12-29T15:00:00Z"));
    assert.equal(range.end, "2026-12-29");
    assert.equal(range.start, "2026-12-13");
  });
});

describe("aggregateDailyTotals", () => {
  it("sums hosts for this site, drops other hosts, and fills missing days with zero", () => {
    const result = aggregateDailyTotals(
      [
        {
          count: 20,
          sum: { visits: 10 },
          dimensions: { date: "2026-12-13", requestHost: "travisheppe.com" },
        },
        {
          count: 10,
          sum: { visits: 10 },
          dimensions: { date: "2026-12-13", requestHost: "www.travisheppe.com" },
        },
        {
          count: 50,
          sum: { visits: 40 },
          dimensions: { date: "2026-12-15", requestHost: "travisheppe.com" },
        },
        {
          count: 999,
          sum: { visits: 999 },
          dimensions: { date: "2026-12-14", requestHost: "example.com" },
        },
      ],
      "2026-12-13",
      "2026-12-15"
    );

    assert.deepEqual(result.series, [
      { date: "2026-12-13", visits: 20, pageViews: 30 },
      { date: "2026-12-14", visits: 0, pageViews: 0 },
      { date: "2026-12-15", visits: 40, pageViews: 50 },
    ]);
    assert.deepEqual(result.totals, { visits: 60, pageViews: 80 });
  });
});

describe("handleVisitsRequest", () => {
  const now = () => new Date("2026-12-29T12:00:00Z");

  it("returns unavailable when the token is missing and does not invent numbers", async () => {
    const fetchImpl = mockFetch(async () => {
      throw new Error("fetch should not run");
    });
    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits?days=7"),
        env: {},
      },
      { fetchImpl, cache: memoryCache(), now }
    );
    const result = await readJson(response);
    assert.equal(result.status, 503);
    assert.deepEqual(result.body, { ok: false, reason: "unavailable" });
    assert.equal(fetchImpl.calls.length, 0);
    assert.equal(JSON.stringify(result.body).includes("token"), false);
  });

  it("queries Cloudflare with a fixed site-scoped query and returns daily totals", async () => {
    const fetchImpl = jsonFetch(
      graphqlSuccess([
        {
          count: 40,
          sum: { visits: 20 },
          dimensions: { date: "2026-12-23", requestHost: "travisheppe.com" },
        },
        {
          count: 30,
          sum: { visits: 10 },
          dimensions: { date: "2026-12-25", requestHost: "www.travisheppe.com" },
        },
      ])
    );

    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits?days=7"),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl, cache: memoryCache(), now }
    );
    const result = await readJson(response);

    assert.equal(result.status, 200);
    assert.equal(result.body.ok, true);
    assert.equal(result.body.estimated, true);
    assert.equal(result.body.range.start, "2026-12-23");
    assert.equal(result.body.range.end, "2026-12-29");
    assert.equal(result.body.series.length, 7);
    assert.deepEqual(result.body.series[0], {
      date: "2026-12-23",
      visits: 20,
      pageViews: 40,
    });
    assert.deepEqual(result.body.totals, { visits: 30, pageViews: 70 });
    assert.equal(result.headers.get("Cache-Control"), "public, max-age=600");

    assert.equal(fetchImpl.calls.length, 1);
    assert.equal(fetchImpl.calls[0].url, "https://api.cloudflare.com/client/v4/graphql");
    const sent = JSON.parse(fetchImpl.calls[0].init.body);
    assert.equal(sent.query, VISITS_QUERY);
    assert.deepEqual(sent.variables, {
      accountTag: ACCOUNT_TAG,
      siteTag: SITE_TAG,
      start: "2026-12-23",
      end: "2026-12-29",
    });
    assert.equal(
      fetchImpl.calls[0].init.headers.Authorization,
      "Bearer test-token-value"
    );
    const dumped = JSON.stringify(result.body);
    assert.equal(dumped.includes("test-token-value"), false);
    assert.equal(dumped.includes("rumPageloadEventsAdaptiveGroups"), false);
  });

  it("fills a 30-day window from the analytics start date", async () => {
    const fetchImpl = jsonFetch(
      graphqlSuccess([
        {
          count: 20,
          sum: { visits: 10 },
          dimensions: { date: "2026-12-14", requestHost: "travisheppe.com" },
        },
      ])
    );
    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits?days=30"),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl, cache: memoryCache(), now }
    );
    const body = await response.json();
    assert.equal(body.range.start, "2026-12-13");
    assert.equal(body.series.length, 17);
    assert.deepEqual(body.series[0], {
      date: "2026-12-13",
      visits: 0,
      pageViews: 0,
    });
    assert.deepEqual(body.series[1], {
      date: "2026-12-14",
      visits: 10,
      pageViews: 20,
    });
  });

  it("hides upstream failures and never echoes the token or GraphQL errors", async () => {
    const fetchImpl = jsonFetch(
      {
        data: null,
        errors: [{ message: "authentication failed for token test-token-value" }],
      },
      200
    );
    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits"),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl, cache: memoryCache(), now }
    );
    const text = await response.text();
    assert.equal(response.status, 503);
    assert.equal(text.includes("test-token-value"), false);
    assert.equal(text.includes("authentication failed"), false);
    assert.deepEqual(JSON.parse(text), { ok: false, reason: "unavailable" });
  });

  it("treats a non-OK Cloudflare response as unavailable", async () => {
    const fetchImpl = jsonFetch({ error: "nope" }, 403);
    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits"),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl, cache: memoryCache(), now }
    );
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, reason: "unavailable" });
  });

  it("rejects ranges outside the allowlist and does not call Cloudflare", async () => {
    const fetchImpl = mockFetch(async () => {
      throw new Error("fetch should not run");
    });
    const response = await handleVisitsRequest(
      {
        request: new Request(
          "https://travisheppe.com/api/visits?days=365&query={viewer{accounts{id}}}"
        ),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl, cache: memoryCache(), now }
    );
    assert.equal(response.status, 400);
    assert.equal(fetchImpl.calls.length, 0);
  });

  it("rejects non-GET methods", async () => {
    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits", {
          method: "POST",
          body: JSON.stringify({ query: "{ viewer { accounts { id } } }" }),
        }),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl: jsonFetch(graphqlSuccess([])), cache: memoryCache(), now }
    );
    assert.equal(response.status, 405);
  });

  it("serves a cached response without calling Cloudflare again", async () => {
    const fetchImpl = jsonFetch(
      graphqlSuccess([
        {
          count: 10,
          sum: { visits: 10 },
          dimensions: { date: "2026-12-29", requestHost: "travisheppe.com" },
        },
      ])
    );
    const cache = memoryCache();
    const context = {
      request: new Request("https://travisheppe.com/api/visits?days=7"),
      env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
    };

    const first = await handleVisitsRequest(context, { fetchImpl, cache, now });
    const second = await handleVisitsRequest(context, { fetchImpl, cache, now });
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal(fetchImpl.calls.length, 1);
    assert.deepEqual(await first.json(), await second.json());
  });

  it("retries a failed Cloudflare request once", async () => {
    const fetchImpl = mockFetch(async (url, init, n) => {
      if (n === 1) {
        return new Response("busy", { status: 502 });
      }
      return new Response(
        JSON.stringify(
          graphqlSuccess([
            {
              count: 5,
              sum: { visits: 4 },
              dimensions: { date: "2026-12-29", requestHost: "travisheppe.com" },
            },
          ])
        ),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    const response = await handleVisitsRequest(
      {
        request: new Request("https://travisheppe.com/api/visits?days=7"),
        env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
      },
      { fetchImpl, cache: memoryCache(), now, sleep: async () => {} }
    );
    assert.equal(response.status, 200);
    assert.equal(fetchImpl.calls.length, 2);
    assert.equal((await response.json()).totals.visits, 4);
  });

  it("does not cache an unavailable response", async () => {
    let fail = true;
    const fetchImpl = mockFetch(async () => {
      if (fail) {
        return new Response("down", { status: 503 });
      }
      return new Response(JSON.stringify(graphqlSuccess([])), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    const cache = memoryCache();
    const context = {
      request: new Request("https://travisheppe.com/api/visits?days=30"),
      env: { CLOUDFLARE_API_TOKEN: "test-token-value" },
    };
    const deps = { fetchImpl, cache, now, sleep: async () => {} };
    const first = await handleVisitsRequest(context, deps);
    assert.equal(first.status, 503);
    assert.equal(first.headers.get("Cache-Control"), "no-store");
    assert.equal(cache.store.size, 0);
    fail = false;
    const second = await handleVisitsRequest(context, deps);
    assert.equal(second.status, 200);
  });
});
