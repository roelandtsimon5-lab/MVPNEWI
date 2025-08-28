CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE contrats_intervenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('horaire', 'forfaitaire')),
    taux_horaire DECIMAL(10,2),
    taux_forfaitaire DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT check_taux_coherent CHECK (
        (type = 'horaire' AND taux_horaire IS NOT NULL AND taux_forfaitaire IS NULL) OR
        (type = 'forfaitaire' AND taux_forfaitaire IS NOT NULL AND taux_horaire IS NULL)
    )
);

CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    societe VARCHAR(200),
    adresse TEXT NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(20) NOT NULL,
    code_postal VARCHAR(10),
    ville VARCHAR(100),
    siret VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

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

CREATE TABLE produits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(200) NOT NULL,
    description TEXT,
    type_tarif VARCHAR(20) NOT NULL CHECK (type_tarif IN ('forfait', 'heure')),
    prix DECIMAL(10,2) NOT NULL CHECK (prix >= 0),
    duree_estimee INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE devis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_devis VARCHAR(50) UNIQUE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    date_devis DATE NOT NULL DEFAULT CURRENT_DATE,
    date_validite DATE,
    statut VARCHAR(20) NOT NULL DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'envoye', 'accepte', 'refuse')),
    total_ht DECIMAL(10,2) DEFAULT 0,
    taux_tva DECIMAL(5,2) DEFAULT 20,
    montant_tva DECIMAL(10,2) DEFAULT 0,
    total_ttc DECIMAL(10,2) DEFAULT 0,
    notes TEXT,
    conditions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE lignes_devis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    devis_id UUID NOT NULL REFERENCES devis(id) ON DELETE CASCADE,
    produit_id UUID NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite INTEGER NOT NULL CHECK (quantite > 0),
    prix_unitaire DECIMAL(10,2) NOT NULL CHECK (prix_unitaire >= 0),
    remise DECIMAL(5,2) DEFAULT 0,
    total_ligne DECIMAL(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE prestations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    devis_id UUID REFERENCES devis(id) ON DELETE SET NULL,
    nom VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL CHECK (type IN ('ponctuelle', 'reguliere')),
    frequence VARCHAR(20) CHECK (frequence IN ('quotidienne', 'hebdomadaire', 'bihebdomadaire', 'mensuelle', 'trimestrielle')),
    statut VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (statut IN ('active', 'suspendue', 'terminee')),
    date_debut DATE,
    date_fin DATE,
    date_prestation DATE,
    duree_estimee INTEGER,
    prix_unitaire DECIMAL(10,2),
    mode_facturation VARCHAR(20) CHECK (mode_facturation IN ('forfait', 'heure')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE interventions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prestation_id UUID NOT NULL REFERENCES prestations(id) ON DELETE CASCADE,
    intervenant_id UUID REFERENCES intervenants(id) ON DELETE SET NULL,
    date_intervention DATE NOT NULL,
    heure_debut TIME NOT NULL,
    heure_fin TIME,
    duree_estimee INTEGER,
    duree_reelle INTEGER,
    statut VARCHAR(20) NOT NULL DEFAULT 'planifiee' CHECK (statut IN ('planifiee', 'en_cours', 'terminee', 'validee', 'annulee')),
    notes TEXT,
    facture_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE factures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_facture VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    date_facture DATE NOT NULL DEFAULT CURRENT_DATE,
    date_echeance DATE NOT NULL,
    total_ht DECIMAL(12,2) NOT NULL CHECK (total_ht >= 0),
    taux_tva DECIMAL(5,2) NOT NULL DEFAULT 20,
    montant_tva DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_ttc DECIMAL(12,2) NOT NULL CHECK (total_ttc >= 0),
    statut VARCHAR(20) NOT NULL DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'envoyee', 'payee')),
    date_paiement DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE lignes_factures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    facture_id UUID NOT NULL REFERENCES factures(id) ON DELETE CASCADE,
    intervention_id UUID REFERENCES interventions(id) ON DELETE RESTRICT,
    description TEXT NOT NULL,
    montant DECIMAL(10,2) NOT NULL CHECK (montant >= 0)
);

CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_intervenants_statut ON intervenants(statut);
CREATE INDEX idx_devis_client ON devis(client_id);
CREATE INDEX idx_devis_statut ON devis(statut);
CREATE INDEX idx_prestations_type ON prestations(type);
CREATE INDEX idx_prestations_client ON prestations(client_id);
CREATE INDEX idx_interventions_date ON interventions(date_intervention);
CREATE INDEX idx_interventions_statut ON interventions(statut);
CREATE INDEX idx_interventions_prestation ON interventions(prestation_id);
CREATE INDEX idx_factures_client ON factures(client_id);
CREATE INDEX idx_factures_statut ON factures(statut);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_intervenants_updated_at BEFORE UPDATE ON intervenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contrats_updated_at BEFORE UPDATE ON contrats_intervenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_produits_updated_at BEFORE UPDATE ON produits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_devis_updated_at BEFORE UPDATE ON devis FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_prestations_updated_at BEFORE UPDATE ON prestations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_interventions_updated_at BEFORE UPDATE ON interventions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_factures_updated_at BEFORE UPDATE ON factures FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

INSERT INTO contrats_intervenants (type, taux_horaire) VALUES ('horaire', 15.00);
INSERT INTO contrats_intervenants (type, taux_forfaitaire) VALUES ('forfaitaire', 120.00);

INSERT INTO produits (nom, description, type_tarif, prix, duree_estimee) VALUES 
('Ménage standard', 'Nettoyage complet logement standard', 'heure', 25.00, 120),
('Ménage approfondi', 'Nettoyage en profondeur avec vitres', 'heure', 25.00, 240),
('Forfait bureau petit', 'Nettoyage bureau jusquà 50m²', 'forfait', 80.00, 90),
('Forfait bureau moyen', 'Nettoyage bureau 50 à 100m²', 'forfait', 150.00, 150),
('Nettoyage après travaux', 'Remise en état après rénovation', 'heure', 30.00, 180);

