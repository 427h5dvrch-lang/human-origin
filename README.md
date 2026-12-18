# HumanOrigin

[Français](#français) · [English](#english) · [Verify](https://verify.humanorigin.io/) · [Visual Studio Code](#visual-studio-code) · [Developers](examples/verify-vscode/)

## Français

**Quelle version du document avez-vous reçue ?** HumanOrigin enregistre certains éléments du travail effectué avec votre accord et relie une preuve au fichier final. Le destinataire peut contrôler la correspondance dans [Verify](https://verify.humanorigin.io/) sans compte ni installation.

### Créer une preuve avec Word

Utilisez Microsoft Word pour ordinateur. Téléchargez l’application adaptée à votre poste puis connectez Word depuis HumanOrigin.

| Ordinateur | Téléchargement direct |
| --- | --- |
| Mac avec puce Apple | [HumanOrigin 0.3.8 · DMG](https://github.com/427h5dvrch-lang/human-origin/releases/download/v0.3.8/HumanOrigin_0.3.8_aarch64.dmg) |
| Windows x64 | [HumanOrigin 0.3.7 · EXE](https://github.com/427h5dvrch-lang/human-origin/releases/download/v0.3.7/HumanOrigin_0.3.7_aarch64.dmg) |

Sur Mac, installez la 0.3.8 manuellement si la mise à jour automatique ne la propose pas. [Page de téléchargement](https://humanorigin.io/telecharger)

1. Dans HumanOrigin, créez un document d’essai avant de commencer à écrire. Utilisez un texte fictif.
2. Enregistrez le document dans Word, finalisez-le dans HumanOrigin et copiez le lien de vérification.
3. Ouvrez le lien et choisissez le fichier Word original. Essayez ensuite une copie dont vous avez changé une date. Comparez les résultats.

La preuve porte sur les éléments observés et le fichier précis auquel elle est liée. Elle ne garantit ni l’identité de l’auteur, ni l’absence d’IA, ni l’originalité ou la véracité du contenu. Une conversion en PDF produit un autre fichier.

## English

**Which version did you receive?** HumanOrigin records selected events with your consent and binds evidence to the final file. Recipients can check the file in [Verify](https://verify.humanorigin.io/) without an account or installation.

### Create evidence with Word

Use Microsoft Word for desktop. Install [HumanOrigin 0.3.8 for Apple silicon Macs](https://github.com/427h5dvrch-lang/human-origin/releases/download/v0.3.8/HumanOrigin_0.3.8_aarch64.dmg) or [0.3.7 for Windows x64](https://github.com/427h5dvrch-lang/human-origin/releases/download/v0.3.7/HumanOrigin_0.3.7_aarch64.dmg) and connect Word from the app. Mac users may need to install 0.3.8 manually.

1. Start a new test document in HumanOrigin before writing. Use fictional text.
2. Save it in Word. Finalize it in HumanOrigin and copy the verification link.
3. Open the link, select the original Word file, then try a copy with one date changed. Compare the results.

Evidence relates to observed events and the exact file. It cannot establish authorship, rule out AI assistance or guarantee originality or truth. A PDF export is a separate file.

## Visual Studio Code

**Avant de partager une ancienne preuve**, inspectez le JSON localement. Un Record créé avec la version 0.1.2 peut inclure des noms de dossiers ou un chemin complet. Gardez-le privé s’il contient des informations sensibles. Ne modifiez pas la preuve. Enregistrez toujours le Record sous un nom distinct et neuf pour préserver le document source.

**Before sharing older evidence**, inspect the JSON locally. A Record created with version 0.1.2 may include folder names or a full path. Keep it private if it contains sensitive information. Leave the Record unchanged. Always save a new Record to a separate, unused file to protect the source document.

### Intégration · Developer example

[Contrôle local pour un formulaire ou une application Node.js](examples/verify-vscode/). Repérez une mauvaise paire fichier et preuve avant l’envoi. La vérification de signature se fait séparément dans Verify.

[Check a file and Record locally in a form or Node.js](examples/verify-vscode/). Catch a mismatched revision before handoff. Use Verify separately for the signature check.

### SHA-256

| Installer | SHA-256 |
| --- | --- |
| macOS 0.3.8 | `2fc4b1ca8a50c3d3384ac66717890c7552a63e5a79408ab5c548dfcc0aec6e11` |
| Windows 0.3.7 | `ad2f641532425d283299e61706ada42d02b587f130f732ed1db695f22cb51669` |

© 2024–2026 HumanOrigin.
