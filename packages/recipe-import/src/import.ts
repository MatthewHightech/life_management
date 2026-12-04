import { parseRecipeHtml } from "./parse";
import type { ImportedRecipeDraft } from "./types";
import { RecipeImportError } from "./types";
import { assertSafeRecipeUrl } from "./url";

const FETCH_TIMEOUT_MS = 12_000;
const MAX_HTML_BYTES = 2_000_000;
const ARCHIVE_FALLBACK_STATUSES = new Set([403, 429, 503]);

const PAGE_HEADERS = {
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
} as const;

type HtmlFetchResult =
  | { ok: true; html: string }
  | { ok: false; status: number; blocked: boolean };

async function readHtmlBody(response: Response): Promise<string> {
  const contentLength = response.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_HTML_BYTES) {
    throw new RecipeImportError("That page is too large to import.");
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > MAX_HTML_BYTES) {
    throw new RecipeImportError("That page is too large to import.");
  }

  return new TextDecoder("utf-8").decode(buffer);
}

function assertHtmlContentType(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
    throw new RecipeImportError("That URL did not return an HTML page.");
  }
}

async function fetchHtmlPage(url: string, signal: AbortSignal): Promise<HtmlFetchResult> {
  const response = await fetch(url, {
    redirect: "follow",
    signal,
    headers: PAGE_HEADERS,
  });

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      blocked: ARCHIVE_FALLBACK_STATUSES.has(response.status),
    };
  }

  assertHtmlContentType(response);
  return { ok: true, html: await readHtmlBody(response) };
}

type WaybackAvailability = {
  archived_snapshots?: {
    closest?: {
      available?: boolean;
      status?: string;
      url?: string;
    };
  };
};

async function resolveWaybackSnapshotUrl(originalUrl: string, signal: AbortSignal): Promise<string | null> {
  const availabilityUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(originalUrl)}`;
  const response = await fetch(availabilityUrl, {
    redirect: "follow",
    signal,
    headers: {
      Accept: "application/json",
      "User-Agent": PAGE_HEADERS["User-Agent"],
    },
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as WaybackAvailability;
  const closest = payload.archived_snapshots?.closest;
  if (!closest?.available || !closest.url || closest.status !== "200") {
    return null;
  }

  return closest.url.replace(/^http:\/\//i, "https://");
}

async function fetchRecipeHtml(url: string, signal: AbortSignal): Promise<string> {
  const primary = await fetchHtmlPage(url, signal);
  if (primary.ok) {
    return primary.html;
  }

  if (!primary.blocked) {
    throw new RecipeImportError(`Could not fetch that page (${primary.status}).`);
  }

  const snapshotUrl = await resolveWaybackSnapshotUrl(url, signal);
  if (!snapshotUrl) {
    throw new RecipeImportError(
      `Could not fetch that page (${primary.status}). The site is blocking automated imports.`,
    );
  }

  const archived = await fetchHtmlPage(snapshotUrl, signal);
  if (!archived.ok) {
    throw new RecipeImportError(
      `Could not fetch that page (${primary.status}). The site is blocking automated imports.`,
    );
  }

  return archived.html;
}

/** Fetch a recipe page and extract a Schema.org Recipe draft. */
export async function importRecipeFromUrl(rawUrl: string): Promise<ImportedRecipeDraft> {
  const url = assertSafeRecipeUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const html = await fetchRecipeHtml(url.toString(), controller.signal);
    return parseRecipeHtml(html, url.toString());
  } catch (error) {
    if (error instanceof RecipeImportError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new RecipeImportError("Timed out fetching that recipe page.");
    }
    throw new RecipeImportError("Could not fetch or parse that recipe page.");
  } finally {
    clearTimeout(timer);
  }
}
