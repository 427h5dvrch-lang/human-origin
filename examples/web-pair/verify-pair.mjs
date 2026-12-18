// Match the selected document against the digest declared in a VS Code Record.
// A matching digest does not validate the signature, claims or author.
const texts = {
  en: {
    NEED_PAIR: 'Choose the saved document and its HumanOrigin Record.',
    TOO_LARGE: 'This example accepts documents up to 16 MiB and Records up to 4 MiB.',
    BAD_RECORD: 'Choose a supported HumanOrigin Record from VS Code.',
    READ_ERROR: 'Could not read the files. Select both again.',
    NO_CRYPTO: 'Use a secure browser context or a recent Node.js version.',
    DIFFERENT_BYTES: 'The file differs from the size or digest declared in the Record. Check the original file.',
    COMPARE_IN_VERIFY: 'The file matches the declared digest. The signature was not checked. Open Verify and select both files together.'
  },
  fr: {
    NEED_PAIR: 'Sélectionnez le document enregistré et sa preuve HumanOrigin.',
    TOO_LARGE: 'Cet exemple accepte un document de 16 Mio et une preuve de 4 Mio au maximum.',
    BAD_RECORD: 'Sélectionnez une preuve HumanOrigin compatible issue de VS Code.',
    READ_ERROR: 'Lecture impossible. Sélectionnez de nouveau les deux fichiers.',
    NO_CRYPTO: 'Utilisez un navigateur en contexte sécurisé ou une version récente de Node.js.',
    DIFFERENT_BYTES: 'La taille ou l’empreinte du fichier diffère de celle déclarée dans la preuve. Retrouvez le fichier d’origine.',
    COMPARE_IN_VERIFY: 'Le fichier correspond à l’empreinte déclarée. La signature n’a pas été vérifiée. Ouvrez Verify et sélectionnez les deux fichiers ensemble.'
  }
};

/** document and record must be File or Blob objects. No file is sent or saved. */
export async function checkPair(document, record, locale = 'en') {
  const copy = /^fr(?:-|$)/i.test(locale) ? texts.fr : texts.en;
  const result = code => ({
    code,
    message: copy[code],
    url: code === 'COMPARE_IN_VERIFY' ? 'https://verify.humanorigin.io/' : null
  });
  if (!(document instanceof Blob) || !(record instanceof Blob)) return result('NEED_PAIR');
  if (document.size > 16 * 1024 * 1024 || record.size > 4 * 1024 * 1024) return result('TOO_LARGE');
  if (!globalThis.crypto?.subtle) return result('NO_CRYPTO');

  let data;
  try { data = await record.arrayBuffer(); }
  catch { return result('READ_ERROR'); }

  let parsed;
  try { parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data)); }
  catch { return result('BAD_RECORD'); }

  const artifact = parsed?.artifact;
  if (parsed?.schema !== 'ho-evidence/1.0' ||
      parsed.process_evidence?.adapter !== 'vscode-text-document' ||
      typeof parsed.signature?.signature_b64 !== 'string' || !parsed.signature.signature_b64.trim() ||
      typeof artifact?.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(artifact.sha256) ||
      !Number.isSafeInteger(artifact.size_bytes) || artifact.size_bytes < 0) {
    return result('BAD_RECORD');
  }
  if (document.size !== artifact.size_bytes) return result('DIFFERENT_BYTES');

  try {
    const hash = await globalThis.crypto.subtle.digest('SHA-256', await document.arrayBuffer());
    const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
    return result(hex === artifact.sha256.toLowerCase() ? 'COMPARE_IN_VERIFY' : 'DIFFERENT_BYTES');
  } catch {
    return result('READ_ERROR');
  }
}
