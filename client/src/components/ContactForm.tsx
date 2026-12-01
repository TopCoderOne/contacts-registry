import { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Trash2, Save, UserRound } from 'lucide-react';
import { contactSchema } from '../features/contacts/schema';
import { StatusPill } from './StatusPicker';
import type { Contact, ContactInput } from '../types';

type Props = {
  contact?: Contact | null;
  onClose: () => void;
  onSave: (v: ContactInput) => Promise<void>;
};

const empty: ContactInput = {
  name: '',
  company: '',
  email: '',
  status: 'Новый',
};

export function ContactForm({ contact, onClose, onSave }: Props) {
  const key = contact
    ? `contacts:draft:edit:${contact.id}`
    : 'contacts:draft:create';

  const draft = useMemo(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);

  const [restored, setRestored] = useState(Boolean(draft));

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: contact
      ? {
          name: contact.name,
          company: contact.company,
          email: contact.email,
          status: contact.status,
        }
      : empty,
  });

  useEffect(() => {
    if (draft) {
      try {
        reset(JSON.parse(draft));
      } catch {
        localStorage.removeItem(key);
      }
    }
  }, [draft, key, reset]);

  useEffect(() => {
    const sub = watch((v) => {
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {}
    });
    return () => sub.unsubscribe();
  }, [watch, key]);

  const clear = () => {
    localStorage.removeItem(key);
    reset(
      contact
        ? {
            name: contact.name,
            company: contact.company,
            email: contact.email,
            status: contact.status,
          }
        : empty
    );
    setRestored(false);
  };

  const submit = async (v: ContactInput) => {
    await onSave(v);
    localStorage.removeItem(key);
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
      >
        <header className="modal-head">
          <div className="modal-icon">
            <UserRound size={19} />
          </div>
          <div>
            <h2 id="form-title">
              {contact ? 'Редактировать контакт' : 'Новый контакт'}
            </h2>
            <p>
              {contact
                ? 'Измените данные контактного лица'
                : 'Добавьте контакт в ваш реестр'}
            </p>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Закрыть"
          >
            <X size={19} />
          </button>
        </header>

        {restored && (
          <div className="restore-banner">
            <span>
              <strong>Восстановлены несохранённые данные</strong>
              <small>Продолжите заполнение с того места, где остановились</small>
            </span>
            <button onClick={clear}>
              <Trash2 size={14} /> Очистить
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(submit)} className="contact-form">
          <label>
            ФИО <i>*</i>
            <input
              autoFocus
              placeholder="Например, Анна Смирнова"
              {...register('name')}
            />
            {errors.name && (
              <small className="error">{errors.name.message}</small>
            )}
          </label>

          <label>
            Компания <i>*</i>
            <input
              placeholder="Название компании"
              {...register('company')}
            />
            {errors.company && (
              <small className="error">{errors.company.message}</small>
            )}
          </label>

          <label>
            Email <span className="optional">необязательно</span>
            <input
              type="email"
              placeholder="name@company.com"
              {...register('email')}
            />
            {errors.email && (
              <small className="error">{errors.email.message}</small>
            )}
          </label>

          <label>
            Статус
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <StatusPill value={field.value} onChange={field.onChange} />
              )}
            />
          </label>

          <div className="form-foot">
            <span className="required-note">
              <i>*</i> Обязательные поля
            </span>
            <div>
              <button
                type="button"
                className="btn secondary"
                onClick={onClose}
              >
                Отмена
              </button>
              <button
                className="btn primary"
                disabled={isSubmitting}
              >
                <Save size={15} />
                {isSubmitting ? 'Сохранение…' : 'Сохранить контакт'}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}