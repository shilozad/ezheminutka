import Link from "next/link";
import type { Location } from "@/config/locations";
export function Contacts({ location }: { location: Location }) {
  const map =
    location.mapUrl || `https://yandex.ru/maps/?text=${encodeURIComponent(location.address)}`;
  return (
    <section className="section contacts" id="contacts">
      <div className="container split">
        <div>
          <span className="eyebrow">Контакты</span>
          <h2>Ждём вас в Петербурге</h2>
          <p className="lead">{location.address}</p>
          <Link
            className="button button-ghost"
            href={map}
            target="_blank"
            rel="noopener noreferrer"
          >
            Как добраться
          </Link>
        </div>
        <div className="contact-actions">
          {location.metro && <p>Метро: {location.metro}</p>}
          <p>Ежедневно: {location.openingHours}</p>
          <a href={`tel:${location.phone.replace(/[^+\d]/g, "")}`}>{location.phone}</a>
          <br />
          <a href={`mailto:${location.email}`}>{location.email}</a>
          {location.vkUrl && (
            <p>
              <a href={location.vkUrl} target="_blank" rel="noopener noreferrer">
                Группа ВКонтакте
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
