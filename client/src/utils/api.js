/**
 * POST a JSON body to the API and return the parsed JSON response.
 *
 * Errors are turned into messages a user can act on:
 *   - network failure (server not running, wrong VITE_API_URL, CORS) ->
 *     "Could not reach the API at ..." instead of the browser's bare "Failed to fetch";
 *   - a non-JSON reply (e.g. an HTML proxy error page) -> a message with the status;
 *   - a JSON error reply -> the server's `message`, or `fallbackMessage`.
 *
 * `fetchImpl` is injectable so this can be unit-tested without a browser.
 */
export async function postJson(baseUrl, path, body, fallbackMessage, fetchImpl = globalThis.fetch) {
  let response;
  try {
    response = await fetchImpl(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(`Could not reach the API at ${baseUrl}. Is the server running (npm run dev)?`);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`The API returned an unexpected response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error((data && data.message) || fallbackMessage);
  }
  return data;
}
