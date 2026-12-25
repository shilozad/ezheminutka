import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/"))
      return next(pathToFileURL(resolve("src", specifier.slice(2) + ".ts")).href, context);
    if (
      specifier.startsWith(".") &&
      context.parentURL?.endsWith(".ts") &&
      existsSync(new URL(specifier + ".ts", context.parentURL))
    )
      return next(new URL(specifier + ".ts", context.parentURL).href, context);
    return next(specifier, context);
  },
});
const { validateBooking } = await import("../src/lib/booking-validation.ts");
const { defaultCafeSettings, validateCafeSettings } =
  await import("../src/content/cafe-settings.ts");
const { isLocationSlug, getAllLocations } = await import("../src/config/locations.ts");
test("only Petersburg is an active location", () => {
  assert.deepEqual(
    getAllLocations().map((x) => x.slug),
    ["spb"],
  );
  assert.equal(isLocationSlug("moscow"), false);
  assert.equal(isLocationSlug("kazan"), false);
});
test("new booking defaults to Petersburg and denies old cities", () => {
  const body = {
    fullName: "Test Guest",
    phone: "+79990000001",
    visitDate: "2099-01-01",
    visitTime: "12:00",
    guestCount: 2,
    visitType: "regularVisit",
    consent: true,
  };
  assert.equal(validateBooking(body).value.locationId, "spb");
  for (const locationId of ["moscow", "kazan", null, "unknown"])
    assert.equal(validateBooking({ ...body, locationId }).ok, false);
  assert.equal(validateBooking({ ...body, consent: false }).ok, false);
});
test("settings round trip and validation", () => {
  const original = structuredClone(defaultCafeSettings);
  assert.equal(validateCafeSettings(original).tariffs.cards[0].price, 15);
  assert.throws(() =>
    validateCafeSettings({
      ...original,
      location: { ...original.location, vkUrl: "javascript:alert(1)" },
    }),
  );
  assert.throws(() =>
    validateCafeSettings({
      ...original,
      tariffs: { ...original.tariffs, cards: [{ ...original.tariffs.cards[0], price: -1 }] },
    }),
  );
  assert.equal(
    validateCafeSettings({ ...original, location: { ...original.location, slug: "moscow" } })
      .location.slug,
    "spb",
  );
});
