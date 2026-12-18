# Confidentialité de HumanOrigin pour VS Code

L’extension s’active après le démarrage de VS Code pour afficher « non observé » et proposer ses commandes. L’observation commence uniquement après votre accord explicite et concerne le document choisi.

## Ce que vous conservez

Vous choisissez où enregistrer le fichier de preuve, appelé Record. Il contient les éléments suivants.

- Le nom du fichier, son type, sa taille et son empreinte SHA-256. La version 0.1.5 conserve uniquement le nom de base du fichier, sans ses dossiers.
- Les heures de modification données par l’ordinateur, les positions et les longueurs des insertions et suppressions, les enregistrements et les limites de l’observation.
- Les changements de contexte signalés par l’éditeur, notamment les pertes de focus et le nombre d’événements ignorés sur d’autres documents.
- Un identifiant de session, une clé publique d’essai et une signature.

Le texte du document et la clé privée ne figurent pas dans le Record. Le nom du fichier et les horaires peuvent être sensibles. Le volet de sortie local de VS Code peut afficher le chemin choisi pour enregistrer la preuve.

## Avant de partager

Examinez le nom du fichier et les informations du Record. Les versions antérieures pouvaient inclure un chemin de dossier. Si ces informations sont confidentielles, gardez les fichiers sur votre ordinateur. Une mise à jour ne change pas les preuves existantes.

L’extension ne transmet pas les fichiers. Lorsque vous choisissez d’ouvrir Verify, votre navigateur ouvre [verify.humanorigin.io](https://verify.humanorigin.io/) sans joindre vos données à l’adresse. Verify analyse dans votre navigateur les fichiers que vous sélectionnez. La page publique compte certains affichages sans inclure les fichiers.

Vous pouvez supprimer les fichiers de preuve à leur emplacement d’enregistrement et désinstaller l’extension.

Contact • contact@humanorigin.io
