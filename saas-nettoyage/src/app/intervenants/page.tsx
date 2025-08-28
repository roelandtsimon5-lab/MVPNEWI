'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import IntervenantList from '@/components/intervenants/IntervenantList';
import IntervenantForm from '@/components/intervenants/IntervenantForm';
import { useIntervenants } from '@/hooks/useIntervenants';
import { Intervenant, IntervenantFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

export default function IntervenantsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedIntervenant, setSelectedIntervenant] = useState<Intervenant | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statutFilter, setStatutFilter] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    intervenants,
    loading,
    error,
    pagination,
    createIntervenant,
    updateIntervenant,
    deleteIntervenant,
    toggleStatutIntervenant,
  } = useIntervenants({
    page: currentPage,
    limit: 10,
    search: searchTerm,
    statut: statutFilter === 'tous' ? '' : statutFilter,
  });

  const handleCreateIntervenant = () => {
    setSelectedIntervenant(null);
    setViewMode('create');
  };

  const handleEditIntervenant = (intervenant: Intervenant) => {
    setSelectedIntervenant(intervenant);
    setViewMode('edit');
  };

  const handleViewIntervenant = (intervenant: Intervenant) => {
    setSelectedIntervenant(intervenant);
    setViewMode('view');
  };

  const handleDeleteIntervenant = async (intervenant: Intervenant) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'intervenant ${intervenant.prenom} ${intervenant.nom} ?`)) {
      try {
        await deleteIntervenant(intervenant.id);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const handleToggleStatut = async (intervenant: Intervenant) => {
    const nouveauStatut = intervenant.statut === 'actif' ? 'inactif' : 'actif';
    const action = nouveauStatut === 'actif' ? 'activer' : 'désactiver';
    
    if (window.confirm(`Êtes-vous sûr de vouloir ${action} ${intervenant.prenom} ${intervenant.nom} ?`)) {
      try {
        await toggleStatutIntervenant(intervenant.id, nouveauStatut);
      } catch (error) {
        console.error('Erreur lors du changement de statut:', error);
      }
    }
  };

  const handleSubmitIntervenant = async (data: IntervenantFormData) => {
    try {
      if (viewMode === 'create') {
        await createIntervenant(data);
      } else if (viewMode === 'edit' && selectedIntervenant) {
        await updateIntervenant(selectedIntervenant.id, data);
      }
      setViewMode('list');
      setSelectedIntervenant(null);
    } catch (error) {
      // L'erreur est gérée dans le hook et affichée dans le formulaire
      throw error;
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedIntervenant(null);
  };

  const handleSearch = (search: string) => {
    setSearchTerm(search);
    setCurrentPage(1);
  };

  const handleFilterStatut = (statut: string) => {
    setStatutFilter(statut);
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
                <h1 className="text-2xl font-bold text-gray-900">Nouvel intervenant</h1>
                <p className="text-gray-600">Créer une nouvelle fiche intervenant</p>
              </div>
            </div>
            <IntervenantForm
              onSubmit={handleSubmitIntervenant}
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
                <h1 className="text-2xl font-bold text-gray-900">Modifier l'intervenant</h1>
                <p className="text-gray-600">
                  {selectedIntervenant?.prenom} {selectedIntervenant?.nom}
                </p>
              </div>
            </div>
            <IntervenantForm
              intervenant={selectedIntervenant!}
              onSubmit={handleSubmitIntervenant}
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
                  {selectedIntervenant?.prenom} {selectedIntervenant?.nom}
                </h1>
                <p className="text-gray-600">Détails de l'intervenant</p>
              </div>
            </div>
            
            {selectedIntervenant && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Informations personnelles</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-500">Nom complet</span>
                      <p className="font-medium">{selectedIntervenant.prenom} {selectedIntervenant.nom}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Email</span>
                      <p className="font-medium">{selectedIntervenant.email}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Téléphone</span>
                      <p className="font-medium">{selectedIntervenant.telephone}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Adresse</span>
                      <p className="font-medium">{selectedIntervenant.adresse}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Statut</span>
                      <p className="font-medium">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          selectedIntervenant.statut === 'actif' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedIntervenant.statut === 'actif' ? 'Actif' : 'Inactif'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Informations de contrat</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-500">Type de contrat</span>
                      <p className="font-medium">
                        {selectedIntervenant.contrats_intervenants?.type === 'horaire' ? 'Taux horaire' : 'Taux forfaitaire'}
                      </p>
                    </div>
                    {selectedIntervenant.contrats_intervenants?.type === 'horaire' && (
                      <div>
                        <span className="text-sm text-gray-500">Taux horaire</span>
                        <p className="font-medium">{selectedIntervenant.contrats_intervenants.taux_horaire}€/h</p>
                      </div>
                    )}
                    {selectedIntervenant.contrats_intervenants?.type === 'forfaitaire' && (
                      <div>
                        <span className="text-sm text-gray-500">Taux forfaitaire</span>
                        <p className="font-medium">{selectedIntervenant.contrats_intervenants.taux_forfaitaire}€</p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-gray-500">Créé le</span>
                      <p className="font-medium">
                        {new Date(selectedIntervenant.created_at).toLocaleDateString('fr-FR')}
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
          <IntervenantList
            intervenants={intervenants}
            loading={loading}
            pagination={pagination}
            onSearch={handleSearch}
            onFilterStatut={handleFilterStatut}
            onPageChange={handlePageChange}
            onCreateIntervenant={handleCreateIntervenant}
            onEditIntervenant={handleEditIntervenant}
            onViewIntervenant={handleViewIntervenant}
            onDeleteIntervenant={handleDeleteIntervenant}
            onToggleStatut={handleToggleStatut}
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

