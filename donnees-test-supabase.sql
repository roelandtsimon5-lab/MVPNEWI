-- Données de test pour SaaS Nettoyage
-- À exécuter après schema-supabase.sql

-- Clients de test
INSERT INTO clients (nom, prenom, societe, adresse, email, telephone, mode_paiement, infos_facturation) VALUES 
('Dupont', 'Marie', NULL, '123 Rue de la Paix, 75001 Paris', 'marie.dupont@email.com', '01.23.45.67.89', 'virement', 'Paiement sous 30 jours'),
('Martin', 'Pierre', 'SARL Martin & Fils', '456 Avenue des Champs, 69000 Lyon', 'contact@martin-fils.fr', '04.78.90.12.34', 'cheque', 'Siret: 12345678901234'),
('Leroy', 'Sophie', NULL, '789 Boulevard du Centre, 13000 Marseille', 'sophie.leroy@gmail.com', '04.91.23.45.67', 'carte', NULL),
('Entreprise ABC', 'Direction', 'ABC Corporation', '321 Rue du Commerce, 33000 Bordeaux', 'admin@abc-corp.fr', '05.56.78.90.12', 'virement', 'TVA: FR12345678901');

-- Intervenants de test
INSERT INTO intervenants (nom, prenom, email, telephone, adresse, statut, contrat_id) VALUES 
('Moreau', 'Julie', 'julie.moreau@email.com', '06.12.34.56.78', '15 Rue des Fleurs, 75010 Paris', 'actif', (SELECT id FROM contrats_intervenants WHERE type = 'horaire' LIMIT 1)),
('Bernard', 'Thomas', 'thomas.bernard@email.com', '06.23.45.67.89', '28 Avenue de la République, 69002 Lyon', 'actif', (SELECT id FROM contrats_intervenants WHERE type = 'horaire' LIMIT 1)),
('Petit', 'Camille', 'camille.petit@email.com', '06.34.56.78.90', '42 Place du Marché, 13001 Marseille', 'actif', (SELECT id FROM contrats_intervenants WHERE type = 'forfaitaire' LIMIT 1));

-- Devis de test
INSERT INTO devis (client_id, statut, mode_facturation) VALUES 
((SELECT id FROM clients WHERE email = 'marie.dupont@email.com'), 'accepte', 'reel'),
((SELECT id FROM clients WHERE email = 'contact@martin-fils.fr'), 'envoye', 'forfait'),
((SELECT id FROM clients WHERE email = 'sophie.leroy@gmail.com'), 'brouillon', 'reel');

-- Lignes de devis de test
INSERT INTO lignes_devis (devis_id, produit_id, quantite, prix_unitaire) VALUES 
((SELECT id FROM devis WHERE client_id = (SELECT id FROM clients WHERE email = 'marie.dupont@email.com')), 
 (SELECT id FROM produits WHERE nom = 'Ménage standard - 2h'), 1, 50.00),
((SELECT id FROM devis WHERE client_id = (SELECT id FROM clients WHERE email = 'contact@martin-fils.fr')), 
 (SELECT id FROM produits WHERE nom = 'Forfait bureau - moyen'), 1, 150.00);

-- Prestations de test
INSERT INTO prestations (devis_id, type, statut, cycle_debut, cycle_fin) VALUES 
((SELECT id FROM devis WHERE client_id = (SELECT id FROM clients WHERE email = 'marie.dupont@email.com')), 
 'reguliere', 'en_cours', '2025-01-01', '2025-12-31'),
((SELECT id FROM devis WHERE client_id = (SELECT id FROM clients WHERE email = 'contact@martin-fils.fr')), 
 'ponctuelle', 'planifiee', NULL, NULL);

-- Interventions de test
INSERT INTO interventions (prestation_id, intervenant_id, date_prevue, heures_effectuees, statut) VALUES 
((SELECT id FROM prestations WHERE type = 'reguliere' LIMIT 1), 
 (SELECT id FROM intervenants WHERE email = 'julie.moreau@email.com'), 
 '2025-01-27 09:00:00+01', 2.0, 'validee'),
((SELECT id FROM prestations WHERE type = 'reguliere' LIMIT 1), 
 (SELECT id FROM intervenants WHERE email = 'julie.moreau@email.com'), 
 '2025-02-03 09:00:00+01', NULL, 'planifiee'),
((SELECT id FROM prestations WHERE type = 'ponctuelle' LIMIT 1), 
 (SELECT id FROM intervenants WHERE email = 'thomas.bernard@email.com'), 
 '2025-01-30 14:00:00+01', NULL, 'planifiee');

-- Factures de test
INSERT INTO factures (client_id, date_emission, montant_total, statut) VALUES 
((SELECT id FROM clients WHERE email = 'marie.dupont@email.com'), '2025-01-27', 50.00, 'envoyee');

-- Lignes de factures de test
INSERT INTO lignes_factures (facture_id, intervention_id, description, montant) VALUES 
((SELECT id FROM factures LIMIT 1), 
 (SELECT id FROM interventions WHERE statut = 'validee' LIMIT 1), 
 'Ménage standard - 2h effectuées le 27/01/2025', 50.00);

