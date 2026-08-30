# Collection Insomnia — Examen pratique 2

Fichier : `collection-alertes.json`

## Importer la collection dans Insomnia

1. Lancer Insomnia.
2. Menu **Application > Preferences > Data > Import Data > From File**
   (ou clic droit dans la barre latérale → **Import**).
3. Sélectionner `collection-alertes.json`.
4. Une nouvelle **Project / Workspace** apparaît : `Supervision Alertes — Examen 2`.

## Environnement

Un environnement `Local` est inclus avec une variable :

| Variable    | Valeur                       |
|-------------|------------------------------|
| `base_url`  | `http://localhost:3000`      |

Si votre serveur écoute sur un autre port, modifiez cette variable
dans **Manage Environments**.

## Contenu

### Cas heureux — Capteurs (6 requêtes)

| # | Méthode  | URL                                                     |
|---|----------|---------------------------------------------------------|
| 1 | `GET`    | `{{ base_url }}/api/alertes`                            |
| 2 | `GET`    | `{{ base_url }}/api/alertes/{{ id_alerte }}`            |
| 3 | `POST`   | `{{ base_url }}/api/alertes`                            |
| 4 | `PUT`    | `{{ base_url }}/api/alertes/{{ id_alerte }}`            |
| 5 | `PATCH`  | `{{ base_url }}/api/alertes/{{ id_alerte }}/resolue`    |
| 6 | `DELETE` | `{{ base_url }}/api/alertes/{{ id_alerte }}`            |

Avant d'exécuter les requêtes 2, 4, 5 et 6, copiez un `id` valide
depuis la réponse de la requête 1 ou de la requête 3 dans la
variable `id_alerte` (**Manage Environments**).

### Cas d'erreur (3 requêtes)

| # | Méthode | URL                                                  | Code attendu |
|---|---------|------------------------------------------------------|--------------|
| E1 | `GET`   | `{{ base_url }}/api/alertes?niveau=urgent`           | `400` (enum) |
| E2 | `POST`  | `{{ base_url }}/api/alertes` (corps incomplet)       | `400` (validation) |
| E3 | `GET`   | `{{ base_url }}/api/alertes/abc`                     | `400` (CastError) |

## Pour aller plus loin

Vous pouvez dupliquer les requêtes existantes pour ajouter vos
propres scénarios de test (filtres combinés, pagination, plages
de dates, etc.).
