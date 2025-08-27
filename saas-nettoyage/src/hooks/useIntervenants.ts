import { useState, useEffect } from 'react';
import { Intervenant, IntervenantFormData, PaginatedResponse, ApiResponse } from '@/types';

interface UseIntervenantsOptions {
  page?: number;
  limit?: number;
  search?: string;
  statut?: string;
  autoFetch?: boolean;
}

export function useIntervenants(options: UseIntervenantsOptions = {}) {
  const { page = 1, limit = 10, search = '', statut = '', autoFetch = true } = options;
  
  const [intervenants, setIntervenants] = useState<Intervenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchIntervenants = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(statut && { statut }),
      });

      const response = await fetch(`/api/intervenants?${params}`);
      const result: PaginatedResponse<Intervenant> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des intervenants');
      }

      setIntervenants(result.data);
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

  const createIntervenant = async (intervenantData: IntervenantFormData): Promise<Intervenant> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/intervenants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(intervenantData),
      });

      const result: ApiResponse<Intervenant> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création de l\'intervenant');
      }

      // Rafraîchir la liste après création
      await fetchIntervenants();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateIntervenant = async (id: string, intervenantData: IntervenantFormData): Promise<Intervenant> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/intervenants/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(intervenantData),
      });

      const result: ApiResponse<Intervenant> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour de l\'intervenant');
      }

      // Mettre à jour la liste locale
      setIntervenants(prev => prev.map(intervenant => 
        intervenant.id === id ? result.data! : intervenant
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

  const deleteIntervenant = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/intervenants/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression de l\'intervenant');
      }

      // Retirer de la liste locale
      setIntervenants(prev => prev.filter(intervenant => intervenant.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatutIntervenant = async (id: string, nouveauStatut: 'actif' | 'inactif'): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      // Récupérer l'intervenant actuel
      const intervenant = intervenants.find(i => i.id === id);
      if (!intervenant) {
        throw new Error('Intervenant non trouvé');
      }

      // Mettre à jour avec le nouveau statut
      const intervenantData: IntervenantFormData = {
        nom: intervenant.nom,
        prenom: intervenant.prenom,
        email: intervenant.email,
        telephone: intervenant.telephone,
        adresse: intervenant.adresse,
        statut: nouveauStatut,
        type_contrat: intervenant.contrats_intervenants?.type || 'horaire',
        taux_horaire: intervenant.contrats_intervenants?.taux_horaire || undefined,
        taux_forfaitaire: intervenant.contrats_intervenants?.taux_forfaitaire || undefined,
      };

      await updateIntervenant(id, intervenantData);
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
      fetchIntervenants();
    }
  }, [page, limit, search, statut, autoFetch]);

  return {
    intervenants,
    loading,
    error,
    pagination,
    fetchIntervenants,
    createIntervenant,
    updateIntervenant,
    deleteIntervenant,
    toggleStatutIntervenant,
  };
}

// Hook pour récupérer un intervenant spécifique
export function useIntervenant(id: string) {
  const [intervenant, setIntervenant] = useState<Intervenant | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchIntervenant = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/intervenants/${id}`);
      const result: ApiResponse<Intervenant> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement de l\'intervenant');
      }

      setIntervenant(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntervenant();
  }, [id]);

  return {
    intervenant,
    loading,
    error,
    fetchIntervenant,
  };
}

// Hook pour récupérer tous les intervenants (pour les sélecteurs)
export function useAllIntervenants() {
  const [intervenants, setIntervenants] = useState<Intervenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllIntervenants = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/intervenants?limit=1000&statut=actif');
      const result: PaginatedResponse<Intervenant> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des intervenants');
      }

      setIntervenants(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllIntervenants();
  }, []);

  return {
    intervenants,
    loading,
    error,
    fetchAllIntervenants,
  };
}