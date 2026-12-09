/**
 * El token de GitHub se guarda cifrado (AES-GCM) en public/admin-config.json.
 * La clave se deriva de usuario + contraseña con PBKDF2, así que solo quien
 * conoce la contraseña puede descifrarlo y publicar cambios.
 */

export interface AdminConfig {
  version: 1;
  username: string;
  salt: string;
  iv: string;
  iterations: number;
  encryptedToken: string;
  repo: RepoInfo;
}

export interface RepoInfo {
  owner: string;
  repo: string;
  branch: string;
}

const PBKDF2_ITERATIONS = 310_000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toBase64 = (bytes: Uint8Array) => {
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
};

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

const deriveKey = async (username: string, password: string, salt: Uint8Array, iterations: number) => {
  const material = await crypto.subtle.importKey(
    'raw',
    encoder.encode(`${username.trim().toLowerCase()}:${password}`),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
};

export async function createAdminConfig(
  username: string,
  password: string,
  token: string,
  repo: RepoInfo
): Promise<AdminConfig> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(username, password, salt, PBKDF2_ITERATIONS);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(token));
  return {
    version: 1,
    username: username.trim(),
    salt: toBase64(salt),
    iv: toBase64(iv),
    iterations: PBKDF2_ITERATIONS,
    encryptedToken: toBase64(new Uint8Array(cipher)),
    repo,
  };
}

/** Devuelve el token si usuario y contraseña son correctos; si no, null. */
export async function unlockAdminConfig(
  config: AdminConfig,
  username: string,
  password: string
): Promise<string | null> {
  if (username.trim().toLowerCase() !== config.username.trim().toLowerCase()) return null;
  try {
    const key = await deriveKey(username, password, fromBase64(config.salt), config.iterations);
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(config.iv) },
      key,
      fromBase64(config.encryptedToken)
    );
    return decoder.decode(plain);
  } catch {
    return null;
  }
}

export const bytesToBase64 = toBase64;
export const utf8ToBase64 = (text: string) => toBase64(encoder.encode(text));
