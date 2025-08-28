# Base de données SaaS Nettoyage

## Configuration Supabase

### 1. Créer un projet Supabase
1. Allez sur [supabase.com](https://supabase.com)
2. Créez un compte gratuit
3. Créez un nouveau projet
4. Notez l'URL et la clé API

### 2. Configurer les variables d'environnement
Mettez à jour le fichier `.env.local` avec vos vraies valeurs :
```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anon-ici
```

### 3. Exécuter le schéma
1. Ouvrez l'éditeur SQL dans Supabase Dashboard
2. Copiez et exécutez le contenu de `schema.sql`
3. Puis exécutez `seed-data.sql` pour les données de test

## Structure de la base de données

### Tables principales
- **clients** : Informations des clients
- **intervenants** : Personnel de nettoyage
- **contrats_intervenants** : Types de contrats (horaire/forfaitaire)
- **produits** : Catalogue des services
- **devis** : Devis clients avec mode de facturation
- **lignes_devis** : Détail des services dans chaque devis
- **prestations** : Conversion des devis acceptés (ponctuelle/régulière)
- **interventions** : Planification et suivi des interventions
- **factures** : Facturation automatisée
- **lignes_factures** : Détail des factures

### Fonctionnalités automatiques
- **UUID** : Identifiants uniques pour toutes les tables
- **Timestamps** : `created_at` et `updated_at` automatiques
- **Contraintes** : Validation des données au niveau base
- **Index** : Optimisation des requêtes fréquentes
- **Triggers** : Mise à jour automatique des timestamps

### Données de test incluses
- 4 clients exemples
- 3 intervenants avec différents contrats
- 5 produits/services de base
- Devis, prestations et interventions d'exemple
- Facture de test

## Prochaines étapes
1. Configurer Supabase dans l'application Next.js
2. Créer les API routes pour chaque table
3. Implémenter les interfaces utilisateur
4. Tester les fonctionnalités CRUD

