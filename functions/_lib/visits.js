// Daily visit totals for travisheppe.com from Cloudflare Web Analytics.
// The GraphQL query is fixed in this file. Callers cannot supply a query.

export const ACCOUNT_TAG = "3a387fb010216167750dcc08b77650b9";
export const SITE_TAG = "bfa7bad870f44c6789071cfd44dca413";
export const ALLOWED_HOSTS = ["travisheppe.com", "www.travisheppe.com"];
export const DATA_START = "2026-12-13";
export const ALLOWED_RANGES = [7, 30, 90];
export const DEFAULT_RANGE = 30;
export const MAX_DURATION_DAYS = 93;
export const NOT_OLDER_THAN_DAYS = 184;
export const CACHE_TTL_SECONDS = 600;
export const UNAVAILABLE_CACHE_TTL_SECONDS = 0;
export const UPSTREAM_ATTEMPTS = 2;
export const UPSTREAM_RETRY_DELAY_MS = 400;
export const GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const VISITS_QUERY = `
query SiteDailyVisits($accountTag: string!, $siteTag: string!, $start: Date!, $end: Date!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      rumPageloadEventsAdaptiveGroups(
        limit: 1000
        filter: { siteTag: $siteTag, date_geq: $start, date_leq: $end }
        orderBy: [date_ASC]
      ) {
        count
        sum { visits }
        dimensions { date requestHost }
      }
    }
  }
}
`.trim();

export function utcDateString(date) {
  return date.toISOString().slice(0, 10);
}

export function addUtcDays(isoDate, days) {
  const date = new Date(isoDate + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return utcDateString(date);
}

export function parseRangeDays(value) {
  if (value == null || value === "") {
    return DEFAULT_RANGE;
  }
  if (!/^\d+$/.test(String(value))) {
    return null;
  }
  const days = Number(value);
  return ALLOWED_RANGES.includes(days) ? days : null;
}

export function resolveDateRange(days, now) {
  const end = utcDateString(now);
  let start = addUtcDays(end, -(days - 1));
  const earliestByDuration = addUtcDays(end, -(MAX_DURATION_DAYS - 1));
  const earliestByRetention = addUtcDays(end, -NOT_OLDER_THAN_DAYS);

  if (start < DATA_START) {
    start = DATA_START;
  }
  if (start < earliestByDuration) {
    start = earliestByDuration;
  }
  if (start < earliestByRetention) {
    start = earliestByRetention;
  }
  if (start > end) {
    start = end;
  }

  return { start, end, days };
}

export function eachUtcDate(start, end) {
  const dates = [];
  for (let date = start; date <= end; date = addUtcDays(date, 1)) {
    dates.push(date);
  }
  return dates;
}

function asCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }
  return Math.round(number);
}

export function aggregateDailyTotals(groups, start, end) {
  const byDate = new Map();

  for (const group of groups || []) {
    const date = group && group.dimensions && group.dimensions.date;
    const host = group && group.dimensions && group.dimensions.requestHost;
    if (!DATE_RE.test(date) || date < start || date > end) {
      continue;
    }
    if (host && !ALLOWED_HOSTS.includes(host)) {
      continue;
    }

    const current = byDate.get(date) || { visits: 0, pageViews: 0 };
    current.visits += asCount(group.sum && group.sum.visits);
    current.pageViews += asCount(group.count);
    byDate.set(date, current);
  }

  const series = eachUtcDate(start, end).map(function (date) {
    const row = byDate.get(date) || { visits: 0, pageViews: 0 };
    return {
      date: date,
      visits: row.visits,
      pageViews: row.pageViews,
    };
  });

  const totals = series.reduce(
    function (sum, row) {
      sum.visits += row.visits;
      sum.pageViews += row.pageViews;
      return sum;
    },
    { visits: 0, pageViews: 0 }
  );

  return { series, totals };
}

export function jsonResponse(body, status, cacheSeconds) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control":
      cacheSeconds > 0 ? "public, max-age=" + cacheSeconds : "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  return new Response(JSON.stringify(body), { status: status, headers: headers });
}

export function unavailableResponse() {
  return jsonResponse(
    { ok: false, reason: "unavailable" },
    503,
    UNAVAILABLE_CACHE_TTL_SECONDS
  );
}

function cacheKeyFor(range, endDate) {
  return new Request(
    "https://travisheppe.com/api/visits?days=" + range.days + "&end=" + endDate,
    { method: "GET" }
  );
}

async function readCached(cache, key) {
  if (!cache || typeof cache.match !== "function") {
    return null;
  }
  try {
    const hit = await cache.match(key);
    return hit || null;
  } catch (error) {
    return null;
  }
}

async function writeCache(cache, key, response) {
  if (!cache || typeof cache.put !== "function") {
    return;
  }
  try {
    await cache.put(key, response.clone());
  } catch (error) {
    // Cache write failures should not fail the request.
  }
}

export async function fetchDailyGroups(options) {
  const fetchImpl = options.fetchImpl;
  const token = options.token;
  const start = options.start;
  const end = options.end;

  const response = await fetchImpl(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: VISITS_QUERY,
      variables: {
        accountTag: ACCOUNT_TAG,
        siteTag: SITE_TAG,
        start: start,
        end: end,
      },
    }),
  });

  if (!response.ok) {
    throw new Error("upstream");
  }

  const payload = await response.json();
  if (!payload || (Array.isArray(payload.errors) && payload.errors.length > 0)) {
    throw new Error("upstream");
  }

  const accounts =
    payload.data && payload.data.viewer && payload.data.viewer.accounts;
  if (!Array.isArray(accounts) || accounts.length === 0) {
    throw new Error("upstream");
  }

  const groups = accounts[0].rumPageloadEventsAdaptiveGroups;
  if (!Array.isArray(groups)) {
    throw new Error("upstream");
  }

  return groups;
}

function defaultSleep(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

export async function fetchDailyGroupsWithRetry(options, sleep) {
  const wait = sleep || defaultSleep;
  let lastError;
  for (let attempt = 1; attempt <= UPSTREAM_ATTEMPTS; attempt++) {
    try {
      return await fetchDailyGroups(options);
    } catch (error) {
      lastError = error;
      if (attempt < UPSTREAM_ATTEMPTS) {
        await wait(UPSTREAM_RETRY_DELAY_MS);
      }
    }
  }
  throw lastError;
}

export async function handleVisitsRequest(context, deps) {
  const request = context.request;
  const method = request.method.toUpperCase();

  if (method !== "GET" && method !== "HEAD") {
    return jsonResponse({ ok: false, reason: "method_not_allowed" }, 405, 0);
  }

  const url = new URL(request.url);
  const days = parseRangeDays(url.searchParams.get("days"));
  if (days == null) {
    return jsonResponse({ ok: false, reason: "bad_request" }, 400, 0);
  }

  const now = deps.now ? deps.now() : new Date();
  const range = resolveDateRange(days, now);
  const cache = deps.cache;
  const key = cacheKeyFor(range, range.end);
  const cached = await readCached(cache, key);
  if (cached) {
    if (method === "HEAD") {
      return new Response(null, { status: cached.status, headers: cached.headers });
    }
    return cached;
  }

  const token =
    context.env && typeof context.env.CLOUDFLARE_API_TOKEN === "string"
      ? context.env.CLOUDFLARE_API_TOKEN.trim()
      : "";

  let response;
  if (!token) {
    response = unavailableResponse();
  } else {
    try {
      const groups = await fetchDailyGroupsWithRetry(
        {
          fetchImpl: deps.fetchImpl || fetch,
          token: token,
          start: range.start,
          end: range.end,
        },
        deps.sleep
      );
      const aggregated = aggregateDailyTotals(groups, range.start, range.end);
      response = jsonResponse(
        {
          ok: true,
          estimated: true,
          range: {
            days: range.days,
            start: range.start,
            end: range.end,
          },
          totals: aggregated.totals,
          series: aggregated.series,
        },
        200,
        CACHE_TTL_SECONDS
      );
    } catch (error) {
      response = unavailableResponse();
    }
  }

  // Only successful responses are cached, so a brief Cloudflare failure
  // doesn't stick for later visitors.
  if (response.status === 200) {
    await writeCache(cache, key, response);
  }

  if (method === "HEAD") {
    return new Response(null, { status: response.status, headers: response.headers });
  }
  return response;
}
