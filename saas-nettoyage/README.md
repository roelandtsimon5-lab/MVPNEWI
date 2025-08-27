# 🧽 SaaS Nettoyage - Logiciel de Gestion pour Services de Nettoyage

Une application web moderne et complète pour la gestion d'entreprises de services de nettoyage, développée avec Next.js 15, TypeScript et Supabase.

## ✨ Fonctionnalités Principales

### 👥 Gestion des Clients
- ✅ CRUD complet (Créer, Lire, Modifier, Supprimer)
- ✅ Recherche et pagination avancées
- ✅ Historique des prestations et factures
- ✅ Informations complètes (contact, adresse, SIRET)

### 🧑‍💼 Gestion des Intervenants
- ✅ Profils détaillés avec contrats
- ✅ Gestion des statuts (actif/inactif)
- ✅ Suivi des interventions assignées
- ✅ Informations de paie et contrats

### 📦 Catalogue de Services
- ✅ Création de produits/services personnalisés
- ✅ Tarification forfaitaire ou horaire
- ✅ Duplication et modification rapide
- ✅ Gestion des descriptions et prix

### 💰 Module de Devis
- ✅ Création avec lignes multiples
- ✅ Calculs automatiques (HT, TVA, TTC)
- ✅ Gestion des statuts (brouillon → envoyé → accepté)
- ✅ Conversion automatique en prestations

### 🔧 Prestations & Interventions
- ✅ Services réguliers (quotidien, hebdomadaire, mensuel)
- ✅ Services ponctuels
- ✅ Planification et assignation d'intervenants
- ✅ Suivi des statuts et validation

### 📅 Planning Interactif
- ✅ Vue calendrier hebdomadaire et quotidienne
- ✅ Filtrage par intervenant
- ✅ Statistiques en temps réel
- ✅ Navigation intuitive

### 🧾 Facturation Automatique
- ✅ Génération mensuelle automatique
- ✅ Basée sur les interventions validées
- ✅ Gestion des paiements et échéances
- ✅ Suivi du chiffre d'affaires

### 📊 Tableau de Bord
- ✅ Statistiques en temps réel
- ✅ Métriques par module
- ✅ Actions rapides
- ✅ Activité récente

## 🚀 Technologies Utilisées

- **Frontend**: Next.js 15 (App Router), TypeScript, TailwindCSS
- **UI Components**: Shadcn/UI, Lucide React Icons
- **Backend**: Supabase (PostgreSQL, API REST)
- **Validation**: Zod
- **Formulaires**: React Hook Form
- **Dates**: date-fns
- **Styling**: TailwindCSS avec design system cohérent

## 📋 Prérequis

- Node.js 18+ 
- npm ou yarn
- Compte Supabase (gratuit)

## 🛠️ Installation

### 1. Cloner le projet
```bash
git clone <votre-repo>
cd saas-nettoyage
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configuration Supabase

#### Créer un projet Supabase
1. Allez sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Notez l'URL et les clés API

#### Configurer la base de données
1. Dans le dashboard Supabase, allez dans "SQL Editor"
2. Exécutez le script `supabase/schema.sql`
3. Optionnel : Exécutez `supabase/seed-data.sql` pour des données de test

### 4. Variables d'environnement
Créez un fichier `.env.local` :
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anonyme_supabase

# Application Configuration
NEXT_PUBLIC_APP_NAME="SaaS Nettoyage"
NEXT_PUBLIC_APP_DESCRIPTION="Logiciel de gestion pour services de nettoyage"

# Development
NODE_ENV=development
```

### 5. Lancer l'application
```bash
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000)

## 📁 Structure du Projet

```
saas-nettoyage/
├── src/
│   ├── app/                    # Pages Next.js (App Router)
│   │   ├── api/               # API Routes
│   │   ├── clients/           # Pages clients
│   │   ├── devis/            # Pages devis
│   │   ├── factures/         # Pages facturation
│   │   ├── planning/         # Pages planning
│   │   └── ...
│   ├── components/            # Composants React
│   │   ├── ui/               # Composants UI de base
│   │   ├── layout/           # Composants de mise en page
│   │   ├── clients/          # Composants spécifiques clients
│   │   └── ...
│   ├── hooks/                # Hooks personnalisés
│   ├── lib/                  # Utilitaires et configuration
│   └── types/                # Types TypeScript
├── supabase/                 # Scripts SQL
└── public/                   # Assets statiques
```

## 🎯 Utilisation

### Workflow Complet

1. **📝 Créer un client** dans la section "Contacts"
2. **📋 Générer un devis** avec les services du catalogue
3. **✅ Accepter le devis** et le convertir en prestation
4. **📅 Planifier les interventions** dans le planning
5. **✔️ Valider les interventions** terminées
6. **💰 Générer les factures** mensuelles automatiquement
7. **💳 Suivre les paiements** et le chiffre d'affaires

### Navigation

- **Contacts** : Gestion clients et intervenants
- **Ventes** : Devis et catalogue de services
- **Opérations** : Prestations et planning
- **Finance** : Facturation et suivi des paiements

## 🔧 Configuration Avancée

### Personnalisation des Tarifs
- Modifiez les taux de TVA dans les API routes
- Ajustez les modes de facturation (forfait/heure)
- Configurez les fréquences de prestations

### Gestion des Statuts
- Personnalisez les statuts d'interventions
- Adaptez les workflows de validation
- Configurez les notifications

## 📈 Évolutions Futures

- 🔐 Authentification multi-utilisateurs
- 📄 Export PDF des devis et factures
- 📧 Envoi automatique d'emails
- 📱 Application mobile pour intervenants
- 📊 Rapports et analytics avancés
- 💰 Module de pré-paie complet
- 🔔 Notifications en temps réel

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🚨 Résolution des Problèmes

### Erreur "Failed to construct 'URL': Invalid URL"
Cette erreur indique que les variables d'environnement Supabase ne sont pas configurées.

**Solution :**
1. Vérifiez que le fichier `.env.local` existe à la racine du projet
2. Vérifiez que les variables `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` sont correctement définies
3. Redémarrez le serveur de développement avec `npm run dev`

### L'application affiche un avertissement jaune
Un bandeau jaune en haut de l'application indique que la configuration Supabase est manquante. Suivez les étapes de configuration ci-dessus.

### Erreur de connexion à la base de données
- Vérifiez que votre projet Supabase est actif
- Vérifiez que les scripts SQL ont été exécutés
- Consultez les logs dans le dashboard Supabase

## 🆘 Support

Pour toute question ou problème :
- Ouvrez une issue sur GitHub
- Consultez la documentation Supabase
- Vérifiez les logs de développement

---

**Développé avec ❤️ pour simplifier la gestion des services de nettoyage**