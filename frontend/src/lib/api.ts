const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export type Item = {
  id: string | number;
  name: string;
  category?: string;
  price?: number;
  createdAt?: string;
};

export const api = {
  async listItems(): Promise<Item[]> {
    // Adjust to match your API resource path:
    const res = await fetch(`${BASE}/items`);
    return json<Item[]>(res);
  },
};