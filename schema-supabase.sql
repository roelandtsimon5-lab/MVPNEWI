/* Schéma de base de données pour SaaS Nettoyage */
/* Créé selon les spécifications du PRD */

-- Extension pour UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table des contrats intervenants (doit être créée en premier car référencée par intervenants)
CREATE TABLE contrats_intervenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('horaire', 'forfaitaire')),
    taux_horaire DECIMAL(10,2),
    taux_forfaitaire DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Contraintes
    CONSTRAINT check_taux_coherent CHECK (
        (type = 'horaire' AND taux_horaire IS NOT NULL AND taux_forfaitaire IS NULL) OR
        (type = 'forfaitaire' AND taux_forfaitaire IS NOT NULL AND taux_horaire IS NULL)
    )
);

-- Table des clients
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    societe VARCHAR(200),
    adresse TEXT NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(20) NOT NULL,
    mode_paiement VARCHAR(20) NOT NULL CHECK (mode_paiement IN ('virement', 'cheque', 'especes', 'carte')),
    infos_facturation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des intervenants
CREATE TABLE intervenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(20) NOT NULL,
    adresse TEXT NOT NULL,
    statut VARCHAR(20) NOT NULL DEFAULT 'actif' CHECK (statut IN ('actif', 'inactif')),
    contrat_id UUID NOT NULL REFERENCES contrats_intervenants(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des produits/services
CREATE TABLE produits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(200) NOT NULL,
    description TEXT,
    type_tarif VARCHAR(20) NOT NULL CHECK (type_tarif IN ('forfait', 'heure')),
    prix DECIMAL(10,2) NOT NULL CHECK (prix >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des devis
CREATE TABLE devis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    statut VARCHAR(20) NOT NULL DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'envoye', 'accepte', 'refuse')),
    mode_facturation VARCHAR(20) NOT NULL CHECK (mode_facturation IN ('forfait', 'reel')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des lignes de devis
CREATE TABLE lignes_devis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    devis_id UUID NOT NULL REFERENCES devis(id) ON DELETE CASCADE,
    produit_id UUID NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite INTEGER NOT NULL CHECK (quantite > 0),
    prix_unitaire DECIMAL(10,2) NOT NULL CHECK (prix_unitaire >= 0)
);

-- Table des prestations
CREATE TABLE prestations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    devis_id UUID NOT NULL REFERENCES devis(id) ON DELETE RESTRICT,
    type VARCHAR(20) NOT NULL CHECK (type IN ('ponctuelle', 'reguliere')),
    statut VARCHAR(20) NOT NULL DEFAULT 'planifiee' CHECK (statut IN ('planifiee', 'en_cours', 'terminee', 'annulee')),
    cycle_debut DATE,
    cycle_fin DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Contraintes pour les cycles
    CONSTRAINT check_cycle_reguliere CHECK (
        (type = 'reguliere' AND cycle_debut IS NOT NULL AND cycle_fin IS NOT NULL) OR
        (type = 'ponctuelle' AND cycle_debut IS NULL AND cycle_fin IS NULL)
    ),
    CONSTRAINT check_cycle_dates CHECK (cycle_fin IS NULL OR cycle_fin > cycle_debut)
);

-- Table des interventions
CREATE TABLE interventions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prestation_id UUID NOT NULL REFERENCES prestations(id) ON DELETE CASCADE,
    intervenant_id UUID REFERENCES intervenants(id) ON DELETE SET NULL,
    date_prevue TIMESTAMP WITH TIME ZONE NOT NULL,
    heures_effectuees DECIMAL(5,2) CHECK (heures_effectuees >= 0),
    statut VARCHAR(20) NOT NULL DEFAULT 'planifiee' CHECK (statut IN ('planifiee', 'validee', 'annulee')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des factures
CREATE TABLE factures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    date_emission DATE NOT NULL DEFAULT CURRENT_DATE,
    montant_total DECIMAL(12,2) NOT NULL CHECK (montant_total >= 0),
    statut VARCHAR(20) NOT NULL DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'envoyee', 'payee')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des lignes de facture
CREATE TABLE lignes_factures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    facture_id UUID NOT NULL REFERENCES factures(id) ON DELETE CASCADE,
    intervention_id UUID NOT NULL REFERENCES interventions(id) ON DELETE RESTRICT,
    description TEXT NOT NULL,
    montant DECIMAL(10,2) NOT NULL CHECK (montant >= 0)
);

-- Index pour améliorer les performances
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_intervenants_statut ON intervenants(statut);
CREATE INDEX idx_devis_client ON devis(client_id);
CREATE INDEX idx_devis_statut ON devis(statut);
CREATE INDEX idx_prestations_type ON prestations(type);
CREATE INDEX idx_interventions_date ON interventions(date_prevue);
CREATE INDEX idx_interventions_statut ON interventions(statut);
CREATE INDEX idx_factures_client ON factures(client_id);
CREATE INDEX idx_factures_statut ON factures(statut);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour updated_at
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_intervenants_updated_at BEFORE UPDATE ON intervenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contrats_updated_at BEFORE UPDATE ON contrats_intervenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_produits_updated_at BEFORE UPDATE ON produits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_devis_updated_at BEFORE UPDATE ON devis FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_prestations_updated_at BEFORE UPDATE ON prestations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_interventions_updated_at BEFORE UPDATE ON interventions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_factures_updated_at BEFORE UPDATE ON factures FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Données de test (optionnel)
-- Contrats types
INSERT INTO contrats_intervenants (type, taux_horaire) VALUES ('horaire', 15.00);
INSERT INTO contrats_intervenants (type, taux_forfaitaire) VALUES ('forfaitaire', 120.00);

-- Produits/services de base
INSERT INTO produits (nom, description, type_tarif, prix) VALUES 
('Ménage standard - 2h', 'Nettoyage complet d''un logement standard', 'heure', 25.00),
('Ménage approfondi - 4h', 'Nettoyage en profondeur avec vitres et électroménager', 'heure', 25.00),
('Forfait bureau - petit', 'Nettoyage bureau jusqu''à 50m²', 'forfait', 80.00),
('Forfait bureau - moyen', 'Nettoyage bureau de 50 à 100m²', 'forfait', 150.00),
('Nettoyage après travaux', 'Remise en état après rénovation', 'heure', 30.00);
