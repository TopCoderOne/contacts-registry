import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Plus,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Users,
  Building2,
  Mail,
  MoreHorizontal,
  ChevronRight,
  ArrowLeft,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  ContactRound,
} from "lucide-react";
import { api } from "./lib/api";
import { ContactForm } from "./components/ContactForm";
import type { Contact, ContactInput } from "./types";
const date = (v: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(v));
const statusClass: Record<string, string> = {
  Новый: "blue",
  "В работе": "amber",
  Клиент: "green",
  Неактивен: "gray",
};
export default function App() {
  const qc = useQueryClient();
  const [q, setQ] = useState(""),
    [sort, setSort] = useState("createdAt"),
    [direction, setDirection] = useState<"asc" | "desc">("desc"),
    [form, setForm] = useState(false),
    [editing, setEditing] = useState<Contact | null>(null),
    [selected, setSelected] = useState<string | null>(() =>
      new URLSearchParams(location.search).get("id")
    ),
    [menu, setMenu] = useState<string | null>(null),
    [notice, setNotice] = useState("");
  const list = useQuery({
    queryKey: ["contacts", q, sort, direction],
    queryFn: () => api.list(q, sort, direction),
  });
  const detail = useQuery({
    queryKey: ["contact", selected],
    queryFn: () => api.get(selected!),
    enabled: !!selected,
  });
  const create = useMutation({
    mutationFn: api.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contacts"] });
      setForm(false);
      setNotice("Контакт успешно создан");
    },
  });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ContactInput }) =>
      api.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contacts"] });
      qc.invalidateQueries({ queryKey: ["contact"] });
      setForm(false);
      setEditing(null);
      setNotice("Изменения сохранены");
    },
  });
  const remove = useMutation({
    mutationFn: api.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["contacts"] });
      closeDetail();
      setNotice("Контакт удалён");
    },
  });
  const openDetail = (id: string) => {
    if (selected === id) return;
    setSelected(id);
    const url = new URL(location.href);
    url.searchParams.set("id", id);
    history.pushState({ contactId: id }, "", url);
  };
  const closeDetail = () => {
    if (history.state?.contactId === selected) {
      history.back();
      return;
    }
    setSelected(null);
    const url = new URL(location.href);
    url.searchParams.delete("id");
    history.replaceState({}, "", url);
  };
  useEffect(() => {
    const pop = () =>
      setSelected(new URLSearchParams(location.search).get("id"));
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(""), 3200);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const contacts = list.data ?? [];
  const stats = useMemo(
    () => ({
      total: contacts.length,
      active: contacts.filter((c) => c.status === "В работе").length,
      clients: contacts.filter((c) => c.status === "Клиент").length,
    }),
    [contacts]
  );
  const toggleSort = (field: string) => {
    if (sort === field) setDirection((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSort(field);
      setDirection("asc");
    }
  };
  const save = async (v: ContactInput) => {
    if (editing) await update.mutateAsync({ id: editing.id, data: v });
    else await create.mutateAsync(v);
  };
  const activeContact = detail.data;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            a<span>.</span>
          </div>
          <div>
            <strong>assistance</strong>
            <small>GROUP</small>
          </div>
        </div>
        <div className="workspace-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <div className="nav-item active">
          <Users size={17} />
          Контакты<span className="nav-count">{contacts.length}</span>
        </div>
        <div className="sidebar-bottom">
          <div className="avatar">AG</div>
          <div>
            <strong>Команда Assistance</strong>
            <small>Рабочее пространство</small>
          </div>
          <MoreHorizontal size={17} />
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="breadcrumbs">
            Рабочее пространство <ChevronRight size={14} />{" "}
            <strong>Контакты</strong>
          </div>
          <div className="top-right">
            <span className="online-dot" />
            Все данные синхронизированы <div className="profile-avatar">А</div>
          </div>
        </header>
        <div className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">УПРАВЛЕНИЕ КОНТАКТАМИ</div>
              <h1>Контакты</h1>
              <p>Все ваши деловые связи в одном месте</p>
            </div>
            <button
              className="btn primary add-btn"
              onClick={() => {
                setEditing(null);
                setForm(true);
              }}
            >
              <Plus size={17} />
              Добавить контакт
            </button>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon violet">
                <Users size={18} />
              </div>
              <div>
                <span>Всего контактов</span>
                <strong>{stats.total}</strong>
              </div>
              <small>В реестре</small>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">
                <RefreshCw size={18} />
              </div>
              <div>
                <span>В работе</span>
                <strong>{stats.active}</strong>
              </div>
              <small>Активные сделки</small>
            </div>
            <div className="stat-card">
              <div className="stat-icon mint">
                <Building2 size={18} />
              </div>
              <div>
                <span>Клиенты</span>
                <strong>{stats.clients}</strong>
              </div>
              <small>Текущие клиенты</small>
            </div>
          </div>
          <section className="table-card">
            <div className="table-toolbar">
              <div>
                <h2>
                  Все контакты{" "}
                  <span className="count-badge">{contacts.length}</span>
                </h2>
                <p>Просматривайте и управляйте контактами</p>
              </div>
              <div className="toolbar-actions">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Поиск по контактам..."
                  />
                  <kbd>⌘ K</kbd>
                </div>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>
                      <button onClick={() => toggleSort("name")}>
                        КОНТАКТ{" "}
                        {sort === "name" ? (
                          direction === "asc" ? (
                            <ArrowUp size={13} />
                          ) : (
                            <ArrowDown size={13} />
                          )
                        ) : (
                          <ArrowUpDown size={13} />
                        )}
                      </button>
                    </th>
                    <th>
                      <button onClick={() => toggleSort("company")}>
                        КОМПАНИЯ{" "}
                        {sort === "company" ? (
                          direction === "asc" ? (
                            <ArrowUp size={13} />
                          ) : (
                            <ArrowDown size={13} />
                          )
                        ) : (
                          <ArrowUpDown size={13} />
                        )}
                      </button>
                    </th>
                    <th>
                      <button onClick={() => toggleSort("status")}>
                        СТАТУС{" "}
                        {sort === "status" ? (
                          direction === "asc" ? (
                            <ArrowUp size={13} />
                          ) : (
                            <ArrowDown size={13} />
                          )
                        ) : (
                          <ArrowUpDown size={13} />
                        )}
                      </button>
                    </th>
                    <th>
                      <button onClick={() => toggleSort("createdAt")}>
                        ДАТА ДОБАВЛЕНИЯ{" "}
                        {sort === "createdAt" ? (
                          direction === "asc" ? (
                            <ArrowUp size={13} />
                          ) : (
                            <ArrowDown size={13} />
                          )
                        ) : (
                          <ArrowUpDown size={13} />
                        )}
                      </button>
                    </th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {list.isLoading ? (
                    <tr>
                      <td colSpan={5} className="empty-state">
                        Загружаем контакты…
                      </td>
                    </tr>
                  ) : list.isError ? (
                    <tr>
                      <td colSpan={5} className="empty-state">
                        <span>
                          Не удалось загрузить данные. Убедитесь, что API
                          запущен.
                        </span>
                        <button
                          className="btn secondary"
                          onClick={() => list.refetch()}
                        >
                          Повторить
                        </button>
                      </td>
                    </tr>
                  ) : contacts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="empty-state">
                        <ContactRound size={26} />
                        <strong>Контакты не найдены</strong>
                        <span>
                          Измените поисковый запрос или добавьте новый контакт
                        </span>
                      </td>
                    </tr>
                  ) : (
                    contacts.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => openDetail(c.id)}
                        className="contact-row"
                      >
                        <td>
                          <div className="person-cell">
                            <div
                              className={`person-avatar avatar-${
                                c.name.charCodeAt(0) % 5
                              }`}
                            >
                              {c.name
                                .split(" ")
                                .map((x) => x[0])
                                .slice(0, 2)
                                .join("")}
                            </div>
                            <div>
                              <strong>{c.name}</strong>
                              <small>{c.email || "Email не указан"}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="company-cell">
                            <span className="company-icon">
                              <Building2 size={14} />
                            </span>
                            {c.company}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-tag ${statusClass[c.status]}`}
                          >
                            <span /> {c.status}
                          </span>
                        </td>
                        <td className="date-cell">{date(c.createdAt)}</td>
                        <td>
                          <button
                            className="row-more"
                            onClick={(e) => {
                              e.stopPropagation();
                              setMenu(menu === c.id ? null : c.id);
                            }}
                          >
                            <MoreHorizontal size={17} />
                          </button>
                          {menu === c.id && (
                            <div className="row-menu">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditing(c);
                                  setForm(true);
                                  setMenu(null);
                                }}
                              >
                                <Edit3 size={14} />
                                Редактировать
                              </button>
                              <button
                                className="danger-text"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`Удалить контакт «${c.name}»?`))
                                    remove.mutate(c.id);
                                  setMenu(null);
                                }}
                              >
                                <Trash2 size={14} />
                                Удалить
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                Показано <strong>{contacts.length}</strong> из{" "}
                <strong>{contacts.length}</strong> контактов
              </span>
              <span className="footer-sync">
                <span className="online-dot" />
                Данные обновлены
              </span>
            </div>
          </section>
          <footer className="page-footer">
            © 2026 Assistance Group{" "}
            <span>
              Реестр контактов <b>·</b> v1.0
            </span>
          </footer>
        </div>
      </main>
      {selected && (
        <div
          className="detail-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDetail();
          }}
        >
          <aside className="detail-panel">
            <div className="detail-top">
              <button className="back-btn" onClick={closeDetail}>
                <ArrowLeft size={16} />К списку
              </button>
              <button className="icon-btn" onClick={closeDetail}>
                <X size={19} />
              </button>
            </div>
            {detail.isLoading ? (
              <div className="detail-loading">Загружаем карточку…</div>
            ) : activeContact ? (
              <>
                <div className="detail-person">
                  <div className="detail-avatar">
                    {activeContact.name
                      .split(" ")
                      .map((x) => x[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <h2>{activeContact.name}</h2>
                  <p>{activeContact.company}</p>
                  <span
                    className={`status-tag ${
                      statusClass[activeContact.status]
                    }`}
                  >
                    <span />
                    {activeContact.status}
                  </span>
                </div>
                <div className="detail-actions">
                  <button
                    className="btn secondary"
                    onClick={() => {
                      setEditing(activeContact);
                      setForm(true);
                    }}
                  >
                    <Edit3 size={15} />
                    Редактировать
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => {
                      if (confirm("Удалить контакт?"))
                        remove.mutate(activeContact.id);
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="detail-section">
                  <h3>Контактная информация</h3>
                  <div className="detail-field">
                    <Mail size={16} />
                    <div>
                      <small>Email</small>
                      <strong>{activeContact.email || "Не указан"}</strong>
                    </div>
                  </div>
                  <div className="detail-field">
                    <Building2 size={16} />
                    <div>
                      <small>Компания</small>
                      <strong>{activeContact.company}</strong>
                    </div>
                  </div>
                </div>
                <div className="detail-section">
                  <h3>Информация о записи</h3>
                  <div className="meta-line">
                    <span>Дата создания</span>
                    <strong>{date(activeContact.createdAt)}</strong>
                  </div>
                  <div className="meta-line">
                    <span>Последнее изменение</span>
                    <strong>{date(activeContact.updatedAt)}</strong>
                  </div>
                  <div className="meta-line">
                    <span>ID контакта</span>
                    <strong className="id-text">{activeContact.id}</strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="detail-loading">Контакт не найден</div>
            )}
          </aside>
        </div>
      )}
      {form && (
        <ContactForm
          contact={editing}
          onClose={() => {
            setForm(false);
            setEditing(null);
          }}
          onSave={save}
        />
      )}
      {notice && (
        <div className="toast">
          <span>✓</span>
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
