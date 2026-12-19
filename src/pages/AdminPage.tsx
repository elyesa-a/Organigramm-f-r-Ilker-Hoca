import { useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { ConfirmDialog, Modal } from '../components/Modal';
import { AREAS } from '../data/orgStructure';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { KIND_LABELS, KIND_ORDER, ROLE_LABELS } from '../lib/labels';
import type { DataSnapshot, User } from '../types';

export function AdminPage() {
  const { users, items, storageLabel, saveUsers, exportSnapshot, importSnapshot, resetToSample, clearAll } = useData();
  const { userId } = useAuth();
  const [editUser, setEditUser] = useState<User | null>(null);
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = () => {
    const blob = new Blob([JSON.stringify(exportSnapshot(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hayat-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ tone: 'ok', text: 'Yedek dosyası indirildi.' });
  };

  const doImport = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as DataSnapshot;
      await importSnapshot(data);
      setMessage({ tone: 'ok', text: `${data.items.length} kayıt içe aktarıldı.` });
    } catch (e) {
      setMessage({ tone: 'error', text: `İçe aktarma başarısız: ${e instanceof Error ? e.message : 'bilinmeyen hata'}` });
    }
  };

  return (
    <div className="page page--admin">
      <header className="page-head">
        <div>
          <p className="eyebrow">Ayarlar</p>
          <h1>Yönetim</h1>
          <p className="muted">Kullanıcılar, veriler ve sistem durumu</p>
        </div>
      </header>

      {message && (
        <div className={`notice notice--${message.tone}`} role="status">
          {message.text}
          <button type="button" className="icon-btn" onClick={() => setMessage(null)} aria-label="Kapat">
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      <div className="admin-grid">
        <section className="card">
          <header className="card__head">
            <h2>
              <Icon name="user" size={18} /> Kullanıcılar
            </h2>
          </header>
          <ul className="userlist">
            {users.map((u) => (
              <li key={u.id} className="userlist__item">
                <span className={`avatar avatar--${u.role}`}>{u.initials}</span>
                <div className="userlist__text">
                  <strong>
                    {u.name} {u.id === userId && <span className="pill">Aktif</span>}
                  </strong>
                  <span className="muted">
                    {u.title} · {ROLE_LABELS[u.role]}
                  </span>
                  <span className="userlist__rights">
                    <Icon name="check" size={14} /> Okuma ve yazma yetkisi
                  </span>
                </div>
                <button type="button" className="icon-btn" onClick={() => setEditUser(u)} aria-label={`${u.name} düzenle`}>
                  <Icon name="edit" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <header className="card__head">
            <h2>
              <Icon name="layers" size={18} /> Genel Durum
            </h2>
          </header>
          <dl className="kv">
            <div>
              <dt>Sorumluluk alanı</dt>
              <dd>{AREAS.size - 1}</dd>
            </div>
            {KIND_ORDER.map((k) => (
              <div key={k}>
                <dt>{KIND_LABELS[k].plural}</dt>
                <dd>{items.filter((i) => i.kind === k).length}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="card">
          <header className="card__head">
            <h2>
              <Icon name="database" size={18} /> Veri Yönetimi
            </h2>
          </header>
          <p className="muted small">
            Veriler şu anda <strong>{storageLabel}</strong> içinde saklanıyor. Düzenli olarak yedek almanız önerilir.
          </p>
          <div className="btn-stack">
            <button type="button" className="btn btn--ghost" onClick={doExport}>
              <Icon name="download" size={18} /> Yedek indir (JSON)
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={18} /> Yedekten geri yükle
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void doImport(f);
                e.target.value = '';
              }}
            />
            <button type="button" className="btn btn--ghost" onClick={() => setConfirm('reset')}>
              <Icon name="refresh" size={18} /> Örnek verileri yükle
            </button>
            <button type="button" className="btn btn--ghost btn--danger-text" onClick={() => setConfirm('clear')}>
              <Icon name="trash" size={18} /> Tüm içerikleri sil
            </button>
          </div>
        </section>

        <section className="card">
          <header className="card__head">
            <h2>
              <Icon name="settings" size={18} /> Sistem
            </h2>
          </header>
          <ul className="roadmap">
            <li className="is-done">
              <Icon name="check" size={16} /> Arayüz, organizasyon şeması ve detay görünümleri
            </li>
            <li className="is-done">
              <Icon name="check" size={16} /> İki kullanıcı, tam okuma/yazma yetkisi
            </li>
            <li>
              <span className="roadmap__dot" /> Veritabanı ve kalıcı sunucu kaydı
            </li>
            <li>
              <span className="roadmap__dot" /> Şifreli giriş (kimlik doğrulama)
            </li>
            <li>
              <span className="roadmap__dot" /> Dosya yükleme (Belgeler)
            </li>
          </ul>
          <p className="muted small">Sürüm 0.1 · İlk geliştirme aşaması</p>
        </section>
      </div>

      {editUser && <UserForm user={editUser} onClose={() => setEditUser(null)} onSave={(u) => void saveUsers(users.map((x) => (x.id === u.id ? u : x)))} />}
      {confirm === 'reset' && (
        <ConfirmDialog
          title="Örnek veriler yüklensin mi?"
          message="Mevcut tüm içerikler silinip örnek verilerle değiştirilecek."
          confirmLabel="Yükle"
          onConfirm={() => void resetToSample().then(() => setMessage({ tone: 'ok', text: 'Örnek veriler yüklendi.' }))}
          onClose={() => setConfirm(null)}
        />
      )}
      {confirm === 'clear' && (
        <ConfirmDialog
          title="Tüm içerikler silinsin mi?"
          message="Etkinlikler, görevler, belgeler, notlar ve bilgiler kalıcı olarak silinecek. Organizasyon yapısı ve kullanıcılar korunur."
          confirmLabel="Hepsini sil"
          onConfirm={() => void clearAll().then(() => setMessage({ tone: 'ok', text: 'Tüm içerikler silindi.' }))}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

function UserForm({ user, onClose, onSave }: { user: User; onClose: () => void; onSave: (u: User) => void }) {
  const [name, setName] = useState(user.name);
  const [title, setTitle] = useState(user.title);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toLocaleUpperCase('tr'))
    .join('');
  return (
    <Modal
      title="Kullanıcıyı düzenle"
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            İptal
          </button>
          <button
            type="submit"
            form="user-form"
            className="btn btn--primary"
            disabled={!name.trim()}
          >
            Kaydet
          </button>
        </>
      }
    >
      <form
        id="user-form"
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...user, name: name.trim(), title: title.trim(), initials: initials || user.initials });
          onClose();
        }}
      >
        <label className="field">
          <span className="field__label">Ad Soyad</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          <span className="field__label">Görev / Unvan</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
      </form>
    </Modal>
  );
}
