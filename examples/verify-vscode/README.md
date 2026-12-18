# HumanOrigin • Pair a VS Code file with its Record

[Français](#français) · [English](#english) · [Web example](#web)

## English

Add a local check to a submission form before someone hands off a saved text file and its [HumanOrigin for VS Code](../../README.md#visual-studio-code) Record. This catches a wrong revision even when two files have the same size. The example runs without dependencies. It sends nothing and never opens a page on its own.

**A match means the bytes agree with the digest declared in the JSON.** Anyone can write a matching digest. This example does not validate signatures or authenticate claims. Never use it to grant access, approve a submission or label a document as verified.

1. In VS Code, start an observation with your consent, edit the document, save it and finish the observation to obtain a Record.
2. Run the command below with the saved file and the corresponding JSON. Use Node.js 24 from this folder. You can run the included tests without installing the extension.
3. For an independent check, open [Verify](https://verify.humanorigin.io/) and select both files together. No account is needed. Read the verdict and its limitations. The result cannot establish authorship, absence of AI or the truth of the content.

~~~sh
node --test verify-pair.test.mjs
node check.mjs draft.txt draft.txt.humanorigin-record.json en
~~~

## Français

Ajoutez à un formulaire de remise un contrôle local du fichier texte enregistré et de la preuve JSON produite par [HumanOrigin pour VS Code](../../README.md#visual-studio-code). Ce contrôle repère une mauvaise version, même si les deux fichiers ont la même taille. L’exemple fonctionne sans dépendance, ne transmet rien et n’ouvre aucune page automatiquement.

**Une correspondance signifie que les octets concordent avec l’empreinte déclarée dans le JSON.** N’importe qui peut écrire une empreinte correspondante. Cet exemple ne valide ni la signature ni les déclarations. Ne l’utilisez jamais pour accorder un accès, approuver une remise ou marquer un document comme vérifié.

1. Dans VS Code, démarrez l’observation après avoir donné votre accord, modifiez le document, enregistrez-le et clôturez l’observation pour obtenir sa preuve.
2. Depuis ce dossier, utilisez Node.js 24 avec le fichier enregistré et son JSON. Les tests fonctionnent sans installer l’extension.
3. Pour un contrôle indépendant, ouvrez [Verify](https://verify.humanorigin.io/) et sélectionnez ensemble les deux fichiers. Aucun compte requis. Lisez le résultat et ses limites. Il ne prouve ni l’identité de l’auteur, ni l’absence d’IA, ni la véracité du contenu.

~~~sh
node --test verify-pair.test.mjs
node check.mjs brouillon.txt brouillon.txt.humanorigin-record.json fr
~~~

## Web

Use an HTTPS page or localhost. Handle the files locally and let the recipient open Verify.  
Utilisez une page HTTPS ou localhost. Traitez les fichiers localement et laissez le destinataire ouvrir Verify.

~~~html
<label>Document <input id="doc" type="file"></label>
<label>Record / Preuve <input id="proof" type="file" accept=".json"></label>
<p id="message" role="status"></p>
<a id="go" hidden target="_blank" rel="noopener noreferrer">Verify</a>
<script type="module">
  import { checkPair } from './verify-pair.mjs';
  const doc = document.querySelector('#doc');
  const proof = document.querySelector('#proof');
  const message = document.querySelector('#message');
  const go = document.querySelector('#go');
  let selection = 0;
  async function update() {
    const current = ++selection;
    go.hidden = true;
    go.removeAttribute('href');
    message.textContent = '';
    const result = await checkPair(doc.files[0], proof.files[0], navigator.language);
    if (current !== selection) return;
    message.textContent = result.message;
    if (result.url) {
      go.href = result.url;
      go.hidden = false;
    }
  }
  doc.addEventListener('change', update);
  proof.addEventListener('change', update);
</script>
~~~

| Code | English | Français |
|---|---|---|
| COMPARE_IN_VERIFY | Matching digest. Select both files again in Verify. | Empreinte concordante. Sélectionnez de nouveau les deux fichiers dans Verify. |
| DIFFERENT_BYTES | Check the revision. | Vérifiez la version. |
| NEED_PAIR / BAD_RECORD | Choose both files and a supported Record. | Sélectionnez les deux fichiers et une preuve compatible. |
| TOO_LARGE | Example limits of 16 MiB per document and 4 MiB per Record. | Limites de cet exemple de 16 Mio par document et 4 Mio par preuve. |
| READ_ERROR / NO_CRYPTO | Check file access and secure context. | Contrôlez les accès aux fichiers et le contexte sécurisé. |

The command exits with 0 for a matching digest, 1 for an incomplete or failed comparison and 2 for a file opening error. The test data contains no genuine signature.  
La commande renvoie 0 si l’empreinte concorde, 1 si la comparaison échoue ou reste incomplète et 2 si l’ouverture échoue. Les données de test ne contiennent aucune signature réelle.
