# HumanOrigin for React

[English](#english) · [Français](#français) · [Web component](../web-pair/)

## English

Try a local file comparison in a React 19 form. The example uses TypeScript, a native web component and two fictional appointment times. No personal file or account is required.

From a checkout of this repository, with Node.js 24 and npm, run the commands below. Keep the adjacent `examples/web-pair` directory. Only the initial package installation needs npm registry access.

~~~sh
cd examples/react-pair
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm start
~~~

Open [the English demo](http://127.0.0.1:4178/?lang=en). Try **09:00**, then **08:00**. Changing one digit changes the fingerprint. The sample has no valid signature. To try the form, select a saved file and the matching JSON Record from [HumanOrigin for VS Code on Mac](https://marketplace.visualstudio.com/items?itemName=HumanOrigin.humanorigin-vscode). Change the file, switch languages or reset the form. Stop the local server with Ctrl+C.

**Scope** — The component compares the file size and SHA-256 digest with fields declared in the Record. Anyone can write a matching digest. It does not authenticate a signature, identify an author or rule out AI assistance. Never grant access, send files or approve a submission based on this status. For a separate verification, open [Verify](https://verify.humanorigin.io/) and manually select both files again.

## Français

Essayez une comparaison locale dans un formulaire React 19 avec TypeScript. Deux heures de rendez-vous fictives permettent d’essayer le composant sans compte ni fichier personnel.

Depuis la racine du dépôt, avec Node.js 24 et npm, exécutez les commandes ci-dessus. Conservez le dossier voisin `examples/web-pair`. Seule l’installation initiale des dépendances nécessite l’accès au registre npm.

Ouvrez [la démo en français](http://127.0.0.1:4178/?lang=fr). Essayez **09:00**, puis **08:00**. Un chiffre change et l’empreinte aussi. Cette simulation ne contient aucune signature valide. Dans le formulaire, vous pouvez choisir un fichier enregistré et sa preuve JSON issue de [HumanOrigin pour VS Code sur Mac](https://marketplace.visualstudio.com/items?itemName=HumanOrigin.humanorigin-vscode). Changez de fichier, passez en anglais ou réinitialisez le formulaire. Arrêtez le serveur local avec Ctrl+C.

**Limites** — Le composant compare la taille et l’empreinte SHA-256 du fichier aux valeurs déclarées dans la preuve. Chacun peut écrire une empreinte correspondante. Ce contrôle ne valide ni signature ni identité et ne permet pas d’exclure une assistance par IA. N’accordez aucun accès et ne déclenchez aucun envoi ni aucune approbation automatique sur cette base. Pour approfondir le contrôle, ouvrez [Verify](https://verify.humanorigin.io/) et sélectionnez vous-même les deux fichiers.

## Integration · Intégration

Copy `PairCheck.ts` and the two pairs of `.mjs` and `.d.mts` files below. Preserve their relative paths. Use a React 19 client component and a bundler that handles ES modules.

Copiez `PairCheck.ts` et les deux modules accompagnés de leurs déclarations TypeScript. Conservez les chemins relatifs. Utilisez un composant client React 19 et un outil de compilation compatible avec les modules ES.

- [PairCheck.ts](./PairCheck.ts)
- [humanorigin-pair-check.mjs](../web-pair/humanorigin-pair-check.mjs) · [humanorigin-pair-check.d.mts](../web-pair/humanorigin-pair-check.d.mts)
- [verify-pair.mjs](../web-pair/verify-pair.mjs) · [verify-pair.d.mts](../web-pair/verify-pair.d.mts)

~~~tsx
'use client';

import { useState } from 'react';
import { PairCheck, type PairStatus } from './react-pair/PairCheck';

export function Review() {
  const [code, setCode] = useState<PairStatus>('NEED_PAIR');
  return (
    <form onSubmit={event => event.preventDefault()}>
      <PairCheck lang="en" onStatus={setCode} />
      <code>{code}</code>
      <button type="reset">Reset</button>
    </form>
  );
}
~~~

`lang="fr-CA"` → français · `lang="en-GB"` → English. [Status codes · Codes d’état](../web-pair/#api).

The example keeps file inputs outside the submitted form data. React receives only the status code. The underlying shadow DOM is open, so use trusted pages without form capture scripts. The document limit is 16 MiB and the JSON Record limit is 4 MiB. Only VS Code Records using `ho-evidence/1.0` and `vscode-text-document` are supported.

Les fichiers restent exclus des données du formulaire. React reçoit uniquement le code d’état. Le DOM du composant est ouvert. Intégrez-le sur une page de confiance sans script de collecte de formulaires. Limites de 16 Mio pour le document et 4 Mio pour la preuve JSON. Seules les preuves VS Code au format `ho-evidence/1.0` avec l’adaptateur `vscode-text-document` sont prises en charge.

## Existing file inputs · Champs existants

Use the typed comparison directly if your application already has file inputs. Supply two `File` or `Blob` objects. Discard stale results after a new selection, as shown in [main.tsx](./main.tsx).

Si vos champs existent déjà, appelez directement la comparaison typée avec deux objets `File` ou `Blob`. Ignorez les anciens résultats après une nouvelle sélection comme dans [main.tsx](./main.tsx).

~~~ts
import { checkPair } from './web-pair/verify-pair.mjs';

export async function compare(file: File, record: File) {
  const result = await checkPair(file, record, 'fr');
  return result.message;
}
~~~
