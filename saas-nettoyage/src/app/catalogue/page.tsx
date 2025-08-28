'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProduitList from '@/components/produits/ProduitList';
import ProduitForm from '@/components/produits/ProduitForm';
import { useProduits } from '@/hooks/useProduits';
import { Produit, ProduitFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

export default function CataloguePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedProduit, setSelectedProduit] = useState<Produit | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    produits,
    loading,
    error,
    pagination,
    createProduit,
    updateProduit,
    deleteProduit,
    duplicateProduit,
  } = useProduits({
    page: currentPage,
    limit: 10,
    search: searchTerm,
    type_tarif: typeFilter === 'tous' ? '' : typeFilter,
  });

  const handleCreateProduit = () => {
    setSelectedProduit(null);
    setViewMode('create');
  };

  const handleEditProduit = (produit: Produit) => {
    setSelectedProduit(produit);
    setViewMode('edit');
  };

  const handleViewProduit = (produit: Produit) => {
    setSelectedProduit(produit);
    setViewMode('view');
  };

  const handleDeleteProduit = async (produit: Produit) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le service "${produit.nom}" ?`)) {
      try {
        await deleteProduit(produit.id);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const handleDuplicateProduit = async (produit: Produit) => {
    try {
      await duplicateProduit(produit);
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
    }
  };

  const handleSubmitProduit = async (data: ProduitFormData) => {
    try {
      if (viewMode === 'create') {
        await createProduit(data);
      } else if (viewMode === 'edit' && selectedProduit) {
        await updateProduit(selectedProduit.id, data);
      }
      setViewMode('list');
      setSelectedProduit(null);
    } catch (error) {
      // L'erreur est gérée dans le hook et affichée dans le formulaire
      throw error;
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedProduit(null);
  };

  const handleSearch = (search: string) => {
    setSearchTerm(search);
    setCurrentPage(1);
  };

  const handleFilterType = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'create':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={handleCancel}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Nouveau service</h1>
                <p className="text-gray-600">Créer un nouveau service dans le catalogue</p>
              </div>
            </div>
            <ProduitForm
              onSubmit={handleSubmitProduit}
              onCancel={handleCancel}
              isLoading={loading}
            />
          </div>
        );

      case 'edit':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={handleCancel}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Modifier le service</h1>
                <p className="text-gray-600">{selectedProduit?.nom}</p>
              </div>
            </div>
            <ProduitForm
              produit={selectedProduit!}
              onSubmit={handleSubmitProduit}
              onCancel={handleCancel}
              isLoading={loading}
            />
          </div>
        );

      case 'view':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={handleCancel}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {selectedProduit?.nom}
                </h1>
                <p className="text-gray-600">Détails du service</p>
              </div>
            </div>
            
            {selectedProduit && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Informations du service</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-500">Nom du service</span>
                      <p className="font-medium">{selectedProduit.nom}</p>
                    </div>
                    {selectedProduit.description && (
                      <div>
                        <span className="text-sm text-gray-500">Description</span>
                        <p className="font-medium">{selectedProduit.description}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-gray-500">Type de tarification</span>
                      <p className="font-medium">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          selectedProduit.type_tarif === 'forfait' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {selectedProduit.type_tarif === 'forfait' ? 'Forfaitaire' : 'Horaire'}
                        </span>
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Prix</span>
                      <p className="font-medium text-lg">
                        {selectedProduit.prix.toFixed(2)}€
                        {selectedProduit.type_tarif === 'heure' && '/h'}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Créé le</span>
                      <p className="font-medium">
                        {new Date(selectedProduit.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
                  <div className="space-y-3">
                    <Button 
                      onClick={() => handleEditProduit(selectedProduit)}
                      className="w-full"
                    >
                      Modifier ce service
                    </Button>
                    <Button 
                      onClick={() => handleDuplicateProduit(selectedProduit)}
                      variant="outline"
                      className="w-full"
                    >
                      Dupliquer ce service
                    </Button>
                    <div className="pt-4 border-t">
                      <p className="text-sm text-gray-600 mb-2">
                        💡 <strong>Utilisation dans les devis</strong>
                      </p>
                      <p className="text-sm text-gray-500">
                        Ce service peut être ajouté à vos devis pour faciliter la création d'offres standardisées.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return (
          <ProduitList
            produits={produits}
            loading={loading}
            pagination={pagination}
            onSearch={handleSearch}
            onFilterType={handleFilterType}
            onPageChange={handlePageChange}
            onCreateProduit={handleCreateProduit}
            onEditProduit={handleEditProduit}
            onViewProduit={handleViewProduit}
            onDeleteProduit={handleDeleteProduit}
            onDuplicateProduit={handleDuplicateProduit}
          />
        );
    }
  };

  return (
    <DashboardLayout>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600">{error}</p>
        </div>
      )}
      {renderContent()}
    </DashboardLayout>
  );
}

