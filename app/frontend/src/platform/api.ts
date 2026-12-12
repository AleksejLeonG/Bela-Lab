export interface Revision {
  expected_id: string | null;
  expected_revision: number;
}
export async function request<T>(
  path: string,
  payload: object | undefined,
  revision: Revision,
  language: string,
  onConflict: () => Promise<void>,
  fallback: string,
): Promise<T> {
  const headers: Record<string, string> = { "Accept-Language": language };
  const options: RequestInit = { headers };
  if (payload !== undefined) {
    headers["Content-Type"] = "application/json";
    options.method = "POST";
    options.body = JSON.stringify({ ...revision, ...payload });
  }
  const response = await fetch(path, options);
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 409) await onConflict();
    throw new Error(result.error || fallback);
  }
  return result;
}
