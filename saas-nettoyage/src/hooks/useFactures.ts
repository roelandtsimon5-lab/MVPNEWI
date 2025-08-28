import { useState, useEffect } from 'react';
import { Facture, PaginatedResponse, ApiResponse } from '@/types';

interface UseFacturesOptions {
  page?: number;
  limit?: number;
  search?: string;
  statut?: string;
  client_id?: string;
  date_debut?: string;
  date_fin?: string;
  autoFetch?: boolean;
}

export function useFactures(options: UseFacturesOptions = {}) {
  const { 
    page = 1, 
    limit = 10, 
    search = '', 
    statut = '', 
    client_id = '',
    date_debut = '',
    date_fin = '',
    autoFetch = true 
  } = options;
  
  const [factures, setFactures] = useState<Facture[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchFactures = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(statut && { statut }),
        ...(client_id && { client_id }),
        ...(date_debut && { date_debut }),
        ...(date_fin && { date_fin }),
      });

      const response = await fetch(`/api/factures?${params}`);
      const result: PaginatedResponse<Facture> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des factures');
      }

      setFactures(result.data);
      setPagination({
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        count: result.count,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const genererFactures = async (periode: string, client_ids?: string[]): Promise<Facture[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/factures', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ periode, client_ids }),
      });

      const result: ApiResponse<Facture[]> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la génération des factures');
      }

      // Rafraîchir la liste après génération
      await fetchFactures();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateFacture = async (
    id: string, 
    updates: { statut?: string; date_echeance?: string; notes?: string }
  ): Promise<Facture> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/factures/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const result: ApiResponse<Facture> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour de la facture');
      }

      // Mettre à jour la liste locale
      setFactures(prev => prev.map(f => 
        f.id === id ? result.data! : f
      ));

      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const marquerCommePaye = async (id: string): Promise<Facture> => {
    return await updateFacture(id, { statut: 'payee' });
  };

  const marquerCommeEnvoyee = async (id: string): Promise<Facture> => {
    return await updateFacture(id, { statut: 'envoyee' });
  };

  const deleteFacture = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/factures/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression de la facture');
      }

      // Retirer de la liste locale
      setFactures(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchFactures();
    }
  }, [page, limit, search, statut, client_id, date_debut, date_fin, autoFetch]);

  return {
    factures,
    loading,
    error,
    pagination,
    fetchFactures,
    genererFactures,
    updateFacture,
    marquerCommePaye,
    marquerCommeEnvoyee,
    deleteFacture,
  };
}

// Hook pour récupérer une facture spécifique
export function useFacture(id: string) {
  const [facture, setFacture] = useState<Facture | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFacture = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/factures/${id}`);
      const result: ApiResponse<Facture> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement de la facture');
      }

      setFacture(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const updateStatut = async (statut: string): Promise<Facture> => {
    if (!id) throw new Error('ID de la facture manquant');

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/factures/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ statut }),
      });

      const result: ApiResponse<Facture> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du statut');
      }

      setFacture(result.data!);
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacture();
  }, [id]);

  return {
    facture,
    loading,
    error,
    fetchFacture,
    updateStatut,
  };
}

// Hook pour les statistiques des factures
export function useFacturesStats() {
  const [stats, setStats] = useState({
    total: 0,
    brouillon: 0,
    envoyees: 0,
    payees: 0,
    chiffreAffaires: 0,
    enAttentePaiement: 0,
    tauxPaiement: 0,
    delaiMoyenPaiement: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/factures?limit=1000');
      const result: PaginatedResponse<Facture> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des statistiques');
      }

      const facturesList = result.data;
      const total = facturesList.length;
      
      const statuts = facturesList.reduce((acc, facture) => {
        acc[facture.statut] = (acc[facture.statut] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const chiffreAffaires = facturesList
        .filter(f => f.statut === 'payee')
        .reduce((sum, f) => sum + f.total_ttc, 0);

      const enAttentePaiement = facturesList
        .filter(f => f.statut === 'envoyee')
        .reduce((sum, f) => sum + f.total_ttc, 0);

      const tauxPaiement = total > 0 
        ? ((statuts.payee || 0) / total) * 100 
        : 0;

      // Calcul du délai moyen de paiement (approximatif)
      const facturesPayees = facturesList.filter(f => f.statut === 'payee' && f.date_paiement);
      const delaiMoyenPaiement = facturesPayees.length > 0
        ? facturesPayees.reduce((sum, f) => {
            const dateFacture = new Date(f.date_facture);
            const datePaiement = new Date(f.date_paiement!);
            const delai = Math.ceil((datePaiement.getTime() - dateFacture.getTime()) / (1000 * 60 * 60 * 24));
            return sum + delai;
          }, 0) / facturesPayees.length
        : 0;

      setStats({
        total,
        brouillon: statuts.brouillon || 0,
        envoyees: statuts.envoyee || 0,
        payees: statuts.payee || 0,
        chiffreAffaires,
        enAttentePaiement,
        tauxPaiement,
        delaiMoyenPaiement,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    error,
    fetchStats,
  };
}

// Hook pour vérifier les interventions facturables
export function useInterventionsFacturables() {
  const [interventionsFacturables, setInterventionsFacturables] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInterventionsFacturables = async (periode?: string) => {
    setLoading(true);
    setError(null);

    try {
      let url = '/api/interventions?statut=validee&limit=1000';
      
      if (periode) {
        const [year, month] = periode.split('-');
        const dateDebut = new Date(parseInt(year), parseInt(month) - 1, 1).toISOString().split('T')[0];
        const dateFin = new Date(parseInt(year), parseInt(month), 0).toISOString().split('T')[0];
        url += `&date_debut=${dateDebut}&date_fin=${dateFin}`;
      }

      const response = await fetch(url);
      const result: PaginatedResponse<any> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des interventions');
      }

      // Filtrer les interventions non encore facturées
      const nonFacturees = result.data.filter((intervention: any) => !intervention.facture_id);
      
      // Grouper par client
      const parClient = nonFacturees.reduce((acc: any, intervention: any) => {
        const clientId = intervention.prestations?.client_id;
        if (!clientId) return acc;

        if (!acc[clientId]) {
          acc[clientId] = {
            client: intervention.prestations?.clients,
            interventions: [],
            montantTotal: 0,
          };
        }

        let montant = 0;
        if (intervention.prestations?.mode_facturation === 'heure') {
          const duree = intervention.duree_reelle || intervention.duree_estimee || 0;
          montant = duree * (intervention.prestations?.prix_unitaire || 0);
        } else {
          montant = intervention.prestations?.prix_unitaire || 0;
        }

        acc[clientId].interventions.push(intervention);
        acc[clientId].montantTotal += montant;
        return acc;
      }, {});

      setInterventionsFacturables(Object.values(parClient));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return {
    interventionsFacturables,
    loading,
    error,
    fetchInterventionsFacturables,
  };
}

