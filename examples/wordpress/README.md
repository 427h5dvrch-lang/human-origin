# HumanOrigin • WordPress prototype

[Français](#français) · [English](#english) · [Tests](#tests)

## Français

Prototype pour une installation WordPress auto-hébergée de test. Insérez une comparaison locale fichier / preuve JSON de HumanOrigin pour VS Code avec le bloc **Code court**. Aucune soumission à l’annuaire. Compatibilité à confirmer sur votre hébergement et votre thème.

1. Depuis la racine du dépôt, lancez la commande Python 3 ci-dessous. Elle crée une archive locale de trois fichiers qui reprend les deux modules du [composant web](../web-pair/).
2. Sur un site de test isolé, utilisez **Extensions → Ajouter une extension → Téléverser une extension**. Choisissez le ZIP, puis activez le prototype.
3. Insérez `[humanorigin_pair lang="fr"]` dans le bloc. Prévisualisez la page. Pour un essai, choisissez un texte fictif enregistré et sa preuve issue de VS Code, puis une copie avec une heure modifiée.
4. Supprimez le bloc, désactivez et retirez le prototype après l’essai. Il n’ajoute ni table ni option métier.

Une empreinte correspondante peut être écrite par n’importe qui. La comparaison ne valide ni signature ni identité. Aucun envoi ou accord automatique ne doit dépendre du résultat. Le lien vers Verify s’ouvre uniquement sur demande, sans joindre les fichiers.

## English

Prototype for a disposable self-hosted WordPress site. Add a **Shortcode** block to compare a file with its JSON Record from HumanOrigin for VS Code. This is a local experiment. Directory listing, hosting and theme support have not been established.

1. Run the Python 3 command below from the repository root. The archive contains only the plugin file and the two [web component](../web-pair/) modules.
2. On a disposable site, choose **Plugins → Add Plugin → Upload Plugin**. Upload the ZIP and activate the prototype.
3. Enter `[humanorigin_pair lang="en"]` in the block. Preview the page. Select a saved sample text file and its VS Code Record, then a copy with a changed time.
4. Remove the block, deactivate and delete the prototype after testing. It creates no custom database tables or settings.

Anyone can write a matching digest. This checks neither a signature nor an identity. Never approve a submission or send files based on the result. Verify opens only when requested, without attachments.

## ZIP

~~~sh
python3 examples/wordpress/package.py humanorigin-local-pair.zip
~~~

Choisissez un nouveau nom à chaque création. Le script refuse de remplacer un fichier existant. / Use a fresh output name each time. The script refuses to overwrite an existing file.

## Tests

- WordPress 6.9+ · PHP 8.1+ · HTTPS ou boucle locale / HTTPS or loopback
- `[humanorigin_pair]` · langue du site, anglais par défaut / site language, English fallback
- `[humanorigin_pair lang="fr-CA"]` · français / French
- `[humanorigin_pair lang="en-GB"]` · anglais / English
- Fichier / file ≤ 16 MiB · Record ≤ 4 MiB · `ho-evidence/1.0` · `vscode-text-document`

Sur l’instance de test avec le prototype actif, exécutez le contrôle via WP-CLI. / Run this on the test instance with the prototype activated, using WP-CLI.

~~~sh
wp eval-file /path/to/examples/wordpress/test-shortcode.php
~~~

Le thème doit appeler `wp_footer()`. Servez les deux modules avec le type MIME JavaScript depuis la même origine. Le prototype refuse une URL de module d’une autre origine. Les scripts du site peuvent voir le DOM ouvert. N’utilisez aucun outil de capture de formulaires ni de réécriture CDN pour cet essai.

The theme must call `wp_footer()`. Serve both modules with a JavaScript MIME type from the same origin. The prototype rejects cross-origin module URLs. Site scripts can read the open DOM. Avoid form collection scripts or CDN rewriting during testing.

[WordPress Shortcode API](https://developer.wordpress.org/reference/functions/add_shortcode/) · [WordPress script modules](https://developer.wordpress.org/reference/functions/wp_enqueue_script_module/)
