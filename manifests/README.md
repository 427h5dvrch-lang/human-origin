# HumanOrigin for Windows · WinGet

[Windows x64 · 0.3.7 installer](https://github.com/427h5dvrch-lang/human-origin/releases/download/v0.3.7/HumanOrigin_0.3.7_x64-setup.exe) · [Manifest files](d/DazeasCorp/HumanOrigin/0.3.7/) · [Windows test log](https://github.com/427h5dvrch-lang/human-origin/actions/runs/50349686145/job/155323403442)

SHA-256 · `b362065dd1a84313666934d715cc999f88c9c3e7c669fc04a466ac7d0f2ac580`

## Français

Pour utiliser HumanOrigin avec Word, téléchargez l’installateur Windows x64 ci-dessus. La création d’une preuve nécessite Word pour ordinateur. Les quatre fichiers de ce dossier sont destinés aux équipes chargées de la distribution. Le référencement dans le catalogue WinGet est [demandé à Microsoft](https://github.com/microsoft/winget-pkgs/issues/496032).

WinGet 1.11.510 a validé les quatre fichiers ensemble. Sur un profil Windows temporaire, nous avons contrôlé la signature Authenticode et l’empreinte de l’installateur, installé la version 0.3.7 en mode silencieux, puis vérifié la suppression de l’exécutable et du désinstalleur. Cet essai utilise directement l’installateur. Il ne couvre ni l’installation depuis le catalogue ni l’utilisation de Word.

## English

Use the Windows x64 installer above to work with the desktop edition of Microsoft Word. The four manifest files are for distribution teams. A [catalogue request](https://github.com/microsoft/winget-pkgs/issues/496032) is pending.

WinGet 1.11.510 validated the manifest set. In a disposable Windows profile, we checked the installer’s Authenticode signature and SHA-256 digest, installed 0.3.7 silently and confirmed both the application binary and uninstaller were removed after uninstall. This tested the installer directly. It did not cover installation from the catalogue or a Word session.

## Vérification locale · Local validation

Depuis la racine du dépôt, lancez la commande suivante. Run this command from the repository root.

~~~powershell
winget validate --manifest manifests/d/DazeasCorp/HumanOrigin/0.3.7 --disable-interactivity
~~~
