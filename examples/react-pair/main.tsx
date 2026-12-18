import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { checkPair } from '../web-pair/verify-pair.mjs';
import { PairCheck, type PairStatus } from './PairCheck.ts';
import { sampleRecord } from './sample.ts';

const copy = {
  fr: {
    title: 'Une invitation, deux horaires',
    prompt: 'L’invitation d’origine indique 09:00. Choisissez une heure pour tester la comparaison locale.',
    match: 'L’empreinte correspond. L’exemple fictif ne porte aucune signature valide.',
    different: 'Un seul chiffre a changé. L’empreinte est différente.',
    pending: 'Comparaison en cours…', language: 'Langue', code: 'État transmis à React',
    note: 'Une correspondance ne prouve ni l’identité de l’auteur ni le mode de création.',
    reset: 'Réinitialiser le formulaire', sample: 'Essai sans fichier personnel'
  },
  en: {
    title: 'One invitation, two times',
    prompt: 'The original invitation says 09:00. Pick a time to try a local comparison.',
    match: 'The fingerprint matches. This fictional example has no valid signature.',
    different: 'One digit changed. The fingerprint is different.',
    pending: 'Comparing…', language: 'Language', code: 'Status shared with React',
    note: 'A match cannot establish who created the file or how they made it.',
    reset: 'Reset form', sample: 'Try without personal files'
  }
};
type Language = keyof typeof copy;

function App() {
  const [lang, setLang] = useState<Language>(() => {
    const locale = new URLSearchParams(location.search).get('lang') || navigator.language;
    return /^fr(-|$)/i.test(locale) ? 'fr' : 'en';
  });
  const t = copy[lang];
  const [status, setStatus] = useState<PairStatus>('NEED_PAIR');
  const [sample, setSample] = useState<{ selected: string; text: string }>();
  const request = useRef(0);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = 'HumanOrigin · ' + t.title;
  }, [lang, t]);

  async function compare(selected: string) {
    const id = ++request.current;
    setSample({ selected, text: t.pending });
    const result = await checkPair(new Blob([selected]), sampleRecord, lang);
    if (id !== request.current) return;
    const text = result.code === 'COMPARE_IN_VERIFY' ? t.match
      : result.code === 'DIFFERENT_BYTES' ? t.different : result.message;
    setSample({ selected, text });
  }

  return <main>
    <header>
      <strong>HumanOrigin · React</strong>
      <nav aria-label={t.language}>
        {(['fr', 'en'] as const).map(locale => <button key={locale} lang={locale}
          aria-pressed={lang === locale}
          onClick={() => {
            ++request.current;
            setSample(undefined);
            setLang(locale);
          }}>{locale.toUpperCase()}</button>)}
      </nav>
    </header>
    <h1>{t.title}</h1>
    <section className="trial" aria-label={t.sample}>
      <p>{t.prompt}</p>
      {['09:00', '08:00'].map(time => <button key={time} onClick={() => void compare(time)}
        aria-pressed={sample?.selected === time}>{time}</button>)}
      <p role="status">{sample?.text}</p>
    </section>
    <form onSubmit={event => event.preventDefault()}>
      <PairCheck lang={lang} onStatus={setStatus} />
      <div className="developer">
        <p>{t.code} <code>{status}</code></p>
        <button type="reset">{t.reset}</button>
      </div>
    </form>
    <p>{t.note}</p>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
