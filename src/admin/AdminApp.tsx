import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileUp,
  Image as ImageIcon,
  KeyRound,
  LayoutList,
  Loader2,
  LogOut,
  RotateCcw,
  Send,
  Tags,
  Type,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from 'sonner';
import type { SiteContent } from '@/content/types';
import { defaultContent } from '@/content/defaultContent';
import { DRAFT_STORAGE_KEY, fetchPublishedContent, normalizeContent } from '@/context/ContentContext';
import { createAdminConfig, unlockAdminConfig, utf8ToBase64, type AdminConfig, type RepoInfo } from './crypto';
import { GitHubClient, guessRepoFromLocation } from './github';
import { ADMIN_CONFIG_PATH, CONTENT_PATH, publishContent } from './publish';
import { CategoriesEditor, GalleryEditor, ProductsEditor, TextsEditor } from './editors';
import { Card, TextField } from './fields';

const SESSION_KEY = 'kihnally-admin-session';
const CONFIG_CACHE_KEY = 'kihnally-admin-config';
const SITE_URL = import.meta.env.BASE_URL;

interface Session {
  token: string;
  username: string;
  repo: RepoInfo;
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const loadSession = (): Session | null => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
};

const loadAdminConfig = async (): Promise<AdminConfig | null> => {
  try {
    const res = await fetch(`${SITE_URL}admin-config.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const config = (await res.json()) as AdminConfig;
      localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(config));
      return config;
    }
  } catch {
    // sin red: se usa la copia local
  }
  // Recién configurado: el sitio aún no se redespliega, pero tenemos la copia local.
  const cached = localStorage.getItem(CONFIG_CACHE_KEY);
  return cached ? (JSON.parse(cached) as AdminConfig) : null;
};

const downloadJson = (data: unknown, filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 via-white to-sand-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-ocean-lg space-y-5">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Configuración inicial                                               */
/* ------------------------------------------------------------------ */

function SetupScreen({ onDone, isReset }: { onDone: (session: Session) => void; isReset?: boolean }) {
  const [repo, setRepo] = useState<RepoInfo>(guessRepoFromLocation);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return toast.error('La contraseña debe tener al menos 8 caracteres.');
    if (password !== password2) return toast.error('Las contraseñas no coinciden.');
    if (!token.trim()) return toast.error('Falta el token de GitHub.');
    setBusy(true);
    try {
      const client = new GitHubClient(token.trim(), repo);
      await client.checkAccess();
      const config = await createAdminConfig(username, password, token.trim(), repo);
      await client.commitFiles(
        [{ path: ADMIN_CONFIG_PATH, base64: utf8ToBase64(JSON.stringify(config, null, 2) + '\n') }],
        isReset ? 'Admin: acceso reconfigurado' : 'Admin: configuración inicial del panel'
      );
      localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(config));
      toast.success('Acceso de administrador creado');
      onDone({ token: token.trim(), username: config.username, repo });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo completar la configuración');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div>
        <h1 className="font-display text-2xl font-bold text-ocean-900">
          {isReset ? 'Reconfigurar acceso' : 'Configurar panel de administración'}
        </h1>
        <p className="mt-2 text-sm text-ocean-600">
          Esto se hace una sola vez. El panel guarda los cambios directamente en tu repositorio de GitHub,
          sin bases de datos externas.
        </p>
      </div>
      <details className="rounded-2xl bg-ocean-50 p-4 text-sm text-ocean-700">
        <summary className="cursor-pointer font-medium text-ocean-900">¿Cómo obtengo el token de GitHub?</summary>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>
            Abre{' '}
            <a
              className="underline"
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
            >
              GitHub → Fine-grained tokens
            </a>
            .
          </li>
          <li>Expiración: la más larga que te permita (o “No expiration”).</li>
          <li>Repository access: “Only select repositories” → {repo.repo}.</li>
          <li>Permissions → Contents: “Read and write” (opcional: Actions: “Read-only”).</li>
          <li>Genera el token y pégalo abajo.</li>
        </ol>
      </details>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Usuario GitHub" value={repo.owner} onChange={(owner) => setRepo({ ...repo, owner })} />
          <TextField label="Repositorio" value={repo.repo} onChange={(r) => setRepo({ ...repo, repo: r })} />
        </div>
        <TextField label="Token de GitHub" type="password" value={token} onChange={setToken} />
        <hr className="border-ocean-100" />
        <TextField label="Usuario administrador" value={username} onChange={setUsername} />
        <TextField label="Contraseña" type="password" value={password} onChange={setPassword} hint="Mínimo 8 caracteres." />
        <TextField label="Repetir contraseña" type="password" value={password2} onChange={setPassword2} />
        <button
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-ocean-500 py-3 font-medium text-white hover:bg-ocean-600 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          Crear acceso
        </button>
      </form>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Login                                                               */
/* ------------------------------------------------------------------ */

function LoginScreen({
  config,
  onLogin,
  onReset,
}: {
  config: AdminConfig;
  onLogin: (session: Session) => void;
  onReset: () => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const token = await unlockAdminConfig(config, username, password);
    setBusy(false);
    if (!token) {
      toast.error('Usuario o contraseña incorrectos');
      return;
    }
    onLogin({ token, username: config.username, repo: config.repo });
  };

  return (
    <Shell>
      <div className="text-center">
        <img src={`${SITE_URL}logo-kihnally.png`} alt="" className="mx-auto h-16" />
        <h1 className="mt-4 font-display text-2xl font-bold text-ocean-900">Administración</h1>
        <p className="text-sm text-ocean-500">Ingresa para editar el sitio</p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <TextField label="Usuario" value={username} onChange={setUsername} />
        <TextField label="Contraseña" type="password" value={password} onChange={setPassword} />
        <button
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-ocean-500 py-3 font-medium text-white hover:bg-ocean-600 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Entrar
        </button>
      </form>
      <div className="flex justify-between text-xs text-ocean-500">
        <a href={SITE_URL} className="hover:underline">
          ← Volver al sitio
        </a>
        <button type="button" onClick={onReset} className="hover:underline">
          ¿Olvidaste la contraseña?
        </button>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Cuenta                                                              */
/* ------------------------------------------------------------------ */

function AccountPanel({
  session,
  content,
  onImport,
  onResetDefaults,
}: {
  session: Session;
  content: SiteContent;
  onImport: (content: SiteContent) => void;
  onResetDefaults: () => void;
}) {
  const [username, setUsername] = useState(session.username);
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const changeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return toast.error('La contraseña debe tener al menos 8 caracteres.');
    if (password !== password2) return toast.error('Las contraseñas no coinciden.');
    setBusy(true);
    try {
      const config = await createAdminConfig(username, password, session.token, session.repo);
      await new GitHubClient(session.token, session.repo).commitFiles(
        [{ path: ADMIN_CONFIG_PATH, base64: utf8ToBase64(JSON.stringify(config, null, 2) + '\n') }],
        'Admin: credenciales actualizadas'
      );
      localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(config));
      setPassword('');
      setPassword2('');
      toast.success('Credenciales actualizadas');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo actualizar');
    } finally {
      setBusy(false);
    }
  };

  const importFile = (file?: File) => {
    if (!file) return;
    file
      .text()
      .then((text) => {
        const parsed = JSON.parse(text) as Partial<SiteContent> & { products?: unknown };
        // Compatibilidad con respaldos antiguos del menú ({ exportedAt, products })
        onImport(normalizeContent({ ...content, ...parsed } as SiteContent));
        toast.success('Respaldo importado al borrador. Revisa y publica.');
      })
      .catch(() => toast.error('El archivo no es un respaldo válido'));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <Card title="Usuario y contraseña">
        <form onSubmit={changeCredentials} className="space-y-4">
          <TextField label="Usuario" value={username} onChange={setUsername} />
          <TextField label="Nueva contraseña" type="password" value={password} onChange={setPassword} />
          <TextField label="Repetir contraseña" type="password" value={password2} onChange={setPassword2} />
          <button
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-ocean-500 px-4 py-2 text-sm font-medium text-white hover:bg-ocean-600 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Guardar credenciales
          </button>
        </form>
      </Card>

      <Card title="Respaldo">
        <p className="text-sm text-ocean-600">
          Descarga una copia de todo el contenido (textos, categorías y productos) o restaura una anterior.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadJson(content, `respaldo-sitio-${new Date().toISOString().slice(0, 10)}.json`)}
            className="inline-flex items-center gap-2 rounded-xl border border-ocean-200 px-3 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
          >
            <Download className="h-4 w-4" /> Descargar respaldo
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-ocean-200 px-3 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
          >
            <FileUp className="h-4 w-4" /> Importar respaldo
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('¿Reemplazar el borrador por el contenido original del sitio?')) onResetDefaults();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <RotateCcw className="h-4 w-4" /> Restaurar contenido original
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            importFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </Card>

      <Card title="Repositorio">
        <p className="text-sm text-ocean-600">
          Los cambios se guardan en{' '}
          <a
            className="underline"
            href={`https://github.com/${session.repo.owner}/${session.repo.repo}`}
            target="_blank"
            rel="noreferrer"
          >
            {session.repo.owner}/{session.repo.repo}
          </a>{' '}
          (rama {session.repo.branch}). Cada publicación crea un commit y GitHub Pages actualiza el sitio en 1–2
          minutos.
        </p>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor principal                                                    */
/* ------------------------------------------------------------------ */

type Tab = 'productos' | 'categorias' | 'textos' | 'galeria' | 'cuenta';

const TABS: { id: Tab; label: string; icon: typeof Type }[] = [
  { id: 'productos', label: 'Productos', icon: UtensilsCrossed },
  { id: 'categorias', label: 'Categorías', icon: Tags },
  { id: 'textos', label: 'Textos', icon: Type },
  { id: 'galeria', label: 'Galería', icon: ImageIcon },
  { id: 'cuenta', label: 'Cuenta', icon: LayoutList },
];

function Editor({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const client = useMemo(() => new GitHubClient(session.token, session.repo), [session]);
  const [published, setPublished] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<Tab>('productos');
  const [publishing, setPublishing] = useState(false);
  const [deployUrl, setDeployUrl] = useState<string | null>(null);

  // Cargar contenido publicado (desde GitHub, la fuente de verdad) y el borrador local si existe.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let remote: SiteContent;
      try {
        const text = await client.readText(CONTENT_PATH);
        remote = text ? normalizeContent(JSON.parse(text)) : ((await fetchPublishedContent()) ?? defaultContent);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'No se pudo leer el contenido desde GitHub');
        remote = (await fetchPublishedContent().catch(() => null)) ?? defaultContent;
      }
      if (cancelled) return;
      setPublished(remote);
      try {
        const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (saved) {
          setDraft(normalizeContent(JSON.parse(saved)));
          toast.info('Se recuperó un borrador sin publicar');
          return;
        }
      } catch {
        // borrador corrupto: se ignora
      }
      setDraft(remote);
    })();
    return () => {
      cancelled = true;
    };
  }, [client]);

  const isDirty = useMemo(
    () => !!draft && !!published && JSON.stringify(draft) !== JSON.stringify(published),
    [draft, published]
  );

  // Guardar borrador localmente para no perder trabajo.
  useEffect(() => {
    if (!draft || !published) return;
    const id = window.setTimeout(() => {
      try {
        if (isDirty) localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
        else localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        toast.warning('El borrador es muy grande para guardarse localmente. Publica pronto para no perderlo.');
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [draft, published, isDirty]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (isDirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const publish = useCallback(async () => {
    if (!draft) return;
    setPublishing(true);
    try {
      const result = await publishContent(client, draft, session.username);
      setPublished(result);
      setDraft(result);
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      toast.success('¡Publicado! El sitio se actualizará en 1–2 minutos.');
      window.setTimeout(async () => {
        const status = await client.latestDeployStatus();
        if (status) setDeployUrl(status.url);
      }, 5000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo publicar');
    } finally {
      setPublishing(false);
    }
  }, [client, draft, session.username]);

  const discard = () => {
    if (!published) return;
    if (!window.confirm('¿Descartar todos los cambios sin publicar?')) return;
    setDraft(published);
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  };

  if (!draft || !published) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ocean-700 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" /> Cargando contenido…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ocean-50/40">
      <header className="sticky top-0 z-40 border-b border-ocean-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-3 mr-auto">
            <img src={`${SITE_URL}logo-kihnally.png`} alt="" className="h-10" />
            <div>
              <p className="font-display font-semibold text-ocean-900 leading-tight">Panel de administración</p>
              <p className="text-xs text-ocean-500">
                {isDirty ? (
                  <span className="text-amber-600 font-medium">● Cambios sin publicar</span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-600" /> Todo publicado
                    {published.updatedAt
                      ? ` · ${new Date(published.updatedAt).toLocaleString('es-CL', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}`
                      : ''}
                  </span>
                )}
              </p>
            </div>
          </div>
          <a
            href={`${SITE_URL}?preview=1#menu`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-ocean-200 px-3 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
          >
            <Eye className="h-4 w-4" /> Vista previa
          </a>
          {isDirty ? (
            <button
              type="button"
              onClick={discard}
              className="rounded-xl border border-ocean-200 px-3 py-2 text-sm text-ocean-700 hover:bg-ocean-50"
            >
              Descartar
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void publish()}
            disabled={!isDirty || publishing}
            className="inline-flex items-center gap-2 rounded-xl bg-ocean-500 px-4 py-2 text-sm font-semibold text-white shadow-ocean hover:bg-ocean-600 disabled:opacity-50 disabled:shadow-none"
          >
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Publicar
          </button>
          <button
            type="button"
            onClick={onLogout}
            title="Cerrar sesión"
            className="rounded-xl border border-ocean-200 p-2 text-ocean-600 hover:bg-ocean-50"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                tab === id
                  ? 'border-ocean-500 text-ocean-900'
                  : 'border-transparent text-ocean-500 hover:text-ocean-800'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </header>

      {deployUrl ? (
        <div className="mx-auto max-w-7xl px-4 pt-4">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800">
            <CheckCircle2 className="h-4 w-4" /> Publicado. GitHub está actualizando el sitio.
            <a href={deployUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">
              Ver progreso <ExternalLink className="h-3 w-3" />
            </a>
            <button type="button" className="ml-auto text-green-700" onClick={() => setDeployUrl(null)}>
              Cerrar
            </button>
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-7xl px-4 py-6">
        {tab === 'productos' ? <ProductsEditor content={draft} onChange={setDraft} /> : null}
        {tab === 'categorias' ? <CategoriesEditor content={draft} onChange={setDraft} /> : null}
        {tab === 'textos' ? <TextsEditor content={draft} onChange={setDraft} /> : null}
        {tab === 'galeria' ? <GalleryEditor content={draft} onChange={setDraft} /> : null}
        {tab === 'cuenta' ? (
          <AccountPanel
            session={session}
            content={draft}
            onImport={setDraft}
            onResetDefaults={() => setDraft({ ...defaultContent, updatedAt: published.updatedAt })}
          />
        ) : null}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Entrada                                                             */
/* ------------------------------------------------------------------ */

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [config, setConfig] = useState<AdminConfig | null | undefined>(undefined);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    document.title = 'Administración · Espacio Kihnally';
    if (!session) void loadAdminConfig().then(setConfig);
  }, [session]);

  const startSession = (next: Session) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setResetting(false);
    setSession(next);
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    setConfig(undefined);
  };

  if (session) return <Editor session={session} onLogout={logout} />;
  if (config === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ocean-700 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" /> Cargando…
      </div>
    );
  }
  if (!config || resetting) return <SetupScreen onDone={startSession} isReset={resetting} />;
  return (
    <LoginScreen
      config={config}
      onLogin={startSession}
      onReset={() => {
        if (
          window.confirm(
            'Para restablecer la contraseña necesitas generar un token nuevo en GitHub (solo el dueño del repositorio puede hacerlo). ¿Continuar?'
          )
        ) {
          setResetting(true);
        }
      }}
    />
  );
}

