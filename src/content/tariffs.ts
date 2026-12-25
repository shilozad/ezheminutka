import type { LocationSlug } from "@/config/locations";
export type Tariff = {
  id: string;
  title: string;
  price: number | null;
  priceSuffix?: string;
  description: string;
  features?: string[];
  note?: string;
  accent?: boolean;
};
export type LocationTariffs = { cards: Tariff[]; conditions: string[] };
export const tariffsByLocation: Record<LocationSlug, LocationTariffs> = {
  spb: {
    cards: [
      {
        id: "minute-visit",
        title: "Поминутная оплата",
        price: 15,
        priceSuffix: "₽ / минута",
        description: "Оплата времени в кафе.",
        features: ["Входной билет / ежиная карта — 400 ₽"],
      },
      {
        id: "hedgehog-feeding",
        title: "Кормление ежа",
        price: 500,
        priceSuffix: "₽",
        description: "Дополнительная опция к посещению.",
        note: "Опционально",
      },
      {
        id: "inclusive-format",
        title: "Всё включено",
        price: 1800,
        priceSuffix: "₽",
        description: "Комплексный тариф на одного гостя.",
        features: [
          "Входной билет",
          "Безлимитное время",
          "Кормление ёжиков",
          "Лотерея",
          "Скидка 15% на сувениры",
        ],
        accent: true,
      },
    ],
    conditions: [
      "Дети до 3 лет — бесплатно",
      "Ежиная карта приобретается с 14 лет; до 14 лет — в сопровождении родителей",
      "Абонемент на месяц — 10 000 ₽",
    ],
  },
};
