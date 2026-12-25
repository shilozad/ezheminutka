import Link from "next/link";
import { Media } from "./Media";
import { TariffCard } from "./TariffCard";
import type { Location } from "@/config/locations";
import type { LocationMedia } from "@/config/media";
import type { LocationTariffs } from "@/content/tariffs";
import type { Service } from "@/content/services";
import type { LocationPresentation } from "@/lib/public-content";
import type { PublicGalleryItem } from "@/lib/public-gallery";
import type { NewsItem } from "@/content/cafe-settings";
import { NewsList } from "./CityNews";
import { Contacts } from "./Contacts";
import { AmenityIcon } from "./AmenityIcon";
const rules = [
  "Слушать администратора",
  "Бережно обращаться с животными",
  "Детям общаться с ёжиками под присмотром взрослых",
  "Мыть или обрабатывать руки",
  "Не кормить ёжиков своей едой",
];
export function CityLanding({
  location,
  tariffs,
  media,
  services,
  presentation,
  gallery,
  news,
}: {
  location: Location;
  tariffs: LocationTariffs;
  media: LocationMedia;
  services: Service[];
  presentation: LocationPresentation;
  gallery: PublicGalleryItem[];
  news: NewsItem[];
}) {
  const base = "";
  const preview = gallery
    .filter((item) => item.imageUrl)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 3);
  const enabled = services.filter((x) => x.enabled);
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{presentation.heroEyebrow}</span>
            <h1>{presentation.heroTitle}</h1>
            <p className="lead">{presentation.heroDescription}</p>
            <div className="actions">
              <Link className="button" href={`${base}/booking`}>
                Забронировать посещение
              </Link>
              <Link className="button button-ghost" href="#tariffs">
                Узнать стоимость
              </Link>
            </div>
            <p className="location">
              <strong>{location.city}</strong>
              <span>{location.addressShort}</span>
            </p>
          </div>
          <Media
            src={presentation.heroImage}
            alt={`Интерьер Ежеминутки в ${location.cityPrepositional}`}
            className="hero-media"
            label={`Фотография кафе — ${location.name}`}
            priority
          />
        </div>
      </section>
      <section className="section" id="about">
        <div className="container split">
          <div>
            <span className="eyebrow">О кафе</span>
            <h2>Время здесь считают, а впечатления — нет</h2>
          </div>
          <div className="story">
            <p>
              «Ежеминутка» — тайм-кафе, где живут ёжики. Гости приходят провести с ними время и
              отдохнуть от городского ритма.
            </p>
            <p>Уют, игры и спокойная зона отдыха подходят взрослым и детям.</p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container hedgehogs">
          <div>
            <span className="eyebrow">Знакомство поближе</span>
            <h2>Главные хозяева кафе</h2>
            <p className="lead">
              Администратор подскажет, как общаться с ёжиками спокойно и бережно.
            </p>
          </div>
          <div className="hedgehog-media">
            <Media
              src={
                gallery.find((x) => x.imageUrl && /ёж|еж/i.test(x.title))?.imageUrl ??
                media.hedgehog1
              }
              alt="Ёжик в Ежеминутке"
              label="Фотография ёжика"
            />
            <Media
              src={
                gallery.filter((x) => x.imageUrl && /ёж|еж/i.test(x.title))[1]?.imageUrl ??
                media.hedgehog2
              }
              alt="Знакомство с ёжиком"
              label="Знакомство с ёжиком"
            />
          </div>
        </div>
      </section>
      <section className="section rules">
        <div className="container split">
          <div>
            <span className="eyebrow">Забота прежде всего</span>
            <h2>Несложные правила общения</h2>
          </div>
          <ol>
            {rules.map((rule, index) => (
              <li key={rule}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {rule}
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section mint">
        <div className="container">
          <span className="eyebrow">{presentation.amenitiesEyebrow}</span>
          <h2>{presentation.amenitiesTitle}</h2>
          <div className="amenities">
            {presentation.amenities.map((amenity) => (
              <article
                className={`amenity ${amenity.backgroundUrl ? "amenity-photo" : ""}`}
                key={amenity.id}
                style={
                  amenity.backgroundUrl
                    ? {
                        backgroundImage: `linear-gradient(rgba(20,30,26,.55),rgba(20,30,26,.7)),url("${amenity.backgroundUrl}")`,
                      }
                    : undefined
                }
              >
                <AmenityIcon icon={amenity.iconKey} />
                <h3>{amenity.title}</h3>
                <p>{amenity.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section" id="tariffs">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Тарифы</span>
              <h2>Стоимость посещения</h2>
            </div>
            <p>Выберите подходящий формат отдыха.</p>
          </div>
          <div className="tariff-grid">
            {tariffs.cards.map((t) => (
              <TariffCard tariff={t} bookingHref={`${base}/booking`} key={t.id} />
            ))}
          </div>
          <div className="tariff-conditions">
            {tariffs.conditions.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="section dark" id="occasions">
        <div className="container">
          <span className="eyebrow">Доступные возможности</span>
          <h2>Поводы встретиться</h2>
          <div className="occasion-grid">
            {enabled.map((item) => (
              <article className="occasion" key={item.id}>
                <h3>{item.title}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section" id="gallery">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Атмосфера</span>
              <h2>Галерея</h2>
            </div>
            <Link className="text-link" href={`${base}/gallery`}>
              Смотреть всё →
            </Link>
          </div>
          <div className="gallery-preview">
            {preview.length ? (
              preview.map((item) => (
                <Media key={item.id} src={item.imageUrl} alt={item.altText} label={item.title} />
              ))
            ) : (
              <p>Фотографии нашего кафе скоро появятся.</p>
            )}
          </div>
        </div>
      </section>
      <section className="section mint">
        <div className="container">
          <div className="section-heading">
            <h2>Новости кафе</h2>
            <Link className="text-link" href="/news">
              Все новости →
            </Link>
          </div>
          <NewsList items={news.slice(0, 3)} />
        </div>
      </section>
      <section className="section">
        <div className="container cta">
          <div>
            <span className="eyebrow">Пора знакомиться</span>
            <h2>Хотите познакомиться с ёжиками?</h2>
            <p>Выберите удобный формат и оставьте заявку без предоплаты.</p>
          </div>
          <Link className="button button-light" href={`${base}/booking`}>
            Забронировать посещение
          </Link>
        </div>
      </section>
      <Contacts location={location} />
      <section className="section" id="faq">
        <div className="container narrow">
          <h2>Частые вопросы</h2>
          <details>
            <summary>Нужно ли оплачивать бронь заранее?</summary>
            <p>Нет. Оставьте заявку, администратор свяжется с вами для подтверждения.</p>
          </details>
          <details>
            <summary>Можно ли прийти с ребёнком?</summary>
            <p>
              Да, дети могут посетить кафе в сопровождении взрослых. Правила общения с животными
              объяснит администратор.
            </p>
          </details>
          <details>
            <summary>Можно ли провести день рождения?</summary>
            <p>
              Выберите формат праздника при бронировании, чтобы обсудить детали с администратором.
            </p>
          </details>
        </div>
      </section>
    </>
  );
}
