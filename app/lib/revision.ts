export type StoredRevision = {
  revision: string;
  source: string;
  updatedAt: string;
};

const STORAGE_KEY = "writing:revision";

export async function requestRevision(text: string) {
  const response = await fetch("/api/revise", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  const payload = (await response.json()) as
    | { revision: string }
    | { error: string };

  if (!response.ok || !("revision" in payload)) {
    throw new Error(
      "error" in payload ? payload.error : "Unable to revise the current draft.",
    );
  }

  return payload.revision;
}

export function saveStoredRevision(revision: string, source: string) {
  if (typeof window === "undefined") {
    return;
  }

  const payload: StoredRevision = {
    revision,
    source,
    updatedAt: new Date().toISOString(),
  };

  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function loadStoredRevision() {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StoredRevision;
  } catch {
    return null;
  }
}

export function clearStoredRevision() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(STORAGE_KEY);
}
