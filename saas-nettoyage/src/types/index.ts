// Types de base pour l'application SaaS Nettoyage

export interface Client {
  id: string;
  nom: string;
  prenom: string;
  societe?: string;
  adresse: string;
  email: string;
  telephone: string;
  mode_paiement: 'virement' | 'cheque' | 'especes' | 'carte';
  infos_facturation?: string;
  created_at: string;
  updated_at: string;
}

export interface Intervenant {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  statut: 'actif' | 'inactif';
  contrat_id: string;
  created_at: string;
  updated_at: string;
}

export interface ContratIntervenant {
  id: string;
  type: 'horaire' | 'forfaitaire';
  taux_horaire?: number;
  taux_forfaitaire?: number;
  created_at: string;
  updated_at: string;
}

export interface Produit {
  id: string;
  nom: string;
  description: string;
  type_tarif: 'forfait' | 'heure';
  prix: number;
  created_at: string;
  updated_at: string;
}

export interface Devis {
  id: string;
  client_id: string;
  statut: 'brouillon' | 'envoye' | 'accepte' | 'refuse';
  mode_facturation: 'forfait' | 'reel';
  created_at: string;
  updated_at: string;
  client?: Client;
  lignes_devis?: LigneDevis[];
}

export interface LigneDevis {
  id: string;
  devis_id: string;
  produit_id: string;
  quantite: number;
  prix_unitaire: number;
  produit?: Produit;
}

export interface Prestation {
  id: string;
  devis_id: string;
  type: 'ponctuelle' | 'reguliere';
  statut: 'planifiee' | 'en_cours' | 'terminee' | 'annulee';
  cycle_debut?: string;
  cycle_fin?: string;
  created_at: string;
  updated_at: string;
  devis?: Devis;
  interventions?: Intervention[];
}

export interface Intervention {
  id: string;
  prestation_id: string;
  intervenant_id: string;
  date_prevue: string;
  heures_effectuees?: number;
  statut: 'planifiee' | 'validee' | 'annulee';
  created_at: string;
  updated_at: string;
  prestation?: Prestation;
  intervenant?: Intervenant;
}

export interface Facture {
  id: string;
  client_id: string;
  date_emission: string;
  montant_total: number;
  statut: 'brouillon' | 'envoyee' | 'payee';
  created_at: string;
  updated_at: string;
  client?: Client;
  lignes_factures?: LigneFacture[];
}

export interface LigneFacture {
  id: string;
  facture_id: string;
  intervention_id: string;
  description: string;
  montant: number;
  intervention?: Intervention;
}

// Types pour les formulaires
export interface ClientFormData {
  nom: string;
  prenom: string;
  societe?: string;
  adresse: string;
  email: string;
  telephone: string;
  mode_paiement: Client['mode_paiement'];
  infos_facturation?: string;
}

export interface IntervenantFormData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  statut: Intervenant['statut'];
  type_contrat: ContratIntervenant['type'];
  taux_horaire?: number;
  taux_forfaitaire?: number;
}

export interface ProduitFormData {
  nom: string;
  description: string;
  type_tarif: Produit['type_tarif'];
  prix: number;
}

export interface LigneDevisFormData {
  produit_id: string;
  quantite: number;
  prix_unitaire: number;
  remise?: number;
}

export interface DevisFormData {
  client_id: string;
  date_devis: string;
  date_validite: string;
  taux_tva?: number;
  notes?: string;
  conditions?: string;
  lignes: LigneDevisFormData[];
}

export interface PrestationFormData {
  client_id: string;
  devis_id?: string;
  nom: string;
  description?: string;
  type: 'reguliere' | 'ponctuelle';
  frequence?: 'quotidienne' | 'hebdomadaire' | 'bihebdomadaire' | 'mensuelle' | 'trimestrielle';
  date_debut?: string;
  date_fin?: string;
  date_prestation?: string;
  duree_estimee?: number;
  prix_unitaire?: number;
  mode_facturation?: 'forfait' | 'heure';
  notes?: string;
}

export interface InterventionFormData {
  prestation_id: string;
  intervenant_id?: string;
  date_intervention: string;
  heure_debut: string;
  heure_fin?: string;
  duree_estimee?: number;
  duree_reelle?: number;
  notes?: string;
}

// Types pour les réponses API
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  totalPages: number;
}
