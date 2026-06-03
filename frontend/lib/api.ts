const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";
const API_KEY = process.env.NEXT_PUBLIC_API_SECRET_KEY ?? "";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${msg}`);
  }
  return res.json() as Promise<T>;
}

export const getHoldings = () => apiFetch<unknown[]>("/holdings");
export const addHolding = (body: unknown) =>
  apiFetch<unknown>("/holdings", { method: "POST", body: JSON.stringify(body) });
export const deleteHolding = (id: number) =>
  apiFetch<void>(`/holdings/${id}`, { method: "DELETE" });

export const getPrice = (ticker: string) => apiFetch<unknown>(`/prices/${ticker}`);
export const getPriceHistory = (ticker: string, period: string) =>
  apiFetch<{ date: string; close: number }[]>(`/prices/${ticker}/history?period=${period}`);

export const getSummary = () => apiFetch<any>("/portfolio/summary");

export const searchEquity = (q: string) =>
  apiFetch<unknown[]>(`/search/equity?q=${encodeURIComponent(q)}`);
export const searchCrypto = (q: string) =>
  apiFetch<unknown[]>(`/search/crypto?q=${encodeURIComponent(q)}`);
