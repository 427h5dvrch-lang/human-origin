# HumanOrigin • Local file comparison for the web

[Français](#français) · [English](#english) · [API](#api)

## Français

Avant la remise d’un fichier, aidez son destinataire à repérer une confusion entre deux versions. Ce composant compare le fichier sélectionné à la taille et à l’empreinte SHA-256 déclarées dans une preuve JSON de HumanOrigin pour VS Code. Il fonctionne aussi à l’intérieur d’un formulaire existant.

**Toute personne peut écrire une empreinte correspondante.** La comparaison ne valide ni signature, ni identité, ni méthode de création. Elle ne doit jamais déclencher une autorisation, une approbation ou un envoi automatique. Pour approfondir le contrôle, ouvrez [Verify](https://verify.humanorigin.io/) puis sélectionnez les deux fichiers vous-même.

1. Placez `humanorigin-pair-check.mjs` et `verify-pair.mjs` côte à côte sur votre site HTTPS. Servez les modules avec le type MIME JavaScript.
2. Insérez les deux lignes suivantes, en adaptant le chemin. Les champs du composant ne font pas partie des données envoyées par votre formulaire.
3. Choisissez un document enregistré, puis sa preuve JSON. La comparaison démarre localement. Un changement de fichier écarte le résultat précédent.

~~~html
<script type="module" src="./humanorigin-pair-check.mjs"></script>
<humanorigin-pair-check lang="fr"></humanorigin-pair-check>
~~~

La démo inclut deux heures fictives à comparer sans fichier personnel ni preuve signée. Pour l’essayer, lancez le serveur ci-dessous dans ce dossier puis ouvrez [la démo en français](http://localhost:8000/?lang=fr). Utilisez un navigateur récent.

## English

Help recipients catch a wrong revision before handoff. This component compares a selected file with the size and SHA-256 fingerprint declared in a JSON Record from HumanOrigin for VS Code. You can embed it inside an existing form.

**Anyone can write a matching fingerprint.** The comparison cannot validate signatures, identity or how the file was created. Never use a match to grant access, approve a submission or send files automatically. For a separate verification, open [Verify](https://verify.humanorigin.io/) and select both files yourself.

1. Serve `humanorigin-pair-check.mjs` and `verify-pair.mjs` side by side over HTTPS with a JavaScript MIME type.
2. Add the following lines, adjusting the path. The component’s file inputs are excluded from your form submission.
3. Choose a saved file and a JSON Record. Comparison starts locally. Changing either selection invalidates the previous result.

~~~html
<script type="module" src="./humanorigin-pair-check.mjs"></script>
<humanorigin-pair-check lang="en"></humanorigin-pair-check>
~~~

Try two fictional appointment times without using personal files or signed evidence. Run the server below from this folder, then open the [English demo](http://localhost:8000/?lang=en) in a recent browser.

~~~sh
python3 -m http.server 8000 --bind 127.0.0.1
~~~

## API

~~~js
const widget = document.querySelector('humanorigin-pair-check');
widget.addEventListener('humanorigin-pair', event => {
  const { code } = event.detail;
  // Display only. Never grant access based on this code.
});
widget.lang = 'fr-CA';
widget.reset();
~~~

| API | Français | English |
| --- | --- | --- |
| `lang` | `fr` et ses variantes, anglais sinon. | French for `fr` and its variants, English otherwise. |
| `.code` | Dernier état de cette instance. | Current state of this instance. |
| `.reset()` | Efface les deux sélections et invalide le calcul. Idem pour le formulaire parent. | Clears both selections and invalidates pending work. Resetting the parent form does the same. |
| `humanorigin-pair` | Événement propagé avec pour seul détail `{code}`. | Bubbling, composed event whose only detail is `{code}`. |
| `NEED_PAIR` · `CHECKING` | Sélection incomplète ou comparaison en cours. | Incomplete selection or comparison in progress. |
| `BAD_RECORD` · `READ_ERROR` | Preuve incompatible ou lecture impossible. | Unsupported Record or unreadable selection. |
| `TOO_LARGE` · `NO_CRYPTO` | Limite dépassée ou Web Crypto indisponible. | Size limit exceeded or Web Crypto unavailable. |
| `DIFFERENT_BYTES` | Taille ou empreinte différente. | Size or fingerprint differs. |
| `COMPARE_IN_VERIFY` | Empreinte concordante. Signature non vérifiée. | Fingerprint matches. Signature unchecked. |

**Limites / Limits** · 16 MiB per file, 4 MiB per Record. `ho-evidence/1.0` · `vscode-text-document`.

Le composant ne conserve ni ne transmet les fichiers. Le lien vers Verify s’ouvre uniquement sur demande, sans pièce jointe. Les autres scripts de la page peuvent accéder au DOM ouvert. Intégrez le composant sur une page de confiance sans outil de collecte de formulaires.

The component neither persists nor uploads files. Verify opens only on request, without attachments. Other page scripts can access its open shadow DOM. Embed it on trusted pages without form capture tools.

**Tests locaux / Local tests** · Node.js 24

~~~sh
node --test verify-pair.test.mjs pair-session.test.mjs
~~~

## Hors ligne · Offline

Ouvrez `HumanOrigin-Check.html` dans un navigateur récent pour essayer l’exemple fictif, puis tester une paire VS Code sur votre appareil. Le bouton Verify ouvre le site séparément. Vous devrez y choisir les deux fichiers vous-même.

Open `HumanOrigin-Check.html` in a recent browser to try the fictional example or compare a VS Code file and its Record locally. The Verify link opens a separate website where you choose both files again.

Reconstruction avec Node.js 24 · Rebuild with Node.js 24

~~~sh
node build.mjs
node --test *.test.mjs
~~~
