# js-calc-server

Petit projet démo: client web envoie une expression au serveur, le serveur la calcule et renvoie le résultat.

Usage:

1. Installer les dépendances

   npm install

2. Démarrer le serveur

   npm start

3. Ouvrir http://localhost:3000/ dans le navigateur et tester une expression.

Notes de sécurité: l'évaluation d'expressions utilise une validation simple et Function(). Pour un usage public, utiliser un parseur mathématique dédié (ex: mathjs) et désactiver l'exécution de code arbitraire.

Interface calculatrice
---------------------

La page `http://localhost:3000` propose désormais une petite calculatrice avec :

- Un écran pour saisir l'expression.
- Des boutons pour les chiffres, opérateurs, parenthèses, point, clear (C), backspace (⌫) et égal (=).
- Historique des calculs en bas.

Raccourcis clavier :

- Taper l'expression directement et appuyer sur Entrée pour calculer.
- Échap pour effacer l'écran.
- Backspace pour effacer le dernier caractère.

Sécurité et limites :

- Le client filtre les caractères non autorisés; la validation principale est toujours effectuée côté serveur.
- Pour production, préférez un parseur mathématique robuste (ex: mathjs) et protégez l'API (rate limiting, auth).
