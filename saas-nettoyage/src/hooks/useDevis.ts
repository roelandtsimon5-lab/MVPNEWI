import { useState, useEffect } from 'react';
import { Devis, DevisFormData, PaginatedResponse, ApiResponse } from '@/types';

interface UseDevisOptions {
  page?: number;
  limit?: number;
  search?: string;
  statut?: string;
  client_id?: string;
  autoFetch?: boolean;
}

export function useDevis(options: UseDevisOptions = {}) {
  const { page = 1, limit = 10, search = '', statut = '', client_id = '', autoFetch = true } = options;
  
  const [devis, setDevis] = useState<Devis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchDevis = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(statut && { statut }),
        ...(client_id && { client_id }),
      });

      const response = await fetch(`/api/devis?${params}`);
      const result: PaginatedResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des devis');
      }

      setDevis(result.data);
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

  const createDevis = async (devisData: DevisFormData): Promise<Devis> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/devis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(devisData),
      });

      const result: ApiResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création du devis');
      }

      // Rafraîchir la liste après création
      await fetchDevis();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateDevis = async (id: string, devisData: DevisFormData): Promise<Devis> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/devis/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(devisData),
      });

      const result: ApiResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du devis');
      }

      // Mettre à jour la liste locale
      setDevis(prev => prev.map(d => 
        d.id === id ? result.data! : d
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

  const updateStatutDevis = async (id: string, statut: string): Promise<Devis> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/devis/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ statut }),
      });

      const result: ApiResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du statut');
      }

      // Mettre à jour la liste locale
      setDevis(prev => prev.map(d => 
        d.id === id ? result.data! : d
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

  const deleteDevis = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/devis/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression du devis');
      }

      // Retirer de la liste locale
      setDevis(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const duplicateDevis = async (devis: Devis): Promise<Devis> => {
    const duplicatedData: DevisFormData = {
      client_id: devis.client_id,
      date_devis: new Date().toISOString().split('T')[0],
      date_validite: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +30 jours
      taux_tva: devis.taux_tva,
      notes: devis.notes || '',
      conditions: devis.conditions || '',
      lignes: devis.lignes_devis?.map(ligne => ({
        produit_id: ligne.produit_id,
        quantite: ligne.quantite,
        prix_unitaire: ligne.prix_unitaire,
        remise: ligne.remise,
      })) || [],
    };

    return await createDevis(duplicatedData);
  };

  useEffect(() => {
    if (autoFetch) {
      fetchDevis();
    }
  }, [page, limit, search, statut, client_id, autoFetch]);

  return {
    devis,
    loading,
    error,
    pagination,
    fetchDevis,
    createDevis,
    updateDevis,
    updateStatutDevis,
    deleteDevis,
    duplicateDevis,
  };
}

// Hook pour récupérer un devis spécifique
export function useDevisDetail(id: string) {
  const [devis, setDevis] = useState<Devis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDevis = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/devis/${id}`);
      const result: ApiResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement du devis');
      }

      setDevis(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const updateStatut = async (statut: string): Promise<Devis> => {
    if (!id) throw new Error('ID du devis manquant');

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/devis/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ statut }),
      });

      const result: ApiResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du statut');
      }

      setDevis(result.data!);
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
    fetchDevis();
  }, [id]);

  return {
    devis,
    loading,
    error,
    fetchDevis,
    updateStatut,
  };
}

// Hook pour les statistiques des devis
export function useDevisStats() {
  const [stats, setStats] = useState({
    total: 0,
    brouillon: 0,
    envoye: 0,
    accepte: 0,
    refuse: 0,
    expire: 0,
    chiffreAffaires: 0,
    tauxAcceptation: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);

    try {
      // Récupérer tous les devis pour calculer les stats
      const response = await fetch('/api/devis?limit=1000');
      const result: PaginatedResponse<Devis> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des statistiques');
      }

      const devisList = result.data;
      const total = devisList.length;
      
      const statuts = devisList.reduce((acc, devis) => {
        acc[devis.statut] = (acc[devis.statut] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const chiffreAffaires = devisList
        .filter(d => d.statut === 'accepte')
        .reduce((sum, d) => sum + d.total_ttc, 0);

      const tauxAcceptation = total > 0 
        ? ((statuts.accepte || 0) / total) * 100 
        : 0;

      setStats({
        total,
        brouillon: statuts.brouillon || 0,
        envoye: statuts.envoye || 0,
        accepte: statuts.accepte || 0,
        refuse: statuts.refuse || 0,
        expire: statuts.expire || 0,
        chiffreAffaires,
        tauxAcceptation,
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

