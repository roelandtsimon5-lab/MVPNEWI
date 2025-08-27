import { useState, useEffect } from 'react';
import { Client, ClientFormData, PaginatedResponse, ApiResponse } from '@/types';

interface UseClientsOptions {
  page?: number;
  limit?: number;
  search?: string;
  autoFetch?: boolean;
}

export function useClients(options: UseClientsOptions = {}) {
  const { page = 1, limit = 10, search = '', autoFetch = true } = options;
  
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchClients = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
      });

      const response = await fetch(`/api/clients?${params}`);
      const result: PaginatedResponse<Client> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des clients');
      }

      setClients(result.data);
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

  const createClient = async (clientData: ClientFormData): Promise<Client> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      const result: ApiResponse<Client> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création du client');
      }

      // Rafraîchir la liste après création
      await fetchClients();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateClient = async (id: string, clientData: ClientFormData): Promise<Client> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clientData),
      });

      const result: ApiResponse<Client> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du client');
      }

      // Mettre à jour la liste locale
      setClients(prev => prev.map(client => 
        client.id === id ? result.data! : client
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

  const deleteClient = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression du client');
      }

      // Retirer de la liste locale
      setClients(prev => prev.filter(client => client.id !== id));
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
      fetchClients();
    }
  }, [page, limit, search, autoFetch]);

  return {
    clients,
    loading,
    error,
    pagination,
    fetchClients,
    createClient,
    updateClient,
    deleteClient,
  };
}

// Hook pour récupérer un client spécifique
export function useClient(id: string) {
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClient = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/clients/${id}`);
      const result: ApiResponse<Client> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement du client');
      }

      setClient(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClient();
  }, [id]);

  return {
    client,
    loading,
    error,
    fetchClient,
  };
}

// Hook pour récupérer tous les clients (pour les sélecteurs)
export function useAllClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllClients = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/clients?limit=1000');
      const result: PaginatedResponse<Client> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des clients');
      }

      setClients(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllClients();
  }, []);

  return {
    clients,
    loading,
    error,
    fetchAllClients,
  };
}