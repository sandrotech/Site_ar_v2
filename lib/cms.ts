export async function cmsFetch(pathOrUrl: string, init: RequestInit = {}) {
  const base = process.env.NEXT_PUBLIC_CMS_BASE_URL;
  const token = process.env.ENCARTES_API_TOKEN;
  if (!base) throw new Error("CMS base URL não configurada");
  if (!token) throw new Error("Token do CMS ausente");
  const url =
    /^https?:\/\//.test(pathOrUrl)
      ? pathOrUrl
      : new URL(pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`, base).toString();
  const headers: HeadersInit = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    ...(init.headers || {}),
  };
  const res = await fetch(url, { ...init, headers, cache: "no-store" });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Falha ao consultar CMS (${res.status}): ${text || "erro desconhecido"}`);
  }
  return res.json();
}

export function cmsAssetUrl(relativePath?: string | null) {
  if (!relativePath) return null;
  if (/^https?:\/\//.test(relativePath)) return relativePath;
  const base = process.env.NEXT_PUBLIC_CMS_BASE_URL;
  if (!base) return null;
  return new URL(relativePath.startsWith("/") ? relativePath : `/${relativePath}`, base).toString();
}
