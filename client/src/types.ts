export const STATUSES = ['Новый', 'В работе', 'Клиент', 'Неактивен'] as const;

export type Status = (typeof STATUSES)[number];

export type Contact = {
  id: string;
  name: string;
  company: string;
  email: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
};

export type ContactInput = Pick<
  Contact,
  'name' | 'company' | 'email' | 'status'
>;
