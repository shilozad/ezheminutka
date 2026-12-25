import { PageIntro } from "./PageIntro";
import type { Location } from "@/config/locations";
import type { NewsItem } from "@/content/cafe-settings";
export function NewsList({ items }: { items: NewsItem[] }) {
  if (!items.length) return <p>Здесь будут анонсы и события кафе.</p>;
  return (
    <div className="news-grid">
      {items.map((item) => (
        <article className="news-card" key={item.id}>
          <time dateTime={item.date}>
            {new Date(item.date + "T12:00:00Z").toLocaleDateString("ru-RU", {
              timeZone: "Europe/Moscow",
            })}
          </time>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          {item.url && (
            <a className="text-link" href={item.url} target="_blank" rel="noopener noreferrer">
              Подробнее →
            </a>
          )}
        </article>
      ))}
    </div>
  );
}
export function CityNews({ location, items }: { location: Location; items: NewsItem[] }) {
  return (
    <>
      <PageIntro eyebrow="Жизнь кафе" title="Новости Ежеминутки">
        Анонсы, события и истории из нашего кафе.
      </PageIntro>
      <section className="section compact">
        <div className="container">
          <NewsList items={items} />
          {location.vkUrl && (
            <p>
              <a
                className="button button-ghost"
                href={location.vkUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Наше сообщество ВКонтакте
              </a>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
