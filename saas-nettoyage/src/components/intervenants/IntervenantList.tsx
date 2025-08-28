'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Intervenant } from '@/types';
import { Search, Plus, Edit, Trash2, Eye, Mail, Phone, UserCheck, UserX } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface IntervenantListProps {
  intervenants: Intervenant[];
  loading: boolean;
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    count: number;
  };
  onSearch: (search: string) => void;
  onFilterStatut: (statut: string) => void;
  onPageChange: (page: number) => void;
  onCreateIntervenant: () => void;
  onEditIntervenant: (intervenant: Intervenant) => void;
  onViewIntervenant: (intervenant: Intervenant) => void;
  onDeleteIntervenant: (intervenant: Intervenant) => void;
  onToggleStatut: (intervenant: Intervenant) => void;
}

const statutLabels = {
  actif: 'Actif',
  inactif: 'Inactif',
};

const statutColors = {
  actif: 'bg-green-100 text-green-800',
  inactif: 'bg-gray-100 text-gray-800',
};

const typeContratLabels = {
  horaire: 'Horaire',
  forfaitaire: 'Forfaitaire',
};

const typeContratColors = {
  horaire: 'bg-blue-100 text-blue-800',
  forfaitaire: 'bg-purple-100 text-purple-800',
};

export default function IntervenantList({
  intervenants,
  loading,
  pagination,
  onSearch,
  onFilterStatut,
  onPageChange,
  onCreateIntervenant,
  onEditIntervenant,
  onViewIntervenant,
  onDeleteIntervenant,
  onToggleStatut,
}: IntervenantListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statutFilter, setStatutFilter] = useState('tous');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const handleStatutChange = (statut: string) => {
    setStatutFilter(statut);
    onFilterStatut(statut);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: fr });
  };

  const formatTaux = (intervenant: Intervenant) => {
    const contrat = intervenant.contrats_intervenants;
    if (!contrat) return 'N/A';

    if (contrat.type === 'horaire' && contrat.taux_horaire) {
      return `${contrat.taux_horaire}€/h`;
    }
    if (contrat.type === 'forfaitaire' && contrat.taux_forfaitaire) {
      return `${contrat.taux_forfaitaire}€`;
    }
    return 'N/A';
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Intervenants</h1>
          <p className="text-gray-600">
            {pagination.count} intervenant{pagination.count !== 1 ? 's' : ''} au total
          </p>
        </div>
        
        <div className="flex gap-4 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 sm:flex-initial">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Rechercher un intervenant..."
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
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous</SelectItem>
              <SelectItem value="actif">Actifs</SelectItem>
              <SelectItem value="inactif">Inactifs</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={onCreateIntervenant}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvel intervenant
          </Button>
        </div>
      </div>

      {/* Tableau des intervenants */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Intervenant</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Contrat</TableHead>
                <TableHead>Créé le</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2">Chargement...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : intervenants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="text-gray-500">
                      <p>Aucun intervenant trouvé</p>
                      <p className="text-sm">Commencez par créer votre premier intervenant</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                intervenants.map((intervenant) => (
                  <TableRow key={intervenant.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">
                          {intervenant.prenom} {intervenant.nom}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {intervenant.adresse}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Mail className="h-3 w-3 mr-1 text-gray-400" />
                          <a 
                            href={`mailto:${intervenant.email}`}
                            className="text-blue-600 hover:underline"
                          >
                            {intervenant.email}
                          </a>
                        </div>
                        <div className="flex items-center text-sm">
                          <Phone className="h-3 w-3 mr-1 text-gray-400" />
                          <a 
                            href={`tel:${intervenant.telephone}`}
                            className="text-gray-600 hover:underline"
                          >
                            {intervenant.telephone}
                          </a>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="secondary"
                        className={statutColors[intervenant.statut]}
                      >
                        {statutLabels[intervenant.statut]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge 
                          variant="secondary"
                          className={typeContratColors[intervenant.contrats_intervenants?.type || 'horaire']}
                        >
                          {typeContratLabels[intervenant.contrats_intervenants?.type || 'horaire']}
                        </Badge>
                        <div className="text-sm text-gray-600">
                          {formatTaux(intervenant)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatDate(intervenant.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onToggleStatut(intervenant)}
                          title={intervenant.statut === 'actif' ? 'Désactiver' : 'Activer'}
                        >
                          {intervenant.statut === 'actif' ? (
                            <UserX className="h-4 w-4 text-orange-600" />
                          ) : (
                            <UserCheck className="h-4 w-4 text-green-600" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewIntervenant(intervenant)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditIntervenant(intervenant)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeleteIntervenant(intervenant)}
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
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

