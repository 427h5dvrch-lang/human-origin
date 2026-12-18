import { checkPair } from '../web-pair/verify-pair.mjs';

// Intentionally limited to exact Dropbox content hosts. Never follow redirects.
const allowed = new Set([
  'dl.dropboxusercontent.com', 'dl-eu.dropboxusercontent.com',
  'dl-au.dropboxusercontent.com', 'dl-jp.dropboxusercontent.com',
  'dl-uk.dropboxusercontent.com'
]);
const maxFile = 16 * 1024 * 1024;
const maxRecord = 4 * 1024 * 1024;

const labels = {
  en: {
    NO_CHOOSER: 'Dropbox Chooser is unavailable. Use the local file picker.',
    CANCELLED: 'Selection cancelled. No comparison.',
    NEED_PAIR: 'Choose one document and one JSON Record. If both are JSON, use the local file picker.',
    TOO_LARGE: 'Maximum sizes are 16 MiB for the file and 4 MiB for the Record.',
    UNSUPPORTED_LINK: 'Unsupported download address. Use the local file picker.',
    READ_ERROR: 'Could not download the two original files. Select them again.',
    TIMEOUT: 'The request timed out. Select both files again.',
    NO_CRYPTO: 'Use a recent browser over HTTPS.'
  },
  fr: {
    NO_CHOOSER: 'Le sélecteur Dropbox est indisponible. Ouvrez les fichiers locaux.',
    CANCELLED: 'Sélection annulée. Aucune comparaison.',
    NEED_PAIR: 'Choisissez un document et une preuve JSON. Si les deux fichiers sont en JSON, ouvrez-les avec le sélecteur local.',
    TOO_LARGE: 'Les limites sont de 16 Mio pour le document et de 4 Mio pour la preuve.',
    UNSUPPORTED_LINK: 'Cette adresse de téléchargement est incompatible. Ouvrez les fichiers locaux.',
    READ_ERROR: 'Téléchargement des deux fichiers impossible. Sélectionnez-les à nouveau.',
    TIMEOUT: 'Le délai est dépassé. Sélectionnez de nouveau les deux fichiers.',
    NO_CRYPTO: 'Utilisez un navigateur récent en HTTPS.'
  }
};

function directAddress(value) {
  if (typeof value !== 'string' || /[\s\\#]/.test(value)) return null;
  const host = /^https:\/\/([a-z0-9.-]+)\//i.exec(value)?.[1]?.toLowerCase();
  if (!allowed.has(host)) return null;
  const url = new URL(value);
  return url.origin === 'https://' + host && url.pathname !== '/' ? url.href : null;
}

function selection(files) {
  if (!Array.isArray(files) || files.length !== 2) return 'NEED_PAIR';
  const picks = [];
  for (const f of files) {
    if (f?.isDir !== false || typeof f.id !== 'string' || !f.id.trim() ||
        typeof f.name !== 'string' || !f.name.trim() ||
        !Number.isSafeInteger(f.bytes) || f.bytes < 0) return 'NEED_PAIR';
    const record = /\.json$/i.test(f.name);
    if (f.bytes > (record ? maxRecord : maxFile)) return 'TOO_LARGE';
    const address = directAddress(f.link);
    if (!address) return 'UNSUPPORTED_LINK';
    picks.push({record, address, size: f.bytes});
  }
  if (files[0].id === files[1].id || picks[0].address === picks[1].address ||
      picks[0].record === picks[1].record) return 'NEED_PAIR';
  return picks[0].record ? picks : picks.reverse();
}

async function download({address, size}, signal) {
  signal.throwIfAborted();
  const response = await fetch(address, {
    method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store',
    redirect: 'error', referrerPolicy: 'no-referrer', signal
  });
  const length = response.headers.get('Content-Length');
  if (response.status !== 200 || response.redirected || response.url !== address ||
      !response.body || (length !== null && length !== String(size)) ||
      /^text\/html(?:;|$)/i.test(response.headers.get('Content-Type') || '')) {
    throw new Error('REJECTED_RESPONSE');
  }
  const bytes = new Uint8Array(size);
  const reader = response.body.getReader();
  let offset = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!(value instanceof Uint8Array) || offset + value.byteLength > size) {
        throw new Error('OVERSIZE');
      }
      bytes.set(value, offset);
      offset += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  if (offset !== size) throw new Error('TRUNCATED');
  return new Blob([bytes]);
}

/** Call inside a user click. Only a fixed comparison status leaves this function. */
export function chooseDropboxPair({locale = 'en', signal} = {}) {
  const language = /^fr(?:-|$)/i.test(locale) ? 'fr' : 'en';
  const status = code => ({code, message: labels[language][code], url: null});
  if (signal?.aborted) return Promise.resolve(status('CANCELLED'));
  if (!globalThis.crypto?.subtle) return Promise.resolve(status('NO_CRYPTO'));
  const chooser = globalThis.Dropbox;
  if (typeof chooser?.choose !== 'function') return Promise.resolve(status('NO_CHOOSER'));

  return new Promise(resolve => {
    const controller = new AbortController();
    let started = false, finished = false;
    const cancel = () => finish(status('CANCELLED'));
    const timeout = () => finish(status('TIMEOUT'));
    let timer = setTimeout(timeout, 120000);
    function finish(result) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
      controller.abort();
      resolve(result);
    }
    signal?.addEventListener('abort', cancel, {once:true});
    try {
      chooser.choose({
        linkType: 'direct', multiselect: true, folderselect: false, sizeLimit: maxFile,
        cancel: () => { if (!started) cancel(); },
        async success(files) {
          if (finished || started) return;
          started = true;
          clearTimeout(timer);
          timer = setTimeout(timeout, 30000);
          try {
            const pair = selection(files);
            if (typeof pair === 'string') return finish(status(pair));
            const record = await download(pair[0], controller.signal);
            const document = await download(pair[1], controller.signal);
            if (!finished) finish(await checkPair(document, record, language));
          } catch { finish(status('READ_ERROR')); }
        }
      });
    } catch { finish(status('NO_CHOOSER')); }
  });
}
