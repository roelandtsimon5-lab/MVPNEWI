import { useState, useEffect } from 'react';
import { Prestation, PrestationFormData, PaginatedResponse, ApiResponse } from '@/types';

interface UsePrestationsOptions {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  statut?: string;
  client_id?: string;
  autoFetch?: boolean;
}

export function usePrestations(options: UsePrestationsOptions = {}) {
  const { page = 1, limit = 10, search = '', type = '', statut = '', client_id = '', autoFetch = true } = options;
  
  const [prestations, setPrestations] = useState<Prestation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchPrestations = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(type && { type }),
        ...(statut && { statut }),
        ...(client_id && { client_id }),
      });

      const response = await fetch(`/api/prestations?${params}`);
      const result: PaginatedResponse<Prestation> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des prestations');
      }

      setPrestations(result.data);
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

  const createPrestation = async (prestationData: PrestationFormData): Promise<Prestation> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/prestations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prestationData),
      });

      const result: ApiResponse<Prestation> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création de la prestation');
      }

      // Rafraîchir la liste après création
      await fetchPrestations();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updatePrestation = async (id: string, prestationData: PrestationFormData): Promise<Prestation> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/prestations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prestationData),
      });

      const result: ApiResponse<Prestation> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour de la prestation');
      }

      // Mettre à jour la liste locale
      setPrestations(prev => prev.map(p => 
        p.id === id ? result.data! : p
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

  const deletePrestation = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/prestations/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression de la prestation');
      }

      // Retirer de la liste locale
      setPrestations(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createFromDevis = async (devisId: string, prestationData: Partial<PrestationFormData>): Promise<Prestation> => {
    const fullData: PrestationFormData = {
      ...prestationData,
      devis_id: devisId,
    } as PrestationFormData;

    return await createPrestation(fullData);
  };

  useEffect(() => {
    if (autoFetch) {
      fetchPrestations();
    }
  }, [page, limit, search, type, statut, client_id, autoFetch]);

  return {
    prestations,
    loading,
    error,
    pagination,
    fetchPrestations,
    createPrestation,
    updatePrestation,
    deletePrestation,
    createFromDevis,
  };
}

// Hook pour récupérer une prestation spécifique
export function usePrestation(id: string) {
  const [prestation, setPrestation] = useState<Prestation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrestation = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/prestations/${id}`);
      const result: ApiResponse<Prestation> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement de la prestation');
      }

      setPrestation(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrestation();
  }, [id]);

  return {
    prestation,
    loading,
    error,
    fetchPrestation,
  };
}

// Hook pour récupérer toutes les prestations actives (sans pagination)
export function useAllPrestations() {
  const [prestations, setPrestations] = useState<Prestation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllPrestations = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/prestations?limit=1000&statut=active');
      const result: PaginatedResponse<Prestation> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des prestations');
      }

      setPrestations(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPrestations();
  }, []);

  return {
    prestations,
    loading,
    error,
    fetchAllPrestations,
  };
}

// Hook pour les statistiques des prestations
export function usePrestationsStats() {
  const [stats, setStats] = useState({
    total: 0,
    actives: 0,
    suspendues: 0,
    terminees: 0,
    regulieres: 0,
    ponctuelles: 0,
    chiffreAffairesEstime: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/prestations?limit=1000');
      const result: PaginatedResponse<Prestation> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des statistiques');
      }

      const prestationsList = result.data;
      const total = prestationsList.length;
      
      const statuts = prestationsList.reduce((acc, prestation) => {
        acc[prestation.statut] = (acc[prestation.statut] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const types = prestationsList.reduce((acc, prestation) => {
        acc[prestation.type] = (acc[prestation.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const chiffreAffairesEstime = prestationsList
        .filter(p => p.statut === 'active')
        .reduce((sum, p) => sum + (p.prix_unitaire || 0), 0);

      setStats({
        total,
        actives: statuts.active || 0,
        suspendues: statuts.suspendue || 0,
        terminees: statuts.terminee || 0,
        regulieres: types.reguliere || 0,
        ponctuelles: types.ponctuelle || 0,
        chiffreAffairesEstime,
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

