import { getAuthorizationHeader } from "./auth";

const LEGACY_BACKEND_BASE = import.meta.env.VITE_BACK_END_URL ?? "";

function buildHeaders(extra?: HeadersInit): HeadersInit {
  const auth = getAuthorizationHeader();
  if (!auth) return extra ?? {};
  return {
    ...(extra ?? {}),
    Authorization: auth,
  };
}

export function getLegacyBackendBase() {
  if (!LEGACY_BACKEND_BASE) {
    throw new Error("VITE_BACK_END_URL is not configured.");
  }
  return LEGACY_BACKEND_BASE;
}

async function parseResponseBody<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
}

export async function legacyGet<T>(path: string): Promise<T> {
  const base = getLegacyBackendBase();
  const response = await fetch(`${base}${path}`, {
    method: "GET",
    headers: buildHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return parseResponseBody<T>(response);
}

export async function legacyPost<T>(path: string, body: unknown): Promise<T> {
  const base = getLegacyBackendBase();
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: buildHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return parseResponseBody<T>(response);
}
