"use client";
import { useState, type FormEvent } from "react";
import type { Staff } from "@/lib/admin-staff";

export function StaffEditor({ initial, demo = false }: { initial: Staff[]; demo?: boolean }) {
  const [staff, setStaff] = useState(initial),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function update(method: "POST" | "PATCH", payload: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      let saved: Staff;
      if (demo) {
        if (method === "POST") {
          const username = String(payload.username).trim().toLowerCase();
          if (staff.some((x) => x.username === username)) throw new Error("Логин уже занят.");
          saved = {
            id: crypto.randomUUID(),
            username,
            displayName: String(payload.displayName),
            active: true,
          };
        } else {
          const old = staff.find((x) => x.id === payload.id);
          if (!old) throw new Error("Сотрудник не найден.");
          saved = {
            ...old,
            active: typeof payload.active === "boolean" ? payload.active : old.active,
          };
        }
      } else {
        const r = await fetch("/api/admin/staff", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error?.message || "Не удалось выполнить действие.");
        saved = j.staff;
      }
      setStaff((list) =>
        method === "POST" ? [...list, saved] : list.map((s) => (s.id === saved.id ? saved : s)),
      );
      setMessage(demo ? "Изменено только в демо." : "Изменения сохранены.");
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Ошибка.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await update("POST", Object.fromEntries(new FormData(form)))) form.reset();
  }
  return (
    <>
      <h1>Сотрудники</h1>
      <p>
        У каждого администратора свой логин. Владелец может отключить доступ или сменить пароль;
        прежние сеансы при этом завершаются.
      </p>
      <form className="appearance-section" onSubmit={create}>
        <h2>Добавить сотрудника</h2>
        <label>
          Имя
          <input name="displayName" required maxLength={120} />
        </label>
        <label>
          Логин
          <input name="username" required pattern="[a-zA-Z0-9_.\\-]{3,80}" autoComplete="off" />
        </label>
        <label>
          Временный пароль
          <input
            name="password"
            type="password"
            minLength={12}
            maxLength={128}
            required
            autoComplete="new-password"
          />
        </label>
        <button className="admin-primary" disabled={busy}>
          Создать
        </button>
      </form>
      {staff.map((s) => (
        <section className="appearance-section" key={s.id}>
          <h2>{s.displayName}</h2>
          <p>
            {s.username} · {s.active ? "Активен" : "Отключён"}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm(s.active ? "Отключить доступ сотрудника?" : "Восстановить доступ?"))
                void update("PATCH", { id: s.id, active: !s.active });
            }}
          >
            {s.active ? "Отключить доступ" : "Восстановить доступ"}
          </button>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget;
              if (await update("PATCH", { id: s.id, password: new FormData(f).get("password") }))
                f.reset();
            }}
          >
            <label>
              Новый пароль
              <input
                name="password"
                type="password"
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </label>
            <button disabled={busy}>Сменить пароль</button>
          </form>
        </section>
      ))}
      {message && <p role="status">{message}</p>}
    </>
  );
}
