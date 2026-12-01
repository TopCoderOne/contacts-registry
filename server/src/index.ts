import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

const app = express();

app.use(cors());
app.use(express.json());

const statuses = ['Новый', 'В работе', 'Клиент', 'Неактивен'] as const;

const schema = z.object({
  name: z.string().trim().min(1, 'Укажите ФИО'),
  company: z.string().trim().min(1, 'Укажите компанию'),
  email: z
    .string()
    .trim()
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'Проверьте адрес email'
    ),
  status: z.enum(statuses),
});

type Contact = z.infer<typeof schema> & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

let contacts: Contact[] = [
  {
    id: 'c-1001',
    name: 'Анна Смирнова',
    company: 'Northstar Studio',
    email: 'anna@northstar.studio',
    status: 'Клиент',
    createdAt: '2026-11-18T10:20:00.000Z',
    updatedAt: '2026-11-18T10:20:00.000Z',
  },
  {
    id: 'c-1002',
    name: 'Михаил Кузнецов',
    company: 'Orbita Digital',
    email: 'm.kuznetsov@orbita.io',
    status: 'В работе',
    createdAt: '2026-11-21T08:10:00.000Z',
    updatedAt: '2026-11-21T08:10:00.000Z',
  },
  {
    id: 'c-1003',
    name: 'Екатерина Волкова',
    company: 'Forma Bureau',
    email: '',
    status: 'Новый',
    createdAt: '2026-11-24T14:45:00.000Z',
    updatedAt: '2026-11-24T14:45:00.000Z',
  },
  {
    id: 'c-1004',
    name: 'Дмитрий Орлов',
    company: 'Lumen Systems',
    email: 'd.orlov@lumen.dev',
    status: 'Неактивен',
    createdAt: '2026-11-26T09:30:00.000Z',
    updatedAt: '2026-11-26T09:30:00.000Z',
  },
  {
    id: 'c-1005',
    name: 'Полина Белова',
    company: 'Northstar Studio',
    email: 'p.belova@northstar.studio',
    status: 'В работе',
    createdAt: '2026-11-28T12:00:00.000Z',
    updatedAt: '2026-11-28T12:00:00.000Z',
  },
];

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/contacts', (req, res) => {
  const q = String(req.query.q ?? '').toLocaleLowerCase('ru');
  const sort = String(req.query.sort ?? 'createdAt');
  const direction = req.query.direction === 'asc' ? 1 : -1;

  const data = contacts
    .filter((c) =>
      [c.name, c.company, c.email, c.status].some((v) =>
        v.toLocaleLowerCase('ru').includes(q)
      )
    )
    .sort((a, b) => {
      const av = a[sort as keyof Contact];
      const bv = b[sort as keyof Contact];
      return String(av).localeCompare(String(bv), 'ru') * direction;
    });

  res.json(data);
});

app.get('/api/contacts/:id', (req, res) => {
  const item = contacts.find((c) => c.id === req.params.id);
  if (!item) {
    return res.status(404).json({ message: 'Контакт не найден' });
  }
  res.json(item);
});

app.post('/api/contacts', (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Проверьте поля формы',
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const now = new Date().toISOString();
  const item: Contact = {
    ...parsed.data,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  };

  contacts.unshift(item);
  res.status(201).json(item);
});

app.put('/api/contacts/:id', (req, res) => {
  const index = contacts.findIndex((c) => c.id === req.params.id);
  if (index < 0) {
    return res.status(404).json({ message: 'Контакт не найден' });
  }

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Проверьте поля формы',
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  contacts[index] = {
    ...contacts[index],
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };

  res.json(contacts[index]);
});

app.delete('/api/contacts/:id', (req, res) => {
  const before = contacts.length;
  contacts = contacts.filter((c) => c.id !== req.params.id);

  if (before === contacts.length) {
    return res.status(404).json({ message: 'Контакт не найден' });
  }

  res.status(204).end();
});

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Contacts API: http://localhost:${port}/api`);
});