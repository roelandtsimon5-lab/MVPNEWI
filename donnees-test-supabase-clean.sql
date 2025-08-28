INSERT INTO clients (nom, prenom, societe, adresse, email, telephone, code_postal, ville, siret) VALUES 
('Dupont', 'Marie', NULL, '123 Rue de la Paix', 'marie.dupont@email.com', '01.23.45.67.89', '75001', 'Paris', NULL),
('Martin', 'Pierre', 'SARL Martin & Fils', '456 Avenue des Champs', 'contact@martin-fils.fr', '04.78.90.12.34', '69000', 'Lyon', '12345678901234'),
('Leroy', 'Sophie', NULL, '789 Boulevard du Centre', 'sophie.leroy@gmail.com', '04.91.23.45.67', '13000', 'Marseille', NULL),
('Entreprise ABC', 'Direction', 'ABC Corporation', '321 Rue du Commerce', 'admin@abc-corp.fr', '05.56.78.90.12', '33000', 'Bordeaux', 'FR12345678901');

INSERT INTO intervenants (nom, prenom, email, telephone, adresse, statut, contrat_id) VALUES 
('Moreau', 'Julie', 'julie.moreau@email.com', '06.12.34.56.78', '15 Rue des Fleurs, 75010 Paris', 'actif', (SELECT id FROM contrats_intervenants WHERE type = 'horaire' LIMIT 1)),
('Bernard', 'Thomas', 'thomas.bernard@email.com', '06.23.45.67.89', '28 Avenue de la République, 69002 Lyon', 'actif', (SELECT id FROM contrats_intervenants WHERE type = 'horaire' LIMIT 1)),
('Petit', 'Camille', 'camille.petit@email.com', '06.34.56.78.90', '42 Place du Marché, 13001 Marseille', 'actif', (SELECT id FROM contrats_intervenants WHERE type = 'forfaitaire' LIMIT 1));

INSERT INTO devis (numero_devis, client_id, date_devis, date_validite, statut, total_ht, taux_tva, montant_tva, total_ttc, notes) VALUES 
('DEV-2025-001', (SELECT id FROM clients WHERE email = 'marie.dupont@email.com'), '2025-01-15', '2025-02-15', 'accepte', 50.00, 20.00, 10.00, 60.00, 'Ménage hebdomadaire'),
('DEV-2025-002', (SELECT id FROM clients WHERE email = 'contact@martin-fils.fr'), '2025-01-20', '2025-02-20', 'envoye', 150.00, 20.00, 30.00, 180.00, 'Nettoyage bureaux'),
('DEV-2025-003', (SELECT id FROM clients WHERE email = 'sophie.leroy@gmail.com'), '2025-01-25', '2025-02-25', 'brouillon', 75.00, 20.00, 15.00, 90.00, 'Ménage ponctuel');

INSERT INTO lignes_devis (devis_id, produit_id, quantite, prix_unitaire, total_ligne) VALUES 
((SELECT id FROM devis WHERE numero_devis = 'DEV-2025-001'), (SELECT id FROM produits WHERE nom = 'Ménage standard'), 1, 50.00, 50.00),
((SELECT id FROM devis WHERE numero_devis = 'DEV-2025-002'), (SELECT id FROM produits WHERE nom = 'Forfait bureau moyen'), 1, 150.00, 150.00),
((SELECT id FROM devis WHERE numero_devis = 'DEV-2025-003'), (SELECT id FROM produits WHERE nom = 'Ménage standard'), 1, 75.00, 75.00);

INSERT INTO prestations (client_id, devis_id, nom, description, type, frequence, statut, date_debut, date_fin, duree_estimee, prix_unitaire, mode_facturation) VALUES 
((SELECT id FROM clients WHERE email = 'marie.dupont@email.com'), (SELECT id FROM devis WHERE numero_devis = 'DEV-2025-001'), 'Ménage hebdomadaire Marie', 'Ménage standard chaque semaine', 'reguliere', 'hebdomadaire', 'active', '2025-01-27', '2025-12-31', 120, 50.00, 'forfait'),
((SELECT id FROM clients WHERE email = 'contact@martin-fils.fr'), (SELECT id FROM devis WHERE numero_devis = 'DEV-2025-002'), 'Nettoyage bureaux Martin', 'Nettoyage des bureaux', 'ponctuelle', NULL, 'active', NULL, NULL, 150, 150.00, 'forfait'),
((SELECT id FROM clients WHERE email = 'sophie.leroy@gmail.com'), (SELECT id FROM devis WHERE numero_devis = 'DEV-2025-003'), 'Ménage ponctuel Sophie', 'Ménage une fois', 'ponctuelle', NULL, 'active', NULL, NULL, 120, 75.00, 'forfait');

INSERT INTO interventions (prestation_id, intervenant_id, date_intervention, heure_debut, heure_fin, duree_estimee, duree_reelle, statut, notes) VALUES 
((SELECT id FROM prestations WHERE nom = 'Ménage hebdomadaire Marie'), (SELECT id FROM intervenants WHERE email = 'julie.moreau@email.com'), '2025-01-27', '09:00', '11:00', 120, 120, 'validee', 'Intervention terminée avec succès'),
((SELECT id FROM prestations WHERE nom = 'Ménage hebdomadaire Marie'), (SELECT id FROM intervenants WHERE email = 'julie.moreau@email.com'), '2025-02-03', '09:00', '11:00', 120, NULL, 'planifiee', 'Prochaine intervention'),
((SELECT id FROM prestations WHERE nom = 'Nettoyage bureaux Martin'), (SELECT id FROM intervenants WHERE email = 'thomas.bernard@email.com'), '2025-01-30', '14:00', '16:30', 150, NULL, 'planifiee', 'Intervention prévue'),
((SELECT id FROM prestations WHERE nom = 'Ménage ponctuel Sophie'), (SELECT id FROM intervenants WHERE email = 'camille.petit@email.com'), '2025-02-01', '10:00', '12:00', 120, NULL, 'planifiee', 'Ménage ponctuel');

INSERT INTO factures (numero_facture, client_id, date_facture, date_echeance, total_ht, taux_tva, montant_tva, total_ttc, statut, notes) VALUES 
('FAC-202501-0001', (SELECT id FROM clients WHERE email = 'marie.dupont@email.com'), '2025-01-27', '2025-02-26', 50.00, 20.00, 10.00, 60.00, 'envoyee', 'Facture pour ménage du 27/01/2025');

INSERT INTO lignes_factures (facture_id, intervention_id, description, montant) VALUES 
((SELECT id FROM factures WHERE numero_facture = 'FAC-202501-0001'), (SELECT id FROM interventions WHERE statut = 'validee' LIMIT 1), 'Ménage standard - 2h effectuées le 27/01/2025', 50.00);

