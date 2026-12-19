import { useState, type FormEvent, type ReactNode } from 'react';
import { AREAS, getAreaLabel } from '../data/orgStructure';
import { useData } from '../context/DataContext';
import { todayISO } from '../lib/dates';
import { KIND_LABELS, PRIORITY_LABELS } from '../lib/labels';
import type { ContentItem, ContentKind, ItemDraft, TaskPriority } from '../types';
import { Modal } from './Modal';

interface ItemFormProps {
  kind: ContentKind;
  /** Vorgabe-Bereich für neue Einträge. */
  areaId: string;
  /** Bereiche, die zur Auswahl stehen (Standard: nur areaId). */
  areaChoices?: string[];
  /** Vorhandener Eintrag zum Bearbeiten. */
  item?: ContentItem;
  /** Vorgabe-Datum für neue Etkinlik. */
  defaultDate?: string;
  onClose: () => void;
}

type FormState = Record<string, string | boolean>;

function initialState(kind: ContentKind, item: ContentItem | undefined, defaultDate?: string): FormState {
  if (item) return { ...(item as unknown as FormState) };
  switch (kind) {
    case 'event':
      return { title: '', date: defaultDate ?? todayISO(), startTime: '', endTime: '', location: '', description: '' };
    case 'task':
      return { title: '', dueDate: '', priority: 'medium', status: 'open', assignee: '', description: '' };
    case 'document':
      return { title: '', url: '', category: '', description: '' };
    case 'note':
      return { title: '', body: '', pinned: false };
    case 'info':
      return { label: '', value: '' };
  }
}

export function ItemForm({ kind, areaId, areaChoices, item, defaultDate, onClose }: ItemFormProps) {
  const { createItem, updateItem } = useData();
  const [state, setState] = useState<FormState>(() => initialState(kind, item, defaultDate));
  const [area, setArea] = useState(item?.areaId ?? areaId);
  const [saving, setSaving] = useState(false);

  const set = (k: string) => (e: { target: { value: string } }) => setState((s) => ({ ...s, [k]: e.target.value }));
  const str = (k: string) => (typeof state[k] === 'string' ? (state[k] as string) : '');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(state)) {
      if (['id', 'createdAt', 'updatedAt', 'createdBy', 'updatedBy', 'kind', 'areaId'].includes(k)) continue;
      clean[k] = typeof v === 'string' ? v.trim() || undefined : v;
    }
    if (item) await updateItem(item.id, { ...clean, areaId: area } as Partial<ContentItem>);
    else await createItem({ ...clean, kind, areaId: area } as unknown as ItemDraft);
    setSaving(false);
    onClose();
  };

  const required = kind === 'note' ? 'body' : kind === 'info' ? 'label' : 'title';
  const canSave = str(required).trim().length > 0 && (kind !== 'event' || str('date')) && (kind !== 'info' || str('value').trim());
  const choices = areaChoices && areaChoices.length > 1 ? areaChoices : null;
  const formId = `form-${kind}`;

  return (
    <Modal
      title={`${KIND_LABELS[kind].singular} ${item ? 'düzenle' : 'ekle'}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            İptal
          </button>
          <button type="submit" form={formId} className="btn btn--primary" disabled={!canSave || saving}>
            Kaydet
          </button>
        </>
      }
    >
      <form id={formId} className="form" onSubmit={onSubmit}>
        {choices && (
          <Field label="Alan">
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              {choices.map((id) => (
                <option key={id} value={id}>
                  {'\u00a0\u00a0'.repeat(Math.max(0, (AREAS.get(id)?.depth ?? 1) - 1))}
                  {getAreaLabel(id)}
                </option>
              ))}
            </select>
          </Field>
        )}

        {kind === 'event' && (
          <>
            <Field label="Başlık *">
              <input value={str('title')} onChange={set('title')} required autoComplete="off" />
            </Field>
            <div className="form__row">
              <Field label="Tarih *">
                <input type="date" value={str('date')} onChange={set('date')} required />
              </Field>
              <Field label="Başlangıç">
                <input type="time" value={str('startTime')} onChange={set('startTime')} />
              </Field>
              <Field label="Bitiş">
                <input type="time" value={str('endTime')} onChange={set('endTime')} />
              </Field>
            </div>
            <Field label="Yer">
              <input value={str('location')} onChange={set('location')} />
            </Field>
            <Field label="Açıklama">
              <textarea rows={3} value={str('description')} onChange={set('description')} />
            </Field>
          </>
        )}

        {kind === 'task' && (
          <>
            <Field label="Görev *">
              <input value={str('title')} onChange={set('title')} required autoComplete="off" />
            </Field>
            <div className="form__row">
              <Field label="Son tarih">
                <input type="date" value={str('dueDate')} onChange={set('dueDate')} />
              </Field>
              <Field label="Öncelik">
                <select value={str('priority')} onChange={set('priority')}>
                  {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABELS[p]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Sorumlu">
              <input value={str('assignee')} onChange={set('assignee')} />
            </Field>
            <Field label="Açıklama">
              <textarea rows={3} value={str('description')} onChange={set('description')} />
            </Field>
          </>
        )}

        {kind === 'document' && (
          <>
            <Field label="Belge adı *">
              <input value={str('title')} onChange={set('title')} required autoComplete="off" />
            </Field>
            <div className="form__row">
              <Field label="Kategori">
                <input value={str('category')} onChange={set('category')} placeholder="ör. Rapor, Yönetmelik" />
              </Field>
              <Field label="Bağlantı (URL)">
                <input type="url" value={str('url')} onChange={set('url')} placeholder="https://…" inputMode="url" />
              </Field>
            </div>
            <Field label="Açıklama">
              <textarea rows={3} value={str('description')} onChange={set('description')} />
            </Field>
            <p className="form__hint">Dosya yükleme, veritabanı entegrasyonu ile birlikte eklenecektir.</p>
          </>
        )}

        {kind === 'note' && (
          <>
            <Field label="Başlık">
              <input value={str('title')} onChange={set('title')} autoComplete="off" />
            </Field>
            <Field label="Not *">
              <textarea rows={6} value={str('body')} onChange={set('body')} required />
            </Field>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={state.pinned === true}
                onChange={(e) => setState((s) => ({ ...s, pinned: e.target.checked }))}
              />
              <span>Başa sabitle</span>
            </label>
          </>
        )}

        {kind === 'info' && (
          <>
            <Field label="Bilgi başlığı *">
              <input value={str('label')} onChange={set('label')} placeholder="ör. İletişim, Toplantı günü" required autoComplete="off" />
            </Field>
            <Field label="Değer *">
              <textarea rows={3} value={str('value')} onChange={set('value')} required />
            </Field>
          </>
        )}
      </form>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
    </label>
  );
}
