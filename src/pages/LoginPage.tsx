import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { ROLE_LABELS } from '../lib/labels';

export function LoginPage() {
  const { signIn } = useAuth();
  const { users } = useData();

  return (
    <div className="login">
      <div className="login__card">
        <div className="login__brand">
          <span className="brand__mark brand__mark--lg">H</span>
          <h1>HAYAT</h1>
          <p className="muted">İlker Hocam · Organizasyon Platformu</p>
        </div>
        <p className="login__prompt">Devam etmek için kullanıcı seçin</p>
        <div className="login__users">
          {users.map((u) => (
            <button key={u.id} type="button" className="login__user" onClick={() => void signIn(u.id)}>
              <span className={`avatar avatar--lg avatar--${u.role}`}>{u.initials}</span>
              <span className="login__user-text">
                <strong>{u.name}</strong>
                <span>
                  {u.title} · {ROLE_LABELS[u.role]}
                </span>
              </span>
            </button>
          ))}
        </div>
        <p className="login__hint">Her iki kullanıcı da okuma ve yazma yetkisine sahiptir.</p>
      </div>
    </div>
  );
}
