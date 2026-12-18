import { checkPair } from './verify-pair.mjs';

const words = {
  en: {
    title: 'Compare two files', document: 'Saved file', record: 'Record from VS Code',
    fileHint: 'Original file · up to 16 MiB', recordHint: 'JSON · up to 4 MiB',
    choose: 'Choose', change: 'Change', reset: 'Clear files', verify: 'Open Verify ↗',
    privacy: 'Selecting both files starts a local comparison. This component sends neither file.',
    NEED_PAIR: 'Choose the saved file and the matching Record.',
    NEED_RECORD: 'Now choose the Record from VS Code.',
    NEED_DOCUMENT: 'Now choose the saved file.',
    CHECKING: 'Comparing the file with the declared fingerprint…',
    TOO_LARGE: 'Choose a file up to 16 MiB and a Record up to 4 MiB.',
    BAD_RECORD: 'Choose the original JSON Record exported by HumanOrigin for VS Code.',
    READ_ERROR: 'Could not read the selection. Clear the files and try again.',
    NO_CRYPTO: 'Open this page over HTTPS or on localhost to compare files.',
    DIFFERENT_BYTES: 'The file differs from the size or fingerprint declared in the Record. Try the original file.',
    COMPARE_IN_VERIFY: 'The file matches the declared fingerprint. The signature was not checked. Open Verify and select both files again.'
  },
  fr: {
    title: 'Comparer deux fichiers', document: 'Fichier enregistré', record: 'Preuve de VS Code',
    fileHint: 'Fichier original · 16 Mio maximum', recordHint: 'JSON · 4 Mio maximum',
    choose: 'Choisir', change: 'Changer', reset: 'Effacer la sélection', verify: 'Ouvrir Verify ↗',
    privacy: 'La sélection des deux fichiers lance une comparaison locale. Ce composant ne les transmet pas.',
    NEED_PAIR: 'Choisissez le fichier enregistré et sa preuve.',
    NEED_RECORD: 'Choisissez ensuite la preuve issue de VS Code.',
    NEED_DOCUMENT: 'Choisissez ensuite le fichier enregistré.',
    CHECKING: 'Comparaison du fichier avec l’empreinte déclarée…',
    TOO_LARGE: 'Limitez le fichier à 16 Mio et sa preuve à 4 Mio.',
    BAD_RECORD: 'Choisissez la preuve JSON originale exportée par HumanOrigin pour VS Code.',
    READ_ERROR: 'Lecture impossible. Effacez la sélection et recommencez.',
    NO_CRYPTO: 'Ouvrez cette page en HTTPS ou sur localhost pour comparer les fichiers.',
    DIFFERENT_BYTES: 'La taille ou l’empreinte du fichier diffère de celle déclarée dans la preuve. Essayez le fichier original.',
    COMPARE_IN_VERIFY: 'L’empreinte correspond. La signature n’a pas été vérifiée. Ouvrez Verify et sélectionnez à nouveau les deux fichiers.'
  }
};

// File reads cannot always be aborted. Only the newest selection may update the view.
export function createPairSession(update) {
  let revision = 0;
  return async (file, record) => {
    const current = ++revision;
    if (!file || !record) return update('NEED_PAIR');
    update('CHECKING');
    if (current !== revision) return;
    let code;
    try { ({ code } = await checkPair(file, record)); }
    catch { code = 'READ_ERROR'; }
    if (current === revision) update(code);
  };
}

const css = `
:host {display:block;min-width:0;color-scheme:light}
* {box-sizing:border-box}
[hidden] {display:none!important}
section {font:normal 16px/1.48 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;
  color:#182f4b;background:white;border:1px solid #d5dce5;border-radius:20px;
  padding:clamp(16px,4vw,28px);overflow-wrap:anywhere;container-type:inline-size}
.top, .row, .actions {display:flex;align-items:center;justify-content:space-between;gap:12px}
.top {flex-wrap:wrap;gap:4px 12px}
h2,p {margin:0}
h2 {font-weight:600;line-height:1.3;font-size:19px;color:#012454;letter-spacing:-.4px}
#privacy {font-size:14px;color:#526174;line-height:1.55;margin:6px 0 18px}
.row {padding:15px 0;border-top:1px solid #e0e5ec;position:relative;cursor:pointer}
.label {flex:1;min-width:0;font-size:15px;font-weight:650}
bdi {display:block;font-size:13px;font-weight:400;color:#516378;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
input {position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;margin:0}
.pick,#verify {display:inline-flex;align-items:center;justify-content:center;min-height:44px;
  padding:8px 16px;border:1px solid #aebed3;border-radius:999px;color:#012454;font-size:14px;font-weight:650}
.row:hover .pick {background:#e7eff8}
.row:focus-within .pick,button:focus-visible,a:focus-visible {outline:3px solid #1267b2;outline-offset:3px}
#status {padding:14px 16px;font-size:15px;color:#78300b;background:#fff0df;border-radius:12px}
#status[data-code=NEED_PAIR],#status[data-code=CHECKING] {color:#274966;background:#eef3f8}
#status[data-code=COMPARE_IN_VERIFY] {color:#124f50;background:#e4f3f0}
button {border:none;background:none;cursor:pointer;color:#274f7b;text-decoration:underline;
  text-underline-offset:3px;padding:4px 0;font:inherit;font-size:14px;min-height:44px}
button:disabled {color:#657387;text-decoration:none;cursor:default}
#verify {text-decoration:none;background:#012454;color:white;margin-top:16px;border-color:#012454}
#verify:hover {text-decoration:underline}
@container (max-width:320px) {
  .row {gap:8px;align-items:flex-start;flex-direction:column}
  .label {width:100%;flex:auto}
  .pick,#verify {width:100%}
}
@media (forced-colors:active) { .row:focus-within .pick {outline:3px solid Highlight} }
`;

const elementName = 'humanorigin-pair-check';
if (globalThis.customElements && !customElements.get(elementName)) {
  class HumanOriginPairCheck extends HTMLElement {
    static observedAttributes = ['lang'];
    #code = 'NEED_PAIR';
    #inputs = {};
    #form;
    #read = createPairSession(code => {
      this.#code = code;
      this.#render();
      if (this.isConnected) this.dispatchEvent(new CustomEvent('humanorigin-pair', {
        bubbles: true, composed: true, detail: Object.freeze({ code })
      }));
    });

    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      const element = (tag, id, parent, attrs = {}) => {
        const node = document.createElement(tag);
        node.id = id;
        for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
        parent.append(node);
        return node;
      };
      if ('adoptedStyleSheets' in root && globalThis.CSSStyleSheet?.prototype.replaceSync) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        root.adoptedStyleSheets = [sheet];
      } else {
        element('style', 'style', root).textContent = css;
      }
      const section = element('section', 'panel', root, { 'aria-labelledby': 'title' });
      const top = element('div', 'top', section, { class: 'top' });
      element('h2','title',top);
      element('button','reset',top,{ type:'button' }).addEventListener('click', () => {
        this.reset();
        this.#inputs.document.focus();
      });
      element('p','privacy',section);
      for (const id of ['document', 'record']) {
        const row = element('label', id+'Row', section, { class: 'row', for: id });
        const label = element('span', id+'Label', row, { class: 'label' });
        element('span', id+'Title', label);
        element('bdi', id+'Hint', label);
        element('span', id+'Action', row, { class: 'pick', 'aria-hidden': 'true' });
        const input = element('input', id, row, {
          type: 'file', 'aria-labelledby': id+'Title', 'aria-describedby': id+'Hint privacy'
        });
        if (id === 'record') input.accept = '.json,application/json';
        this.#inputs[id] = input;
        input.addEventListener('change', () => this.#read(this.#one('document'), this.#one('record')));
      }
      element('p','status',section,{ role:'status', 'aria-live':'polite', 'aria-atomic':'true' });
      element('a','verify',section,{ rel:'noopener noreferrer', target:'_blank', hidden:'' });
    }

    connectedCallback() {
      this.#form = this.closest('form');
      this.#form?.addEventListener('reset',this.#resetForm);
      this.#render();
    }
    disconnectedCallback() {
      this.#form?.removeEventListener('reset',this.#resetForm);
      this.#form = null;
      this.reset();
    }
    #resetForm = () => this.reset();
    attributeChangedCallback() { if (this.isConnected) this.#render(); }
    #one(id) {
      const files = this.#inputs[id].files;
      return files.length === 1 ? files[0] : null;
    }
    reset() {
      for (const input of Object.values(this.#inputs)) input.value = '';
      this.#read(null, null);
    }
    get code() { return this.#code; }
    #render() {
      const get = id => this.shadowRoot.getElementById(id);
      const lang = /^fr(?:-|$)/i.test(this.closest('[lang]')?.lang || this.ownerDocument.documentElement.lang || navigator.language) ? 'fr' : 'en';
      const text = words[lang];
      get('panel').lang = lang;
      for (const id of ['title','privacy','reset','verify']) get(id).textContent = text[id];
      for (const id of ['document','record']) {
        const file = this.#one(id);
        get(id+'Title').textContent = text[id];
        get(id+'Hint').textContent = file?.name || text[id === 'document' ? 'fileHint' : 'recordHint'];
        get(id+'Action').textContent = file ? text.change : text.choose;
      }
      const doc = this.#one('document'), record = this.#one('record');
      get('reset').disabled = !doc && !record;
      const code = this.#code;
      get('status').dataset.code = code;
      get('status').textContent = code === 'NEED_PAIR' && doc ? text.NEED_RECORD
        : code === 'NEED_PAIR' && record ? text.NEED_DOCUMENT : text[code];
      const link = get('verify');
      link.hidden = code !== 'COMPARE_IN_VERIFY';
      if (link.hidden) link.removeAttribute('href');
      else link.href = 'https://verify.humanorigin.io/';
    }
  }
  customElements.define(elementName, HumanOriginPairCheck);
}
