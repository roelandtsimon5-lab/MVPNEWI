'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useFactures, useInterventionsFacturables } from '@/hooks/useFactures';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, Plus, Eye, Download, Send, Receipt, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const statutLabels = {
  brouillon: 'Brouillon',
  envoyee: 'Envoyée',
  payee: 'Payée',
};

const statutColors = {
  brouillon: 'bg-gray-100 text-gray-800',
  envoyee: 'bg-blue-100 text-blue-800',
  payee: 'bg-green-100 text-green-800',
};

export default function FacturesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statutFilter, setStatutFilter] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [selectedPeriode, setSelectedPeriode] = useState(format(new Date(), 'yyyy-MM'));

  const {
    factures,
    loading,
    error,
    pagination,
    genererFactures,
    marquerCommePaye,
    marquerCommeEnvoyee,
  } = useFactures({
    page: currentPage,
    limit: 10,
    search: searchTerm,
    statut: statutFilter === 'tous' ? '' : statutFilter,
  });

  const {
    interventionsFacturables,
    loading: loadingInterventions,
    fetchInterventionsFacturables,
  } = useInterventionsFacturables();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleStatutChange = (statut: string) => {
    setStatutFilter(statut);
    setCurrentPage(1);
  };

  const handleGenererFactures = async () => {
    try {
      await genererFactures(selectedPeriode);
      setShowGenerateDialog(false);
    } catch (error) {
      console.error('Erreur lors de la génération:', error);
    }
  };

  const handleMarquerCommePaye = async (factureId: string) => {
    if (window.confirm('Marquer cette facture comme payée ?')) {
      try {
        await marquerCommePaye(factureId);
      } catch (error) {
        console.error('Erreur lors de la mise à jour:', error);
      }
    }
  };

  const handleMarquerCommeEnvoyee = async (factureId: string) => {
    try {
      await marquerCommeEnvoyee(factureId);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: fr });
  };

  const formatMontant = (montant: number) => {
    return montant.toFixed(2) + '€';
  };

  const checkInterventionsFacturables = () => {
    fetchInterventionsFacturables(selectedPeriode);
  };

  // Calculer les statistiques
  const stats = {
    total: factures.length,
    brouillon: factures.filter(f => f.statut === 'brouillon').length,
    envoyees: factures.filter(f => f.statut === 'envoyee').length,
    payees: factures.filter(f => f.statut === 'payee').length,
    chiffreAffaires: factures.filter(f => f.statut === 'payee').reduce((sum, f) => sum + f.total_ttc, 0),
    enAttente: factures.filter(f => f.statut === 'envoyee').reduce((sum, f) => sum + f.total_ttc, 0),
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Receipt className="h-6 w-6" />
              Facturation
            </h1>
            <p className="text-gray-600">
              {pagination.count} facture{pagination.count !== 1 ? 's' : ''} au total
            </p>
          </div>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 sm:flex-initial">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Rechercher une facture..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="outline">
                Rechercher
              </Button>
            </form>
            
            <Select value={statutFilter} onValueChange={handleStatutChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les statuts</SelectItem>
                <SelectItem value="brouillon">Brouillon</SelectItem>
                <SelectItem value="envoyee">Envoyée</SelectItem>
                <SelectItem value="payee">Payée</SelectItem>
              </SelectContent>
            </Select>
            
            <Dialog open={showGenerateDialog} onOpenChange={setShowGenerateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Générer factures
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Générer les factures mensuelles</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Période (mois)
                    </label>
                    <Input
                      type="month"
                      value={selectedPeriode}
                      onChange={(e) => setSelectedPeriode(e.target.value)}
                    />
                  </div>
                  
                  <Button 
                    onClick={checkInterventionsFacturables}
                    variant="outline"
                    className="w-full"
                  >
                    Vérifier les interventions facturables
                  </Button>

                  {interventionsFacturables.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium">Interventions à facturer :</h4>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {interventionsFacturables.map((item, index) => (
                          <div key={index} className="p-3 bg-gray-50 rounded-md">
                            <div className="font-medium">{item.client?.nom}</div>
                            <div className="text-sm text-gray-600">
                              {item.interventions.length} intervention{item.interventions.length !== 1 ? 's' : ''} - {formatMontant(item.montantTotal)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button 
                      onClick={handleGenererFactures}
                      disabled={loading || interventionsFacturables.length === 0}
                      className="flex-1"
                    >
                      {loading ? 'Génération...' : 'Générer les factures'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowGenerateDialog(false)}
                    >
                      Annuler
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center">
              <Receipt className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total factures</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-gray-900">{stats.envoyees}</p>
                <p className="text-xs text-gray-500">{formatMontant(stats.enAttente)}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Payées</p>
                <p className="text-2xl font-bold text-gray-900">{stats.payees}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">CA encaissé</p>
                <p className="text-2xl font-bold text-gray-900">{formatMontant(stats.chiffreAffaires)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tableau des factures */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Numéro</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Échéance</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Montant TTC</TableHead>
                  <TableHead>Lignes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <span className="ml-2">Chargement...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : factures.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="text-gray-500">
                        <Receipt className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>Aucune facture trouvée</p>
                        <p className="text-sm">Générez vos premières factures à partir des interventions validées</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  factures.map((facture) => {
                    const isEchueSansReglement = facture.statut === 'envoyee' && 
                      new Date(facture.date_echeance) < new Date();

                    return (
                      <TableRow key={facture.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="font-medium text-blue-600">
                            {facture.numero_facture}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">
                              {facture.clients?.nom}
                            </div>
                            <div className="text-sm text-gray-600">
                              {facture.clients?.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {formatDate(facture.date_facture)}
                        </TableCell>
                        <TableCell>
                          <div className={isEchueSansReglement ? 'text-red-600 font-medium' : ''}>
                            {formatDate(facture.date_echeance)}
                            {isEchueSansReglement && (
                              <div className="flex items-center gap-1 text-xs text-red-500">
                                <AlertCircle className="h-3 w-3" />
                                Échue
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={statutColors[facture.statut as keyof typeof statutColors]}
                          >
                            {statutLabels[facture.statut as keyof typeof statutLabels]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {formatMontant(facture.total_ttc)}
                          </div>
                          <div className="text-sm text-gray-600">
                            HT: {formatMontant(facture.total_ht)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {facture.lignes_factures?.length || 0} ligne{(facture.lignes_factures?.length || 0) !== 1 ? 's' : ''}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            {facture.statut === 'brouillon' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleMarquerCommeEnvoyee(facture.id)}
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            )}
                            {facture.statut === 'envoyee' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleMarquerCommePaye(facture.id)}
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-gray-600">
                Page {pagination.page} sur {pagination.totalPages}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Aide contextuelle */}
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="text-lg font-semibold mb-4 text-blue-900">💡 Processus de facturation</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>• <strong>1. Validation</strong> : Les interventions doivent être validées dans le planning</p>
            <p>• <strong>2. Génération</strong> : Créez les factures mensuelles automatiquement</p>
            <p>• <strong>3. Envoi</strong> : Marquez les factures comme envoyées aux clients</p>
            <p>• <strong>4. Paiement</strong> : Confirmez la réception des paiements</p>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

