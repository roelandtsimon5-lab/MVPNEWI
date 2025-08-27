import { useState, useEffect } from 'react';
import { Produit, ProduitFormData, PaginatedResponse, ApiResponse } from '@/types';

interface UseProduitsOptions {
  page?: number;
  limit?: number;
  search?: string;
  type_tarif?: string;
  autoFetch?: boolean;
}

export function useProduits(options: UseProduitsOptions = {}) {
  const { page = 1, limit = 10, search = '', type_tarif = '', autoFetch = true } = options;
  
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    count: 0,
  });

  const fetchProduits = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(type_tarif && { type_tarif }),
      });

      const response = await fetch(`/api/produits?${params}`);
      const result: PaginatedResponse<Produit> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des produits');
      }

      setProduits(result.data);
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

  const createProduit = async (produitData: ProduitFormData): Promise<Produit> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/produits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(produitData),
      });

      const result: ApiResponse<Produit> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création du produit');
      }

      // Rafraîchir la liste après création
      await fetchProduits();
      
      return result.data!;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateProduit = async (id: string, produitData: ProduitFormData): Promise<Produit> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/produits/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(produitData),
      });

      const result: ApiResponse<Produit> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la mise à jour du produit');
      }

      // Mettre à jour la liste locale
      setProduits(prev => prev.map(produit => 
        produit.id === id ? result.data! : produit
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

  const deleteProduit = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/produits/${id}`, {
        method: 'DELETE',
      });

      const result: ApiResponse<void> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression du produit');
      }

      // Retirer de la liste locale
      setProduits(prev => prev.filter(produit => produit.id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const duplicateProduit = async (produit: Produit): Promise<Produit> => {
    const duplicatedData: ProduitFormData = {
      nom: `${produit.nom} (Copie)`,
      description: produit.description || '',
      type_tarif: produit.type_tarif,
      prix: produit.prix,
    };

    return await createProduit(duplicatedData);
  };

  useEffect(() => {
    if (autoFetch) {
      fetchProduits();
    }
  }, [page, limit, search, type_tarif, autoFetch]);

  return {
    produits,
    loading,
    error,
    pagination,
    fetchProduits,
    createProduit,
    updateProduit,
    deleteProduit,
    duplicateProduit,
  };
}

// Hook pour récupérer un produit spécifique
export function useProduit(id: string) {
  const [produit, setProduit] = useState<Produit | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProduit = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/produits/${id}`);
      const result: ApiResponse<Produit> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement du produit');
      }

      setProduit(result.data!);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduit();
  }, [id]);

  return {
    produit,
    loading,
    error,
    fetchProduit,
  };
}

// Hook pour récupérer tous les produits (pour les sélecteurs)
export function useAllProduits() {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllProduits = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/produits?limit=1000');
      const result: PaginatedResponse<Produit> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors du chargement des produits');
      }

      setProduits(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllProduits();
  }, []);

  return {
    produits,
    loading,
    error,
    fetchAllProduits,
  };
}
