'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Devis } from '@/types';
import { Search, Plus, Edit, Trash2, Eye, Copy, FileText, Download, Send } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DevisListProps {
  devis: Devis[];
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
  onCreateDevis: () => void;
  onEditDevis: (devis: Devis) => void;
  onViewDevis: (devis: Devis) => void;
  onDeleteDevis: (devis: Devis) => void;
  onDuplicateDevis: (devis: Devis) => void;
  onChangeStatut: (devis: Devis, statut: string) => void;
  onExportPDF?: (devis: Devis) => void;
  onSendEmail?: (devis: Devis) => void;
}

const statutLabels = {
  brouillon: 'Brouillon',
  envoye: 'Envoyé',
  accepte: 'Accepté',
  refuse: 'Refusé',
  expire: 'Expiré',
};

const statutColors = {
  brouillon: 'bg-gray-100 text-gray-800',
  envoye: 'bg-blue-100 text-blue-800',
  accepte: 'bg-green-100 text-green-800',
  refuse: 'bg-red-100 text-red-800',
  expire: 'bg-orange-100 text-orange-800',
};

export default function DevisList({
  devis,
  loading,
  pagination,
  onSearch,
  onFilterStatut,
  onPageChange,
  onCreateDevis,
  onEditDevis,
  onViewDevis,
  onDeleteDevis,
  onDuplicateDevis,
  onChangeStatut,
  onExportPDF,
  onSendEmail,
}: DevisListProps) {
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

  const formatMontant = (montant: number) => {
    return montant.toFixed(2) + '€';
  };

  const isExpired = (devis: Devis) => {
    return new Date(devis.date_validite) < new Date() && devis.statut !== 'accepte';
  };

  const canEdit = (devis: Devis) => {
    return devis.statut === 'brouillon' || devis.statut === 'envoye';
  };

  const canDelete = (devis: Devis) => {
    return devis.statut !== 'accepte';
  };

  const getActionButtons = (devis: Devis) => {
    const buttons = [];

    // Bouton voir
    buttons.push(
      <Button
        key="view"
        variant="ghost"
        size="sm"
        onClick={() => onViewDevis(devis)}
        title="Voir le devis"
      >
        <Eye className="h-4 w-4" />
      </Button>
    );

    // Bouton dupliquer
    buttons.push(
      <Button
        key="duplicate"
        variant="ghost"
        size="sm"
        onClick={() => onDuplicateDevis(devis)}
        title="Dupliquer"
      >
        <Copy className="h-4 w-4" />
      </Button>
    );

    // Bouton PDF (si disponible)
    if (onExportPDF) {
      buttons.push(
        <Button
          key="pdf"
          variant="ghost"
          size="sm"
          onClick={() => onExportPDF(devis)}
          title="Exporter en PDF"
        >
          <Download className="h-4 w-4" />
        </Button>
      );
    }

    // Bouton envoyer par email (si disponible et devis pas brouillon)
    if (onSendEmail && devis.statut !== 'brouillon') {
      buttons.push(
        <Button
          key="send"
          variant="ghost"
          size="sm"
          onClick={() => onSendEmail(devis)}
          title="Envoyer par email"
        >
          <Send className="h-4 w-4" />
        </Button>
      );
    }

    // Bouton éditer (si modifiable)
    if (canEdit(devis)) {
      buttons.push(
        <Button
          key="edit"
          variant="ghost"
          size="sm"
          onClick={() => onEditDevis(devis)}
          title="Modifier"
        >
          <Edit className="h-4 w-4" />
        </Button>
      );
    }

    // Bouton supprimer (si supprimable)
    if (canDelete(devis)) {
      buttons.push(
        <Button
          key="delete"
          variant="ghost"
          size="sm"
          onClick={() => onDeleteDevis(devis)}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
          title="Supprimer"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      );
    }

    return buttons;
  };

  const getStatutActions = (devis: Devis) => {
    const actions = [];

    switch (devis.statut) {
      case 'brouillon':
        actions.push(
          <option key="envoye" value="envoye">Marquer comme envoyé</option>
        );
        break;
      case 'envoye':
        actions.push(
          <option key="accepte" value="accepte">Marquer comme accepté</option>,
          <option key="refuse" value="refuse">Marquer comme refusé</option>
        );
        if (isExpired(devis)) {
          actions.push(
            <option key="expire" value="expire">Marquer comme expiré</option>
          );
        }
        break;
    }

    return actions;
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Devis</h1>
          <p className="text-gray-600">
            {pagination.count} devis au total
          </p>
        </div>
        
        <div className="flex gap-4 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 sm:flex-initial">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Rechercher un devis..."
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
              <SelectItem value="envoye">Envoyé</SelectItem>
              <SelectItem value="accepte">Accepté</SelectItem>
              <SelectItem value="refuse">Refusé</SelectItem>
              <SelectItem value="expire">Expiré</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={onCreateDevis}>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau devis
          </Button>
        </div>
      </div>

      {/* Tableau des devis */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Numéro</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Validité</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Montant TTC</TableHead>
                <TableHead>Changer statut</TableHead>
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
              ) : devis.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    <div className="text-gray-500">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Aucun devis trouvé</p>
                      <p className="text-sm">Commencez par créer votre premier devis</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                devis.map((devis) => (
                  <TableRow key={devis.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="font-medium text-blue-600">
                        {devis.numero_devis}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium text-gray-900">
                          {devis.clients?.nom}
                        </div>
                        <div className="text-sm text-gray-600">
                          {devis.clients?.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatDate(devis.date_devis)}
                    </TableCell>
                    <TableCell>
                      <div className={isExpired(devis) ? 'text-red-600 font-medium' : ''}>
                        {formatDate(devis.date_validite)}
                        {isExpired(devis) && (
                          <div className="text-xs text-red-500">Expiré</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="secondary"
                        className={statutColors[devis.statut as keyof typeof statutColors]}
                      >
                        {statutLabels[devis.statut as keyof typeof statutLabels]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">
                        {formatMontant(devis.total_ttc)}
                      </div>
                      <div className="text-sm text-gray-600">
                        HT: {formatMontant(devis.total_ht)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatutActions(devis).length > 0 ? (
                        <Select
                          value=""
                          onValueChange={(statut) => onChangeStatut(devis, statut)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Changer..." />
                          </SelectTrigger>
                          <SelectContent>
                            {getStatutActions(devis)}
                          </SelectContent>
                        </Select>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        {getActionButtons(devis)}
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

      {/* Statistiques rapides */}
      {devis.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(statutLabels).map(([statut, label]) => {
            const count = devis.filter(d => d.statut === statut).length;
            const total = devis.filter(d => d.statut === statut).reduce((sum, d) => sum + d.total_ttc, 0);
            
            return (
              <Card key={statut} className="p-4">
                <div className="text-sm text-gray-600">{label}</div>
                <div className="text-2xl font-bold">{count}</div>
                {total > 0 && (
                  <div className="text-sm text-gray-500">{formatMontant(total)}</div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

