'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Produit } from '@/types';
import { Search, Plus, Edit, Trash2, Eye, Copy, Package } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ProduitListProps {
  produits: Produit[];
  loading: boolean;
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
    count: number;
  };
  onSearch: (search: string) => void;
  onFilterType: (type: string) => void;
  onPageChange: (page: number) => void;
  onCreateProduit: () => void;
  onEditProduit: (produit: Produit) => void;
  onViewProduit: (produit: Produit) => void;
  onDeleteProduit: (produit: Produit) => void;
  onDuplicateProduit: (produit: Produit) => void;
}

const typeTarifLabels = {
  forfait: 'Forfaitaire',
  heure: 'Horaire',
};

const typeTarifColors = {
  forfait: 'bg-purple-100 text-purple-800',
  heure: 'bg-blue-100 text-blue-800',
};

export default function ProduitList({
  produits,
  loading,
  pagination,
  onSearch,
  onFilterType,
  onPageChange,
  onCreateProduit,
  onEditProduit,
  onViewProduit,
  onDeleteProduit,
  onDuplicateProduit,
}: ProduitListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('tous');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  const handleTypeChange = (type: string) => {
    setTypeFilter(type);
    onFilterType(type);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy', { locale: fr });
  };

  const formatPrix = (produit: Produit) => {
    const prix = produit.prix.toFixed(2);
    return produit.type_tarif === 'heure' ? `${prix}€/h` : `${prix}€`;
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catalogue des services</h1>
          <p className="text-gray-600">
            {pagination.count} service{pagination.count !== 1 ? 's' : ''} au total
          </p>
        </div>
        
        <div className="flex gap-4 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 sm:flex-initial">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Rechercher un service..."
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
              <SelectItem value="forfait">Forfaitaire</SelectItem>
              <SelectItem value="heure">Horaire</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={onCreateProduit}>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau service
          </Button>
        </div>
      </div>

      {/* Tableau des produits */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Prix</TableHead>
                <TableHead>Créé le</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2">Chargement...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : produits.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <div className="text-gray-500">
                      <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Aucun service trouvé</p>
                      <p className="text-sm">Commencez par créer votre premier service</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                produits.map((produit) => (
                  <TableRow key={produit.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">
                          {produit.nom}
                        </div>
                        {produit.description && (
                          <div className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {produit.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="secondary"
                        className={typeTarifColors[produit.type_tarif]}
                      >
                        {typeTarifLabels[produit.type_tarif]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {formatPrix(produit)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatDate(produit.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDuplicateProduit(produit)}
                          title="Dupliquer"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewProduit(produit)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditProduit(produit)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDeleteProduit(produit)}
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

      {/* Services pré-configurés suggérés */}
      {produits.length === 0 && !loading && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Services suggérés pour débuter</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { nom: 'Ménage standard - 2h', type: 'heure', prix: 25 },
              { nom: 'Ménage approfondi - 4h', type: 'heure', prix: 25 },
              { nom: 'Forfait bureau - petit', type: 'forfait', prix: 80 },
              { nom: 'Forfait bureau - moyen', type: 'forfait', prix: 150 },
              { nom: 'Nettoyage après travaux', type: 'heure', prix: 30 },
              { nom: 'Vitres et surfaces', type: 'heure', prix: 20 },
            ].map((service, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium">{service.nom}</h4>
                <p className="text-sm text-gray-600">
                  {service.type === 'heure' ? `${service.prix}€/h` : `${service.prix}€`}
                </p>
                <Badge 
                  variant="secondary" 
                  className={`mt-2 ${typeTarifColors[service.type as keyof typeof typeTarifColors]}`}
                >
                  {typeTarifLabels[service.type as keyof typeof typeTarifLabels]}
                </Badge>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600 mt-4">
            💡 Ces services sont des exemples courants. Créez vos propres services adaptés à votre activité.
          </p>
        </Card>
      )}
    </div>
  );
}

