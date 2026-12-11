export class RequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function apiRequest<T>(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch("/api/v1" + path, {
    method,
    signal,
    credentials: "same-origin",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const envelope = await response.json().catch(() => null);
    const fields = envelope?.error?.fields as
      { field: string; message: string }[] | undefined;
    throw new RequestError(
      response.status,
      fields?.map((i) => i.field + " — " + i.message).join(". ") ||
        envelope?.error?.message ||
        "Unable to reach the account service.",
    );
  }
  return response.status === 204 ? undefined : (await response.json()).data;
}
