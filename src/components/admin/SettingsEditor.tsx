"use client";
import { useState } from "react";
import { validateCafeSettings, type CafeSettings } from "@/content/cafe-settings";
import type { Location } from "@/config/locations";
import type { Tariff } from "@/content/tariffs";
import type { NewsItem } from "@/content/cafe-settings";

export function SettingsEditor({
  initial,
  demo = false,
}: {
  initial: CafeSettings;
  demo?: boolean;
}) {
  const [data, setData] = useState(initial),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const contact = (key: keyof Location, value: string) =>
    setData((d) => ({ ...d, location: { ...d.location, [key]: value } }));
  const cards = (value: Tariff[]) =>
    setData((d) => ({ ...d, tariffs: { ...d.tariffs, cards: value } }));
  const patchCard = (id: string, value: Partial<Tariff>) =>
    cards(data.tariffs.cards.map((c) => (c.id === id ? { ...c, ...value } : c)));
  const news = (value: NewsItem[]) => setData((d) => ({ ...d, news: value }));
  const patchNews = (id: string, value: Partial<NewsItem>) =>
    news(data.news.map((n) => (n.id === id ? { ...n, ...value } : n)));
  async function save() {
    setMessage("");
    setBusy(true);
    try {
      const valid = validateCafeSettings(data);
      if (demo) {
        setData(valid);
        setMessage("Сохранено в демо до обновления страницы.");
        return;
      }
      const r = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valid),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error?.message || "Ошибка сохранения.");
      setData(j.settings);
      setMessage("Изменения сохранены.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Не удалось сохранить.");
    } finally {
      setBusy(false);
    }
  }
  const fields = [
    ["address", "Адрес"],
    ["addressShort", "Краткий адрес"],
    ["metro", "Метро"],
    ["openingHours", "Часы работы"],
    ["phone", "Телефон"],
    ["email", "Электронная почта"],
    ["mapUrl", "Ссылка на карту (HTTPS)"],
    ["vkUrl", "Группа ВКонтакте (HTTPS)"],
  ] as const;
  return (
    <>
      <div className="admin-title">
        <h1>Тарифы, контакты и новости</h1>
        <a href="/" target="_blank" rel="noopener noreferrer">
          Открыть сайт ↗
        </a>
      </div>
      <fieldset disabled={busy} className="settings-fieldset">
        <section className="appearance-section">
          <h2>Контакты</h2>
          {fields.map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                value={String(data.location[key] ?? "")}
                onChange={(e) => contact(key, e.target.value)}
              />
            </label>
          ))}
        </section>
        <section className="appearance-section">
          <div className="admin-title">
            <h2>Тарифы</h2>
            <button
              type="button"
              disabled={data.tariffs.cards.length >= 12}
              onClick={() =>
                cards([
                  ...data.tariffs.cards,
                  {
                    id: crypto.randomUUID(),
                    title: "Новый тариф",
                    price: null,
                    description: "Уточните условия посещения",
                  },
                ])
              }
            >
              Добавить тариф
            </button>
          </div>
          {data.tariffs.cards.map((c, i) => (
            <div key={c.id} className="settings-item">
              <label>
                Название
                <input
                  value={c.title}
                  maxLength={100}
                  onChange={(e) => patchCard(c.id, { title: e.target.value })}
                />
              </label>
              <div className="admin-form-row">
                <label>
                  Цена (пусто — уточнять)
                  <input
                    type="number"
                    min="0"
                    max="1000000"
                    value={c.price ?? ""}
                    onChange={(e) =>
                      patchCard(c.id, {
                        price: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                  />
                </label>
                <label>
                  Единица оплаты
                  <input
                    value={c.priceSuffix ?? ""}
                    onChange={(e) => patchCard(c.id, { priceSuffix: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Описание
                <textarea
                  value={c.description}
                  onChange={(e) => patchCard(c.id, { description: e.target.value })}
                />
              </label>
              <label>
                Что входит (каждый пункт с новой строки)
                <textarea
                  value={(c.features ?? []).join("\n")}
                  onChange={(e) => patchCard(c.id, { features: e.target.value.split("\n") })}
                />
              </label>
              <label>
                Примечание
                <input
                  value={c.note ?? ""}
                  onChange={(e) => patchCard(c.id, { note: e.target.value })}
                />
              </label>
              <label className="settings-check">
                <input
                  type="checkbox"
                  checked={!!c.accent}
                  onChange={(e) => patchCard(c.id, { accent: e.target.checked })}
                />{" "}
                Выделить тариф
              </label>
              <div className="admin-actions">
                <button
                  disabled={i === 0}
                  onClick={() => {
                    const x = [...data.tariffs.cards];
                    [x[i - 1], x[i]] = [x[i], x[i - 1]];
                    cards(x);
                  }}
                >
                  Выше
                </button>
                <button
                  disabled={i === data.tariffs.cards.length - 1}
                  onClick={() => {
                    const x = [...data.tariffs.cards];
                    [x[i], x[i + 1]] = [x[i + 1], x[i]];
                    cards(x);
                  }}
                >
                  Ниже
                </button>
                <button
                  className="admin-danger"
                  disabled={data.tariffs.cards.length <= 1}
                  onClick={() => cards(data.tariffs.cards.filter((t) => t.id !== c.id))}
                >
                  Удалить тариф
                </button>
              </div>
            </div>
          ))}
          <label>
            Общие условия (каждая строка отдельно)
            <textarea
              rows={4}
              value={data.tariffs.conditions.join("\n")}
              onChange={(e) =>
                setData((d) => ({
                  ...d,
                  tariffs: { ...d.tariffs, conditions: e.target.value.split("\n") },
                }))
              }
            />
          </label>
        </section>
        <section className="appearance-section">
          <div className="admin-title">
            <h2>Новости сайта</h2>
            <button
              disabled={data.news.length >= 50}
              onClick={() =>
                news([
                  {
                    id: crypto.randomUUID(),
                    title: "Новая новость",
                    text: "",
                    date: new Date().toISOString().slice(0, 10),
                    url: null,
                  },
                  ...data.news,
                ])
              }
            >
              Добавить новость
            </button>
          </div>
          <p>Можно публиковать анонсы вручную. Лента ВКонтакте подключается отдельно на сервере.</p>
          {data.news.map((n) => (
            <div className="settings-item" key={n.id}>
              <label>
                Заголовок
                <input
                  value={n.title}
                  onChange={(e) => patchNews(n.id, { title: e.target.value })}
                />
              </label>
              <label>
                Дата
                <input
                  type="date"
                  value={n.date}
                  onChange={(e) => patchNews(n.id, { date: e.target.value })}
                />
              </label>
              <label>
                Текст
                <textarea
                  rows={4}
                  value={n.text}
                  onChange={(e) => patchNews(n.id, { text: e.target.value })}
                />
              </label>
              <label>
                Ссылка (необязательно)
                <input
                  value={n.url ?? ""}
                  onChange={(e) => patchNews(n.id, { url: e.target.value })}
                />
              </label>
              <button
                className="admin-danger"
                onClick={() => news(data.news.filter((x) => x.id !== n.id))}
              >
                Удалить новость
              </button>
            </div>
          ))}
        </section>
      </fieldset>
      <div className="admin-actions">
        <button className="admin-primary" disabled={busy} onClick={save}>
          {busy ? "Сохраняем…" : "Сохранить настройки"}
        </button>
        {message && <p role="status">{message}</p>}
      </div>
    </>
  );
}
