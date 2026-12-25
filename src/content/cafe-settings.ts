import { cafe, type Location } from "@/config/locations";
import { tariffsByLocation, type LocationTariffs } from "@/content/tariffs";

export type NewsItem = {
  id: string;
  title: string;
  text: string;
  date: string;
  url: string | null;
};
export type CafeSettings = { location: Location; tariffs: LocationTariffs; news: NewsItem[] };
export const defaultCafeSettings: CafeSettings = {
  location: cafe,
  tariffs: tariffsByLocation.spb,
  news: [],
};

const str = (value: unknown, max: number, required = false): string => {
  if (typeof value !== "string" || value.trim().length > max || (required && !value.trim()))
    throw new Error("Проверьте заполнение и длину полей.");
  return value.trim();
};
const nullable = (value: unknown, max: number) =>
  value === null || value === "" || value === undefined ? null : str(value, max);
function httpsUrl(value: unknown) {
  const text = nullable(value, 500);
  if (!text) return null;
  const url = new URL(text);
  if (url.protocol !== "https:" || url.username || url.password)
    throw new Error("Ссылка должна начинаться с https://.");
  return url.href;
}
function strings(value: unknown, max: number, count: number): string[] {
  if (!Array.isArray(value) || value.length > count) throw new Error("Слишком много элементов.");
  return value.map((v) => str(v, max)).filter(Boolean);
}
function obj(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Проверьте данные.");
  return value as Record<string, unknown>;
}
function unique<T extends { id: string }>(items: T[]) {
  if (new Set(items.map((x) => x.id)).size !== items.length)
    throw new Error("Повторяющиеся элементы.");
  return items;
}
export function validateCafeSettings(value: unknown): CafeSettings {
  const data = obj(value),
    l = obj(data.location),
    t = obj(data.tariffs);
  const phone = str(l.phone, 40, true),
    email = str(l.email, 160, true);
  if (
    !/^\+?[\d\s()-]{10,40}$/.test(phone) ||
    phone.replace(/\D/g, "").length < 10 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
    throw new Error("Проверьте телефон и электронную почту.");
  const vkUrl = httpsUrl(l.vkUrl);
  if (vkUrl && !["vk.com", "www.vk.com", "vk.ru", "www.vk.ru"].includes(new URL(vkUrl).hostname))
    throw new Error("Укажите ссылку на сообщество ВКонтакте.");
  if (!Array.isArray(t.cards) || t.cards.length < 1 || t.cards.length > 12)
    throw new Error("Должно быть от 1 до 12 тарифов.");
  if (!Array.isArray(data.news) || data.news.length > 50) throw new Error("Не более 50 новостей.");
  return {
    location: {
      ...cafe,
      address: str(l.address, 200, true),
      addressShort: str(l.addressShort, 120, true),
      metro: nullable(l.metro, 150),
      phone,
      email,
      openingHours: str(l.openingHours, 100, true),
      vkUrl,
      mapUrl: httpsUrl(l.mapUrl),
    },
    tariffs: {
      cards: unique(
        t.cards.map((raw) => {
          const c = obj(raw);
          if (!(
            c.price === null ||
            (typeof c.price === "number" &&
              Number.isFinite(c.price) &&
              c.price >= 0 &&
              c.price <= 1000000)
          ))
            throw new Error("Укажите корректную стоимость.");
          return {
            id: str(c.id, 80, true),
            title: str(c.title, 100, true),
            price: c.price as number | null,
            priceSuffix: nullable(c.priceSuffix, 40) ?? undefined,
            description: str(c.description, 250, true),
            features: strings(c.features ?? [], 180, 10),
            note: nullable(c.note, 150) ?? undefined,
            accent: c.accent === true,
          };
        }),
      ),
      conditions: strings(t.conditions, 180, 15),
    },
    news: unique(
      data.news.map((raw) => {
        const n = obj(raw),
          date = str(n.date, 10, true);
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          Number.isNaN(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date
        )
          throw new Error("Укажите корректную дату новости.");
        return {
          id: str(n.id, 80, true),
          title: str(n.title, 140, true),
          text: str(n.text, 3000, true),
          date,
          url: httpsUrl(n.url),
        };
      }),
    ),
  };
}
