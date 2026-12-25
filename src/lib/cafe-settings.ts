import "server-only";
import { cache } from "react";
import {
  defaultCafeSettings,
  validateCafeSettings,
  type CafeSettings,
  type NewsItem,
} from "@/content/cafe-settings";
import { getPool } from "@/lib/db";

export const getCafeSettings = cache(async (): Promise<CafeSettings> => {
  if (!process.env.DATABASE_URL) return defaultCafeSettings;
  try {
    const result = await getPool().query("SELECT settings FROM cafe_settings WHERE id=1");
    return result.rows[0] ? validateCafeSettings(result.rows[0].settings) : defaultCafeSettings;
  } catch (error) {
    console.error("Cafe settings fallback:", error);
    return defaultCafeSettings;
  }
});

type VkPost = { id?: number; owner_id?: number; date?: number; text?: string };
async function vkNews(): Promise<NewsItem[]> {
  const group = process.env.VK_GROUP_ID,
    token = process.env.VK_ACCESS_TOKEN;
  if (!group || !/^\d+$/.test(group) || !token) return [];
  try {
    const body = new URLSearchParams({
      owner_id: "-" + group,
      count: "12",
      filter: "owner",
      access_token: token,
      v: "5.199",
    });
    const res = await fetch("https://api.vk.com/method/wall.get", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(3500),
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { response?: { items?: VkPost[] } };
    return (data.response?.items ?? []).flatMap((p) => {
      if (
        !Number.isSafeInteger(p.id) ||
        p.owner_id !== -Number(group) ||
        !Number.isFinite(p.date) ||
        typeof p.text !== "string" ||
        !p.text.trim()
      )
        return [];
      const date = new Date(p.date! * 1000);
      if (Number.isNaN(date.getTime())) return [];
      const text = p.text.trim();
      return [
        {
          id: `vk-${p.id}`,
          title: text.split("\n")[0].slice(0, 100),
          text: text.slice(0, 600),
          date: date.toISOString().slice(0, 10),
          url: `https://vk.com/wall${p.owner_id}_${p.id}`,
        },
      ];
    });
  } catch {
    return [];
  }
}
export async function getCafeNews(settings: CafeSettings): Promise<NewsItem[]> {
  const vk = await vkNews();
  return [...settings.news, ...vk].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60);
}
