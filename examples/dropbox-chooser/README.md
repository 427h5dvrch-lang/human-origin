# Dropbox Chooser • Compare a document with its HumanOrigin Record

[Français](#français) · [Integration](#integration) · [Tests](#tests)

**Developer example, tested with a simulated Chooser and simulated downloads.** A live Dropbox account, the production SDK and actual file delivery still require testing. This is an independent example.

Choose one saved document and one HumanOrigin VS Code Record ending in `.json`. Order is irrelevant. The module downloads the two items from Dropbox into browser memory, then calls [checkPair](../web-pair/verify-pair.mjs). It compares the bytes with the declared size and SHA-256 digest. Anyone can supply a digest. **No signature, authorship or provenance is established by this check.** Never use the result to grant access, send files, or approve a submission.

Dropbox receives requests through its SDK and file hosts. This module does not upload the files or send their links to HumanOrigin. It returns a code, a localised message and, for a match, only the fixed Verify homepage URL. No automatic navigation. To check a signature separately, open [Verify](https://verify.humanorigin.io/) and select both original files yourself.

## Français

**Exemple développeur testé avec un sélecteur et des téléchargements simulés.** Il reste à essayer un vrai compte et le SDK de Dropbox sur un domaine enregistré.

Choisissez un document enregistré et une preuve HumanOrigin pour VS Code au format `.json`, dans n’importe quel ordre. Le navigateur lit les deux fichiers depuis Dropbox. Le module compare la taille et l’empreinte déclarées dans la preuve. Il ne valide ni la signature ni l’auteur. Une concordance ne doit jamais déclencher une autorisation, un envoi ou une validation automatique.

Le SDK et le téléchargement contactent Dropbox. Le module ne transmet ni fichier ni lien de téléchargement à HumanOrigin. Pour un contrôle séparé, ouvrez [Verify](https://verify.humanorigin.io/) puis sélectionnez les deux fichiers originaux. Si les deux fichiers sont en JSON ou si un lien est refusé, utilisez le [sélecteur de fichiers local](../web-pair/) après téléchargement manuel.

## Integration

1. Register a web app and its exact domain following the [Chooser instructions](https://docs.dropboxapi.com/dropbox-api/docs/pre-built-components/chooser). Use the app key for your front end. Never embed a secret or access token. [Chooser alone uses the Dropbox session](https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide). Check permissions separately before adding other APIs.
2. Serve `examples/dropbox-chooser/dropbox-pair.mjs` and `examples/web-pair/verify-pair.mjs` at their relative paths over HTTPS. On a dedicated test page in the Chooser directory, provide a button and a status area. Replace the placeholder with your app key after approval to load the Dropbox SDK. Place your own module in `example.mjs` alongside the adapter.
3. Start with a fictional document and its Record. Test the original, a one-byte edit, cancellation, and a refused download. Confirm that network traffic is confined to your page and Dropbox. Avoid analytics, third-party logging, URL capture, or service workers that persist these requests.

~~~html
<button type="button" id="pick">Choose two files from Dropbox</button>
<p role="status" id="status"></p>
<script id="dropboxjs" data-app-key="YOUR_PUBLIC_APP_KEY"
        src="https://www.dropbox.com/static/api/2/dropins.js"></script>
<script type="module" src="./example.mjs"></script>
~~~

~~~js
import { chooseDropboxPair } from './dropbox-pair.mjs';

const button = document.querySelector('#pick');
const status = document.querySelector('#status');
button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = 'Waiting for two files…';
  try {
    const { message } = await chooseDropboxPair({ locale: navigator.language });
    status.textContent = message;
  } catch {
    status.textContent = 'Comparison unavailable.';
  } finally {
    button.disabled = false;
  }
});
~~~

Call directly from a click so Dropbox can open its chooser. Pass an optional `AbortSignal` as `signal` to stop downloads or ignore late callbacks. This does not close an external popup. The module times out after two minutes for selection and thirty seconds for both downloads and comparison. French language tags use French. Others use English.

### Limits

- Maximum 16 MiB for the document and 4 MiB for its Record. Exactly one name must end in `.json`. A filename only selects the role. The Record structure must also pass the shared comparison checks.
- Dropbox documents a four-hour lifespan for direct links. Treat every link as sensitive. No arbitrary URL input, cookies on file requests, redirects, referrer, persistent storage, or link forwarding. The external SDK and browser diagnostics are outside this module's control.
- The [official Dropbox domains](https://help.dropbox.com/security/official-domains) include the five exact HTTPS content hosts allowed here. The example deliberately refuses all other hosts, even a legitimate alias. It also refuses partial downloads, HTML preview responses, size discrepancies, and redirects. A browser or Dropbox deployment that needs another host or redirect must use the [local comparison](../web-pair/) instead.
- Additional status codes include `CANCELLED`, `TIMEOUT`, `UNSUPPORTED_LINK`, and `NO_CHOOSER`. A failed fetch, expired link or inconsistent size gives `READ_ERROR`. A matching digest gives `COMPARE_IN_VERIFY`.

## Tests

From the repository root with Node.js 24, no account, downloads, or additional packages are needed.

~~~sh
node --test examples/dropbox-chooser/dropbox-pair.test.mjs
~~~
