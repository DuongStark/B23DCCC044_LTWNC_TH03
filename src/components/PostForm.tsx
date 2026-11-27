'use client';

import { useActionState } from 'react';
import { CATEGORIES, KINDS, PLACES } from '@/data/posts';
import { CONTACT_TYPES, type PostFormState } from '@/lib/post-validate';

export interface PostFormProps {
  action: (
    prevState: PostFormState,
    formData: FormData,
  ) => Promise<PostFormState>;
}

const INITIAL_STATE: PostFormState = {
  errors: {},
  values: {},
};

let stateCounter = 0;
const stateKeyMap = new WeakMap<PostFormState, number>();

const getFormKey = (state: PostFormState): number => {
  const existing = stateKeyMap.get(state);
  if (existing !== undefined) return existing;
  stateCounter += 1;
  stateKeyMap.set(state, stateCounter);
  return stateCounter;
};

export function PostForm({ action }: PostFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);
  const formKey = getFormKey(state);

  return (
    <form key={formKey} action={formAction} noValidate className="form-grid">
      <div className="form-field full-width">
        <label htmlFor="title">Tiêu đề</label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={state.values.title ?? ''}
          placeholder="VD: Mất tai nghe không dây"
        />
        {state.errors.title && (
          <p role="alert" className="error-text">
            {state.errors.title}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="kind">Loại tin</label>
        <select id="kind" name="kind" defaultValue={state.values.kind ?? ''}>
          <option value="">-- Chọn --</option>
          {KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </select>
        {state.errors.kind && (
          <p role="alert" className="error-text">
            {state.errors.kind}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="category">Danh mục</label>
        <select
          id="category"
          name="category"
          defaultValue={state.values.category ?? ''}
        >
          <option value="">-- Chọn --</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {state.errors.category && (
          <p role="alert" className="error-text">
            {state.errors.category}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="place">Địa điểm</label>
        <select id="place" name="place" defaultValue={state.values.place ?? ''}>
          <option value="">-- Chọn --</option>
          {PLACES.map((place) => (
            <option key={place} value={place}>
              {place}
            </option>
          ))}
        </select>
        {state.errors.place && (
          <p role="alert" className="error-text">
            {state.errors.place}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="date">Ngày</label>
        <input
          id="date"
          name="date"
          type="date"
          defaultValue={state.values.date ?? ''}
        />
        {state.errors.date && (
          <p role="alert" className="error-text">
            {state.errors.date}
          </p>
        )}
      </div>

      <div className="form-field full-width">
        <label htmlFor="description">Mô tả</label>
        <textarea
          id="description"
          name="description"
          defaultValue={state.values.description ?? ''}
          placeholder="Mô tả đặc điểm đồ vật, thời gian và vị trí cụ thể..."
        />
        {state.errors.description && (
          <p role="alert" className="error-text">
            {state.errors.description}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="contactType">Loại liên hệ</label>
        <select
          id="contactType"
          name="contactType"
          defaultValue={state.values.contactType || 'Zalo'}
        >
          {CONTACT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="contact">Thông tin liên hệ</label>
        <input
          id="contact"
          name="contact"
          type="text"
          defaultValue={state.values.contact ?? ''}
          placeholder="VD: 0912345678 hoặc email@ptit.edu.vn"
        />
        {state.errors.contact && (
          <p role="alert" className="error-text">
            {state.errors.contact}
          </p>
        )}
      </div>

      <div className="form-field full-width">
        <label htmlFor="image">Ảnh đồ vật (tùy chọn)</label>
        <input id="image" name="image" type="file" accept="image/*" />
      </div>

      <div className="form-field full-width">
        <button type="submit" className="btn" disabled={isPending}>
          Đăng tin
        </button>

        {state.message && (
          <p
            role="alert"
            className={state.ok ? 'alert alert-success' : 'alert alert-error'}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
