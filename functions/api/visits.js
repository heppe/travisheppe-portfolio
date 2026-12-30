import { handleVisitsRequest } from "../_lib/visits.js";

export async function onRequest(context) {
  const cache =
    typeof caches !== "undefined" && caches.default ? caches.default : null;

  return handleVisitsRequest(context, {
    cache: cache,
    fetchImpl: fetch,
    now: function () {
      return new Date();
    },
  });
}
