'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DevisList from '@/components/devis/DevisList';
import DevisForm from '@/components/devis/DevisForm';
import { useDevis } from '@/hooks/useDevis';
import { Devis, DevisFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, FileText, TrendingUp, Clock, CheckCircle } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

export default function DevisPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDevis, setSelectedDevis] = useState<Devis | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statutFilter, setStatutFilter] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    devis,
    loading,
    error,
    pagination,
    createDevis,
    updateDevis,
    updateStatutDevis,
    deleteDevis,
    duplicateDevis,
  } = useDevis({
    page: currentPage,
    limit: 10,
    search: searchTerm,
    statut: statutFilter === 'tous' ? '' : statutFilter,
  });

  const handleCreateDevis = () => {
    setSelectedDevis(null);
    setViewMode('create');
  };

  const handleEditDevis = (devis: Devis) => {
    setSelectedDevis(devis);
    setViewMode('edit');
  };

  const handleViewDevis = (devis: Devis) => {
    setSelectedDevis(devis);
    setViewMode('view');
  };

  const handleDeleteDevis = async (devis: Devis) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le devis ${devis.numero_devis} ?`)) {
      try {
        await deleteDevis(devis.id);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const handleDuplicateDevis = async (devis: Devis) => {
    try {
      await duplicateDevis(devis);
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
    }
  };

  const handleChangeStatut = async (devis: Devis, statut: string) => {
    try {
      await updateStatutDevis(devis.id, statut);
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
    }
  };

  const handleSubmitDevis = async (data: DevisFormData) => {
    try {
      if (viewMode === 'create') {
        await createDevis(data);
      } else if (viewMode === 'edit' && selectedDevis) {
        await updateDevis(selectedDevis.id, data);
      }
      setViewMode('list');
      setSelectedDevis(null);
    } catch (error) {
      // L'erreur est gérée dans le hook et affichée dans le formulaire
      throw error;
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedDevis(null);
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

  // Calculer les statistiques
  const stats = {
    total: devis.length,
    brouillon: devis.filter(d => d.statut === 'brouillon').length,
    envoye: devis.filter(d => d.statut === 'envoye').length,
    accepte: devis.filter(d => d.statut === 'accepte').length,
    chiffreAffaires: devis.filter(d => d.statut === 'accepte').reduce((sum, d) => sum + d.total_ttc, 0),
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
                <h1 className="text-2xl font-bold text-gray-900">Nouveau devis</h1>
                <p className="text-gray-600">Créer un nouveau devis pour un client</p>
              </div>
            </div>
            <DevisForm
              onSubmit={handleSubmitDevis}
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
                <h1 className="text-2xl font-bold text-gray-900">Modifier le devis</h1>
                <p className="text-gray-600">{selectedDevis?.numero_devis}</p>
              </div>
            </div>
            <DevisForm
              devis={selectedDevis!}
              onSubmit={handleSubmitDevis}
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
                  {selectedDevis?.numero_devis}
                </h1>
                <p className="text-gray-600">Détails du devis</p>
              </div>
            </div>
            
            {selectedDevis && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Informations principales */}
                <div className="lg:col-span-2 space-y-6">
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Informations du devis</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-gray-500">Numéro</span>
                        <p className="font-medium">{selectedDevis.numero_devis}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Client</span>
                        <p className="font-medium">{selectedDevis.clients?.nom}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Date du devis</span>
                        <p className="font-medium">
                          {new Date(selectedDevis.date_devis).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Date de validité</span>
                        <p className="font-medium">
                          {new Date(selectedDevis.date_validite).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Statut</span>
                        <p className="font-medium">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            selectedDevis.statut === 'accepte' ? 'bg-green-100 text-green-800' :
                            selectedDevis.statut === 'envoye' ? 'bg-blue-100 text-blue-800' :
                            selectedDevis.statut === 'refuse' ? 'bg-red-100 text-red-800' :
                            selectedDevis.statut === 'expire' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {selectedDevis.statut === 'brouillon' ? 'Brouillon' :
                             selectedDevis.statut === 'envoye' ? 'Envoyé' :
                             selectedDevis.statut === 'accepte' ? 'Accepté' :
                             selectedDevis.statut === 'refuse' ? 'Refusé' :
                             selectedDevis.statut === 'expire' ? 'Expiré' : selectedDevis.statut}
                          </span>
                        </p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">Total TTC</span>
                        <p className="font-medium text-lg">{selectedDevis.total_ttc.toFixed(2)}€</p>
                      </div>
                    </div>
                  </Card>

                  {/* Lignes du devis */}
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Détail des prestations</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2">Prestation</th>
                            <th className="text-right py-2">Qté</th>
                            <th className="text-right py-2">Prix unit.</th>
                            <th className="text-right py-2">Remise</th>
                            <th className="text-right py-2">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedDevis.lignes_devis?.map((ligne, index) => (
                            <tr key={index} className="border-b">
                              <td className="py-2">
                                <div className="font-medium">{ligne.produits?.nom}</div>
                              </td>
                              <td className="text-right py-2">{ligne.quantite}</td>
                              <td className="text-right py-2">{ligne.prix_unitaire.toFixed(2)}€</td>
                              <td className="text-right py-2">{ligne.remise}%</td>
                              <td className="text-right py-2 font-medium">{ligne.total_ligne.toFixed(2)}€</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t-2">
                            <td colSpan={4} className="text-right py-2 font-medium">Total HT:</td>
                            <td className="text-right py-2 font-medium">{selectedDevis.total_ht.toFixed(2)}€</td>
                          </tr>
                          <tr>
                            <td colSpan={4} className="text-right py-2">TVA ({selectedDevis.taux_tva}%):</td>
                            <td className="text-right py-2">{selectedDevis.montant_tva.toFixed(2)}€</td>
                          </tr>
                          <tr className="border-t">
                            <td colSpan={4} className="text-right py-2 font-bold">Total TTC:</td>
                            <td className="text-right py-2 font-bold text-lg">{selectedDevis.total_ttc.toFixed(2)}€</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </Card>

                  {/* Notes et conditions */}
                  {(selectedDevis.notes || selectedDevis.conditions) && (
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4">Notes et conditions</h3>
                      {selectedDevis.notes && (
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-700 mb-2">Notes internes</h4>
                          <p className="text-gray-600 whitespace-pre-wrap">{selectedDevis.notes}</p>
                        </div>
                      )}
                      {selectedDevis.conditions && (
                        <div>
                          <h4 className="font-medium text-gray-700 mb-2">Conditions commerciales</h4>
                          <p className="text-gray-600 whitespace-pre-wrap">{selectedDevis.conditions}</p>
                        </div>
                      )}
                    </Card>
                  )}
                </div>

                {/* Actions */}
                <div className="space-y-4">
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Actions</h3>
                    <div className="space-y-3">
                      <Button 
                        onClick={() => handleEditDevis(selectedDevis)}
                        className="w-full"
                        disabled={selectedDevis.statut === 'accepte'}
                      >
                        Modifier le devis
                      </Button>
                      <Button 
                        onClick={() => handleDuplicateDevis(selectedDevis)}
                        variant="outline"
                        className="w-full"
                      >
                        Dupliquer le devis
                      </Button>
                      <Button 
                        variant="outline"
                        className="w-full"
                        disabled
                      >
                        Exporter en PDF
                      </Button>
                      {selectedDevis.statut !== 'brouillon' && (
                        <Button 
                          variant="outline"
                          className="w-full"
                          disabled
                        >
                          Envoyer par email
                        </Button>
                      )}
                    </div>
                  </Card>

                  {/* Changement de statut */}
                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Changer le statut</h3>
                    <div className="space-y-3">
                      {selectedDevis.statut === 'brouillon' && (
                        <Button 
                          onClick={() => handleChangeStatut(selectedDevis, 'envoye')}
                          variant="outline"
                          className="w-full"
                        >
                          Marquer comme envoyé
                        </Button>
                      )}
                      {selectedDevis.statut === 'envoye' && (
                        <>
                          <Button 
                            onClick={() => handleChangeStatut(selectedDevis, 'accepte')}
                            variant="outline"
                            className="w-full text-green-600 border-green-600 hover:bg-green-50"
                          >
                            Marquer comme accepté
                          </Button>
                          <Button 
                            onClick={() => handleChangeStatut(selectedDevis, 'refuse')}
                            variant="outline"
                            className="w-full text-red-600 border-red-600 hover:bg-red-50"
                          >
                            Marquer comme refusé
                          </Button>
                        </>
                      )}
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            {/* Statistiques */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total devis</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-orange-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">En attente</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.envoye}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Acceptés</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.accepte}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">CA généré</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.chiffreAffaires.toFixed(0)}€</p>
                  </div>
                </div>
              </Card>
            </div>

            <DevisList
              devis={devis}
              loading={loading}
              pagination={pagination}
              onSearch={handleSearch}
              onFilterStatut={handleFilterStatut}
              onPageChange={handlePageChange}
              onCreateDevis={handleCreateDevis}
              onEditDevis={handleEditDevis}
              onViewDevis={handleViewDevis}
              onDeleteDevis={handleDeleteDevis}
              onDuplicateDevis={handleDuplicateDevis}
              onChangeStatut={handleChangeStatut}
            />
          </div>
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

