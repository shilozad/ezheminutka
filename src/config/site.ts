export const siteConfig = {
  name: "Ежеминутка",
  description: "Тайм-кафе с ёжиками в Санкт-Петербурге",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || null,
} as const;
