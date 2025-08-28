'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ClientList from '@/components/clients/ClientList';
import ClientForm from '@/components/clients/ClientForm';
import { useClients } from '@/hooks/useClients';
import { Client, ClientFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

type ViewMode = 'list' | 'create' | 'edit' | 'view';

export default function ClientsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    clients,
    loading,
    error,
    pagination,
    createClient,
    updateClient,
    deleteClient,
    fetchClients,
  } = useClients({
    page: currentPage,
    limit: 10,
    search: searchTerm,
  });

  const handleCreateClient = () => {
    setSelectedClient(null);
    setViewMode('create');
  };

  const handleEditClient = (client: Client) => {
    setSelectedClient(client);
    setViewMode('edit');
  };

  const handleViewClient = (client: Client) => {
    setSelectedClient(client);
    setViewMode('view');
  };

  const handleDeleteClient = async (client: Client) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le client ${client.prenom} ${client.nom} ?`)) {
      try {
        await deleteClient(client.id);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  const handleSubmitClient = async (data: ClientFormData) => {
    try {
      if (viewMode === 'create') {
        await createClient(data);
      } else if (viewMode === 'edit' && selectedClient) {
        await updateClient(selectedClient.id, data);
      }
      setViewMode('list');
      setSelectedClient(null);
    } catch (error) {
      // L'erreur est gérée dans le hook et affichée dans le formulaire
      throw error;
    }
  };

  const handleCancel = () => {
    setViewMode('list');
    setSelectedClient(null);
  };

  const handleSearch = (search: string) => {
    setSearchTerm(search);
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
                <h1 className="text-2xl font-bold text-gray-900">Nouveau client</h1>
                <p className="text-gray-600">Créer une nouvelle fiche client</p>
              </div>
            </div>
            <ClientForm
              onSubmit={handleSubmitClient}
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
                <h1 className="text-2xl font-bold text-gray-900">Modifier le client</h1>
                <p className="text-gray-600">
                  {selectedClient?.prenom} {selectedClient?.nom}
                </p>
              </div>
            </div>
            <ClientForm
              client={selectedClient!}
              onSubmit={handleSubmitClient}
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
                  {selectedClient?.prenom} {selectedClient?.nom}
                </h1>
                <p className="text-gray-600">Détails du client</p>
              </div>
            </div>
            
            {selectedClient && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Informations personnelles</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-500">Nom complet</span>
                      <p className="font-medium">{selectedClient.prenom} {selectedClient.nom}</p>
                    </div>
                    {selectedClient.societe && (
                      <div>
                        <span className="text-sm text-gray-500">Société</span>
                        <p className="font-medium">{selectedClient.societe}</p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-gray-500">Adresse</span>
                      <p className="font-medium">{selectedClient.adresse}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Contact et facturation</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-500">Email</span>
                      <p className="font-medium">{selectedClient.email}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Téléphone</span>
                      <p className="font-medium">{selectedClient.telephone}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Mode de paiement</span>
                      <p className="font-medium">{selectedClient.mode_paiement}</p>
                    </div>
                    {selectedClient.infos_facturation && (
                      <div>
                        <span className="text-sm text-gray-500">Informations de facturation</span>
                        <p className="font-medium">{selectedClient.infos_facturation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return (
          <ClientList
            clients={clients}
            loading={loading}
            pagination={pagination}
            onSearch={handleSearch}
            onPageChange={handlePageChange}
            onCreateClient={handleCreateClient}
            onEditClient={handleEditClient}
            onViewClient={handleViewClient}
            onDeleteClient={handleDeleteClient}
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

