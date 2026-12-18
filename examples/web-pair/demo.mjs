import './humanorigin-pair-check.mjs';
import { checkPair } from './verify-pair.mjs';

const labels = {
  fr: {
    heading: 'Est-ce le bon fichier ?',
    lead: 'Avant de le partager, comparez le fichier enregistré à l’empreinte déclarée dans sa preuve HumanOrigin.',
    'sample-title': 'Essai avec deux copies fictives',
    brief: 'Le rendez-vous était fixé à 09:00. Quelle copie correspond à l’original ?',
    limits: 'Une empreinte concordante ne valide ni une signature ni une identité. N’importe qui peut écrire une empreinte correspondante.',
    developers: 'Guide d’intégration', local: 'Cet exercice fonctionne sur votre appareil.',
    COMPARE_IN_VERIFY: 'L’empreinte correspond. Cet exemple fictif n’a pas de signature valide.',
    DIFFERENT_BYTES: 'Un seul chiffre a changé. L’empreinte est différente.',
    CHECKING: 'Comparaison en cours…', error: 'Ouvrez cette page en HTTPS ou sur localhost.'
  },
  en: {
    heading: 'Is this the right file?',
    lead: 'Compare your saved file with the fingerprint in its HumanOrigin Record before sharing.',
    'sample-title': 'Try a fictional example',
    brief: 'The appointment was set for 09:00. Which copy matches the original?',
    limits: 'Matching bytes alone cannot identify the author or validate a signature. Anyone can write a matching fingerprint.',
    developers: 'Integration guide', local: 'The example runs on this device.',
    COMPARE_IN_VERIFY: 'The fingerprint matches. This fictional example has no valid signature.',
    DIFFERENT_BYTES: 'One digit changed. The fingerprint is different.',
    CHECKING: 'Comparing…', error: 'Open this page over HTTPS or on localhost.'
  }
};

const byId = id => document.getElementById(id);
const result = byId('sample-result');
let lang;
function show(code) {
  result.dataset.code = code;
  result.textContent = code ? labels[lang][code] || labels[lang].error : '';
}
function switchTo(locale) {
  lang = /^fr(?:-|$)/i.test(locale) ? 'fr' : 'en';
  document.documentElement.lang = lang;
  document.title = 'HumanOrigin · ' + labels[lang].heading;
  document.querySelector('nav').setAttribute('aria-label', lang === 'fr' ? 'Langue' : 'Language');
  document.querySelector('humanorigin-pair-check').lang = lang;
  for (const id of ['fr','en']) byId(id).setAttribute('aria-pressed',String(lang === id));
  for (const [id,label] of Object.entries(labels[lang])) {
    if (byId(id)) byId(id).textContent = label;
  }
  show(result.dataset.code || '');
}
for (const id of ['fr','en']) byId(id).onclick = () => switchTo(id);
switchTo(new URLSearchParams(location.search).get('lang') || navigator.language);

// Both sample files and these incomplete, deliberately unsigned fields stay in memory.
const metadata = new Blob([JSON.stringify({
  schema:'ho-evidence/1.0', process_evidence:{ adapter:'vscode-text-document' },
  artifact:{ size_bytes:5, sha256:'25aeadb0f215fe7bf84a0a4cefc1c3029fc30b65dede33d00f55f9d9fad27cca' },
  signature:{ signature_b64:'fictional-example-not-a-signature' }
})]);
let sampleRevision = 0;
const buttons = [byId('sample-match'), byId('sample-change')];
for (const button of buttons) button.onclick = async () => {
  const revision = ++sampleRevision;
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
  show('CHECKING');
  const {code} = await checkPair(new Blob([button.textContent]), metadata, lang);
  if (revision === sampleRevision) show(code);
};
