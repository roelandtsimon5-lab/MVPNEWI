import { useState, useEffect } from 'react';
import { Intervention, InterventionFormData, PaginatedResponse, ApiResponse } from '@/types';

interface UseInterventionsOptions {
  page?: number;
  limit?: number;
  search?: string;
  statut?: string;
  intervenant_id?: string;
  prestation_id?: string;
  date_debut?: string;
  date_fin?: string;
  autoFetch?: boolean;
}

export function useInterventions(options: UseInterventionsOptions = {}) {
  const { 
    page = 1, 
    limit = 10, 
    search = '', 
    statut = '', 
    intervenant_id = '', 
    prestation_id = '',
    date_debut = '',
    date_fin = '',
    autoFetch = true 
  } = options;
  
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchInterventions = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(statut && { statut }),
        ...(intervenant_id && { intervenant_id }),
        ...(prestation_id && { prestation_id }),
        ...(date_debut && { date_debut }),
        ...(date_fin && { date_fin }),
      });

      const response = await fetch(`/api/interventions?${params}`);
      const result: PaginatedResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des interventions');
      }

      setInterventions(result.data);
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

  const createIntervention = async (interventionData: InterventionFormData): Promise<Intervention> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/interventions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(interventionData),
      });

      const result: ApiResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création de l\'intervention');
      }

      // Rafraîchir la liste après création
      await fetchInterventions();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateIntervention = async (id: string, interventionData: InterventionFormData): Promise<Intervention> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interventions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(interventionData),
      });

      const result: ApiResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour de l\'intervention');
      }

      // Mettre à jour la liste locale
      setInterventions(prev => prev.map(i => 
        i.id === id ? result.data! : i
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

  const updateStatutIntervention = async (
    id: string, 
    statut: string, 
    duree_reelle?: number, 
    notes?: string
  ): Promise<Intervention> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interventions/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ statut, duree_reelle, notes }),
      });

      const result: ApiResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du statut');
      }

      // Mettre à jour la liste locale
      setInterventions(prev => prev.map(i => 
        i.id === id ? result.data! : i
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

  const deleteIntervention = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interventions/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression de l\'intervention');
      }

      // Retirer de la liste locale
      setInterventions(prev => prev.filter(i => i.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const assignIntervenant = async (id: string, intervenantId: string): Promise<Intervention> => {
    const intervention = interventions.find(i => i.id === id);
    if (!intervention) {
      throw new Error('Intervention non trouvée');
    }

    const updateData: InterventionFormData = {
      prestation_id: intervention.prestation_id,
      intervenant_id: intervenantId,
      date_intervention: intervention.date_intervention,
      heure_debut: intervention.heure_debut,
      heure_fin: intervention.heure_fin || undefined,
      duree_estimee: intervention.duree_estimee || undefined,
      duree_reelle: intervention.duree_reelle || undefined,
      notes: intervention.notes || '',
    };

    return await updateIntervention(id, updateData);
  };

  useEffect(() => {
    if (autoFetch) {
      fetchInterventions();
    }
  }, [page, limit, search, statut, intervenant_id, prestation_id, date_debut, date_fin, autoFetch]);

  return {
    interventions,
    loading,
    error,
    pagination,
    fetchInterventions,
    createIntervention,
    updateIntervention,
    updateStatutIntervention,
    deleteIntervention,
    assignIntervenant,
  };
}

// Hook pour récupérer une intervention spécifique
export function useIntervention(id: string) {
  const [intervention, setIntervention] = useState<Intervention | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchIntervention = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interventions/${id}`);
      const result: ApiResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement de l\'intervention');
      }

      setIntervention(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const updateStatut = async (
    statut: string, 
    duree_reelle?: number, 
    notes?: string
  ): Promise<Intervention> => {
    if (!id) throw new Error('ID de l\'intervention manquant');

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interventions/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ statut, duree_reelle, notes }),
      });

      const result: ApiResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du statut');
      }

      setIntervention(result.data!);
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
    fetchIntervention();
  }, [id]);

  return {
    intervention,
    loading,
    error,
    fetchIntervention,
    updateStatut,
  };
}

// Hook pour les interventions du planning (vue calendrier)
export function useInterventionsPlanning(date_debut: string, date_fin: string) {
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInterventionsPlanning = async () => {
    if (!date_debut || !date_fin) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: '1000', // Récupérer toutes les interventions de la période
        date_debut,
        date_fin,
      });

      const response = await fetch(`/api/interventions?${params}`);
      const result: PaginatedResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement du planning');
      }

      setInterventions(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterventionsPlanning();
  }, [date_debut, date_fin]);

  return {
    interventions,
    loading,
    error,
    fetchInterventionsPlanning,
  };
}

// Hook pour les statistiques des interventions
export function useInterventionsStats() {
  const [stats, setStats] = useState({
    total: 0,
    planifiees: 0,
    en_cours: 0,
    terminees: 0,
    validees: 0,
    annulees: 0,
    heuresRealisees: 0,
    tauxRealisation: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/interventions?limit=1000');
      const result: PaginatedResponse<Intervention> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des statistiques');
      }

      const interventionsList = result.data;
      const total = interventionsList.length;
      
      const statuts = interventionsList.reduce((acc, intervention) => {
        acc[intervention.statut] = (acc[intervention.statut] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const heuresRealisees = interventionsList
        .filter(i => i.duree_reelle)
        .reduce((sum, i) => sum + (i.duree_reelle || 0), 0);

      const tauxRealisation = total > 0 
        ? ((statuts.validee || 0) / total) * 100 
        : 0;

      setStats({
        total,
        planifiees: statuts.planifiee || 0,
        en_cours: statuts.en_cours || 0,
        terminees: statuts.terminee || 0,
        validees: statuts.validee || 0,
        annulees: statuts.annulee || 0,
        heuresRealisees,
        tauxRealisation,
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

