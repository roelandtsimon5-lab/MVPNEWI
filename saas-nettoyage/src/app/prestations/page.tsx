'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { usePrestations } from '@/hooks/usePrestations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Plus, Eye, Edit, Trash2, Calendar, Users, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const typeLabels = {
  reguliere: 'Régulière',
  ponctuelle: 'Ponctuelle',
};

const typeColors = {
  reguliere: 'bg-blue-100 text-blue-800',
  ponctuelle: 'bg-green-100 text-green-800',
};

const statutLabels = {
  active: 'Active',
  suspendue: 'Suspendue',
  terminee: 'Terminée',
};

const statutColors = {
  active: 'bg-green-100 text-green-800',
  suspendue: 'bg-orange-100 text-orange-800',
  terminee: 'bg-gray-100 text-gray-800',
};

const frequenceLabels = {
  quotidienne: 'Quotidienne',
  hebdomadaire: 'Hebdomadaire',
  bihebdomadaire: 'Bi-hebdomadaire',
  mensuelle: 'Mensuelle',
  trimestrielle: 'Trimestrielle',
};

export default function PrestationsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('tous');
  const [statutFilter, setStatutFilter] = useState('tous');
  const [currentPage, setCurrentPage] = useState(1);

  const {
    prestations,
    loading,
    error,
    pagination,
  } = usePrestations({
    page: currentPage,
    limit: 10,
    search: searchTerm,
    type: typeFilter === 'tous' ? '' : typeFilter,
    statut: statutFilter === 'tous' ? '' : statutFilter,
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleTypeChange = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1);
  };

  const handleStatutChange = (statut: string) => {
    setStatutFilter(statut);
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: fr });
  };

  const formatMontant = (montant: number) => {
    return montant.toFixed(2) + '€';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Settings className="h-6 w-6" />
              Prestations
            </h1>
            <p className="text-gray-600">
              {pagination.count} prestation{pagination.count !== 1 ? 's' : ''} au total
            </p>
          </div>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 sm:flex-initial">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Rechercher une prestation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" variant="outline">
                Rechercher
              </Button>
            </form>
            
            <Select value={typeFilter} onValueChange={handleTypeChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les types</SelectItem>
                <SelectItem value="reguliere">Régulière</SelectItem>
                <SelectItem value="ponctuelle">Ponctuelle</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statutFilter} onValueChange={handleStatutChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les statuts</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspendue">Suspendue</SelectItem>
                <SelectItem value="terminee">Terminée</SelectItem>
              </SelectContent>
            </Select>
            
            <Button disabled>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle prestation
            </Button>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center">
              <Settings className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total prestations</p>
                <p className="text-2xl font-bold text-gray-900">{prestations.length}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Actives</p>
                <p className="text-2xl font-bold text-gray-900">
                  {prestations.filter(p => p.statut === 'active').length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Régulières</p>
                <p className="text-2xl font-bold text-gray-900">
                  {prestations.filter(p => p.type === 'reguliere').length}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ponctuelles</p>
                <p className="text-2xl font-bold text-gray-900">
                  {prestations.filter(p => p.type === 'ponctuelle').length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tableau des prestations */}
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
                  <TableHead>Prestation</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Fréquence</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Prix</TableHead>
                  <TableHead>Interventions</TableHead>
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
                ) : prestations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="text-gray-500">
                        <Settings className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>Aucune prestation trouvée</p>
                        <p className="text-sm">Commencez par créer votre première prestation</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  prestations.map((prestation) => (
                    <TableRow key={prestation.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900">
                            {prestation.nom}
                          </div>
                          {prestation.description && (
                            <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {prestation.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900">
                            {prestation.clients?.nom}
                          </div>
                          <div className="text-sm text-gray-600">
                            {prestation.clients?.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="secondary"
                          className={typeColors[prestation.type as keyof typeof typeColors]}
                        >
                          {typeLabels[prestation.type as keyof typeof typeLabels]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {prestation.type === 'reguliere' && prestation.frequence ? (
                          <span className="text-sm">
                            {frequenceLabels[prestation.frequence as keyof typeof frequenceLabels]}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="secondary"
                          className={statutColors[prestation.statut as keyof typeof statutColors]}
                        >
                          {statutLabels[prestation.statut as keyof typeof statutLabels]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {prestation.prix_unitaire ? (
                          <div className="font-medium">
                            {formatMontant(prestation.prix_unitaire)}
                            {prestation.mode_facturation === 'heure' && '/h'}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{prestation.interventions?.length || 0} intervention{(prestation.interventions?.length || 0) !== 1 ? 's' : ''}</div>
                          <div className="text-gray-500">
                            {prestation.interventions?.filter(i => i.statut === 'validee').length || 0} validée{(prestation.interventions?.filter(i => i.statut === 'validee').length || 0) !== 1 ? 's' : ''}
                          </div>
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
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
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
          <h3 className="text-lg font-semibold mb-4 text-blue-900">💡 À propos des prestations</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p>• <strong>Prestations régulières</strong> : Services récurrents (ménage hebdomadaire, mensuel, etc.)</p>
            <p>• <strong>Prestations ponctuelles</strong> : Services à date fixe (nettoyage après travaux, etc.)</p>
            <p>• <strong>Interventions</strong> : Chaque occurrence d'une prestation dans le planning</p>
            <p>• <strong>Validation</strong> : Les interventions validées peuvent être facturées</p>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

