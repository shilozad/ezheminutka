export type LocationSlug = "spb";

export type Location = {
  slug: LocationSlug;
  name: string;
  city: string;
  cityPrepositional: string;
  heroTitle: string;
  description: string;
  address: string;
  addressShort: string;
  floor: number | null;
  metro: string | null;
  phone: string;
  email: string;
  openingHours: string;
  vkUrl: string | null;
  mapUrl: string | null;
};

export const locations: Record<LocationSlug, Location> = {
  spb: {
    slug: "spb",
    name: "Санкт-Петербург",
    city: "Санкт-Петербург",
    cityPrepositional: "Санкт-Петербурге",
    heroTitle: "Тайм-кафе с ёжиками в Санкт-Петербурге",
    description: "Живые ёжики, уют, игры и необычный отдых в Санкт-Петербурге.",
    address: "Санкт-Петербург, Владимирский проспект, 1/47",
    addressShort: "Владимирский проспект, 1/47",
    floor: null,
    metro: "Маяковская, Площадь Восстания",
    phone: "+7 (952) 204-71-41",
    email: "spb@ejeminutka.ru",
    openingHours: "10:00–22:00",
    vkUrl: null,
    mapUrl: null,
  },
};

export function isLocationSlug(value: string): value is LocationSlug {
  return Object.hasOwn(locations, value);
}
export function getLocation(slug: LocationSlug): Location {
  return locations[slug];
}
export function getAllLocations(): Location[] {
  return Object.values(locations);
}
export const CAFE_ID: LocationSlug = "spb";
export const cafe = locations[CAFE_ID];
