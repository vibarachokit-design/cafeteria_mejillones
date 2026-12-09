import type { RepoInfo } from './crypto';

const API = 'https://api.github.com';

export class GitHubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const friendlyError = (status: number, body: string) => {
  if (status === 401) return 'El token de GitHub no es válido o expiró. Reconfigura el acceso con un token nuevo.';
  if (status === 403) return 'El token no tiene permiso de escritura (Contents: Read and write) sobre el repositorio.';
  if (status === 404) return 'No se encontró el repositorio o el token no tiene acceso a él.';
  if (status === 409 || status === 422) return 'El repositorio cambió mientras publicabas. Intenta nuevamente.';
  try {
    const parsed = JSON.parse(body) as { message?: string };
    if (parsed.message) return `GitHub: ${parsed.message}`;
  } catch {
    // cuerpo no JSON
  }
  return `GitHub respondió con error ${status}.`;
};

export class GitHubClient {
  private token: string;
  readonly repo: RepoInfo;

  constructor(token: string, repo: RepoInfo) {
    this.token = token;
    this.repo = repo;
  }

  private get base() {
    return `${API}/repos/${this.repo.owner}/${this.repo.repo}`;
  }

  private async request<T>(path: string, init: RequestInit = {}, accept = 'application/vnd.github+json'): Promise<T> {
    const response = await fetch(`${this.base}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        Accept: accept,
        Authorization: `Bearer ${this.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
    if (!response.ok) {
      const body = await response.text();
      throw new GitHubError(response.status, friendlyError(response.status, body));
    }
    if (accept.includes('raw')) return (await response.text()) as T;
    return (await response.json()) as T;
  }

  /** Verifica que el token puede escribir en el repositorio. */
  async checkAccess() {
    const info = await this.request<{ permissions?: { push?: boolean }; default_branch: string }>('');
    if (!info.permissions?.push) {
      throw new GitHubError(403, friendlyError(403, ''));
    }
    return info;
  }

  /** Lee un archivo de texto del repositorio (null si no existe). */
  async readText(path: string): Promise<string | null> {
    try {
      return await this.request<string>(
        `/contents/${path}?ref=${encodeURIComponent(this.repo.branch)}`,
        {},
        'application/vnd.github.raw+json'
      );
    } catch (error) {
      if (error instanceof GitHubError && error.status === 404) return null;
      throw error;
    }
  }

  /**
   * Crea un único commit con varios archivos (contenido en base64).
   * Un solo commit = un solo despliegue de GitHub Pages.
   */
  async commitFiles(files: { path: string; base64: string }[], message: string, attempt = 0): Promise<string> {
    const branch = encodeURIComponent(this.repo.branch);
    const ref = await this.request<{ object: { sha: string } }>(`/git/ref/heads/${branch}`);
    const parentSha = ref.object.sha;
    const parent = await this.request<{ tree: { sha: string } }>(`/git/commits/${parentSha}`);

    const tree = [];
    for (const file of files) {
      const blob = await this.request<{ sha: string }>('/git/blobs', {
        method: 'POST',
        body: JSON.stringify({ content: file.base64, encoding: 'base64' }),
      });
      tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
    }

    const newTree = await this.request<{ sha: string }>('/git/trees', {
      method: 'POST',
      body: JSON.stringify({ base_tree: parent.tree.sha, tree }),
    });
    const commit = await this.request<{ sha: string }>('/git/commits', {
      method: 'POST',
      body: JSON.stringify({ message, tree: newTree.sha, parents: [parentSha] }),
    });

    try {
      await this.request(`/git/refs/heads/${branch}`, {
        method: 'PATCH',
        body: JSON.stringify({ sha: commit.sha, force: false }),
      });
    } catch (error) {
      // Otro commit entró entre medio: se reintenta sobre la versión más nueva.
      if (error instanceof GitHubError && error.status === 422 && attempt < 2) {
        return this.commitFiles(files, message, attempt + 1);
      }
      throw error;
    }
    return commit.sha;
  }

  /** Estado del último despliegue de GitHub Pages (Actions), si es accesible. */
  async latestDeployStatus(): Promise<{ status: string; conclusion: string | null; url: string } | null> {
    try {
      const runs = await this.request<{
        workflow_runs: { status: string; conclusion: string | null; html_url: string }[];
      }>(`/actions/runs?branch=${encodeURIComponent(this.repo.branch)}&per_page=1`);
      const run = runs.workflow_runs[0];
      return run ? { status: run.status, conclusion: run.conclusion, url: run.html_url } : null;
    } catch {
      return null;
    }
  }
}

/** Deduce owner/repo desde la URL de GitHub Pages (usuario.github.io/repo/). */
export const guessRepoFromLocation = (): RepoInfo => {
  const host = window.location.hostname;
  const owner = host.endsWith('.github.io') ? host.replace('.github.io', '') : '';
  const repo = window.location.pathname.split('/').filter(Boolean)[0] ?? '';
  return {
    owner: owner || 'vibarachokit-design',
    repo: repo || 'cafeteria_mejillones',
    branch: 'main',
  };
};
