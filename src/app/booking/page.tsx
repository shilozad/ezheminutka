import { connection } from "next/server";
import { BookingForm } from "@/components/BookingForm";
import { PageIntro } from "@/components/PageIntro";
import { CAFE_ID } from "@/config/locations";
import { getCafeSettings } from "@/lib/cafe-settings";
import { servicesByLocation } from "@/content/services";
export default async function Page() {
  await connection();
  const { location } = await getCafeSettings();
  const enabled = process.env.BOOKING_ENABLED === "true" && Boolean(process.env.DATABASE_URL);
  return (
    <>
      <PageIntro eyebrow="Ваш визит" title="Забронировать посещение">
        Оставьте заявку без предоплаты, и администратор свяжется с вами.
      </PageIntro>
      <section className="section compact">
        <div className="container booking-layout">
          <BookingForm
            location={location}
            services={servicesByLocation[CAFE_ID]}
            enabled={enabled}
          />
          <aside className="booking-note">
            <span className="eyebrow">Важно</span>
            <h2>{enabled ? "Подтверждение заявки" : "Онлайн-бронирование скоро будет доступно"}</h2>
            <p>
              {enabled
                ? "Бронирование подтвердит администратор после связи с вами. "
                : "Пока запишитесь по телефону: "}
              <a href={`tel:${location.phone.replace(/[^+\d]/g, "")}`}>{location.phone}</a>.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
