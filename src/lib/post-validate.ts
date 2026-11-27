import { CATEGORIES, KINDS, PLACES } from '@/data/posts';

export const CONTACT_TYPES = ['Zalo', 'SĐT', 'Email'] as const;

export interface PostInput {
  title: string;
  kind: string;
  category: string;
  place: string;
  date: string;
  description: string;
  contactType: string;
  contact: string;
}

export type PostErrors = Partial<Record<keyof PostInput, string>>;

export interface PostFormState {
  errors: PostErrors;
  values: Partial<PostInput>;
  message?: string;
  ok?: boolean;
}

export const today = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const readString = (
  raw: FormData | Record<string, unknown>,
  key: keyof PostInput,
): string => {
  const value = raw instanceof FormData ? raw.get(key) : raw[key];
  return typeof value === 'string' ? value : '';
};

export const toPostInput = (
  raw: FormData | Record<string, unknown>,
): PostInput => {
  const contactType = readString(raw, 'contactType');

  return {
    title: readString(raw, 'title'),
    kind: readString(raw, 'kind'),
    category: readString(raw, 'category'),
    place: readString(raw, 'place'),
    date: readString(raw, 'date'),
    description: readString(raw, 'description'),
    contactType: contactType || 'Zalo',
    contact: readString(raw, 'contact'),
  };
};

const isValidIsoDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() === m - 1 &&
    parsed.getUTCDate() === d
  );
};

export const validatePost = (input: PostInput): PostErrors => {
  const errors: PostErrors = {};

  const title = input.title.trim();
  if (title.length < 5) {
    errors.title = 'Tiêu đề tối thiểu 5 ký tự';
  } else if (title.length > 80) {
    errors.title = 'Tiêu đề tối đa 80 ký tự';
  }

  if (!KINDS.includes(input.kind as (typeof KINDS)[number])) {
    errors.kind = 'Hãy chọn loại tin';
  }

  if (!CATEGORIES.includes(input.category as (typeof CATEGORIES)[number])) {
    errors.category = 'Hãy chọn danh mục';
  }

  if (!PLACES.includes(input.place as (typeof PLACES)[number])) {
    errors.place = 'Hãy chọn địa điểm';
  }

  const date = input.date.trim();
  if (!isValidIsoDate(date)) {
    errors.date = 'Hãy chọn ngày';
  } else if (date > today()) {
    errors.date = 'Ngày không được ở tương lai';
  }

  const description = input.description.trim();
  if (description.length < 20) {
    errors.description = 'Mô tả tối thiểu 20 ký tự';
  }

  const contact = input.contact.trim();
  switch (input.contactType) {
    case 'Zalo':
      if (!/^0\d{9}$/.test(contact)) {
        errors.contact = 'Số Zalo gồm 10 chữ số, bắt đầu bằng 0';
      }
      break;
    case 'SĐT':
      if (!/^0\d{9}$/.test(contact)) {
        errors.contact = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0';
      }
      break;
    case 'Email':
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
        errors.contact = 'Email không hợp lệ';
      }
      break;
    default:
      errors.contact = 'Hãy chọn loại liên hệ';
      break;
  }

  return errors;
};
