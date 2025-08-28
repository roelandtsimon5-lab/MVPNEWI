'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DevisFormData, Devis, Client, Produit } from '@/types';
import { useAllClients } from '@/hooks/useClients';
import { useAllProduits } from '@/hooks/useProduits';
import { Loader2, Plus, Trash2, Calculator } from 'lucide-react';
import { format } from 'date-fns';

const ligneDevisSchema = z.object({
  produit_id: z.string().min(1, 'Produit obligatoire'),
  quantite: z.number().min(0.01, 'Quantité doit être positive'),
  prix_unitaire: z.number().min(0, 'Prix unitaire doit être positif'),
  remise: z.number().min(0).max(100).optional(),
});

const devisSchema = z.object({
  client_id: z.string().min(1, 'Client obligatoire'),
  date_devis: z.string().min(1, 'Date de devis obligatoire'),
  date_validite: z.string().min(1, 'Date de validité obligatoire'),
  taux_tva: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
  conditions: z.string().optional(),
  lignes: z.array(ligneDevisSchema).min(1, 'Au moins une ligne est obligatoire'),
});

interface DevisFormProps {
  devis?: Devis;
  onSubmit: (data: DevisFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function DevisForm({ 
  devis, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: DevisFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { clients, loading: clientsLoading } = useAllClients();
  const { produits, loading: produitsLoading } = useAllProduits();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DevisFormData>({
    resolver: zodResolver(devisSchema),
    defaultValues: devis ? {
      client_id: devis.client_id,
      date_devis: devis.date_devis,
      date_validite: devis.date_validite,
      taux_tva: devis.taux_tva,
      notes: devis.notes || '',
      conditions: devis.conditions || '',
      lignes: devis.lignes_devis?.map(ligne => ({
        produit_id: ligne.produit_id,
        quantite: ligne.quantite,
        prix_unitaire: ligne.prix_unitaire,
        remise: ligne.remise,
      })) || [],
    } : {
      client_id: '',
      date_devis: format(new Date(), 'yyyy-MM-dd'),
      date_validite: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
      taux_tva: 20,
      notes: '',
      conditions: 'Devis valable 30 jours. Règlement à 30 jours fin de mois.',
      lignes: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lignes',
  });

  const watchedLignes = watch('lignes');
  const watchedTauxTVA = watch('taux_tva') || 20;

  // Calculs automatiques
  const totaux = watchedLignes.reduce((acc, ligne) => {
    const totalLigne = ligne.quantite * ligne.prix_unitaire * (1 - (ligne.remise || 0) / 100);
    return acc + totalLigne;
  }, 0);

  const montantTVA = totaux * (watchedTauxTVA / 100);
  const totalTTC = totaux + montantTVA;

  const handleFormSubmit = async (data: DevisFormData) => {
    setSubmitError(null);
    try {
      await onSubmit(data);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    }
  };

  const ajouterLigne = () => {
    append({
      produit_id: '',
      quantite: 1,
      prix_unitaire: 0,
      remise: 0,
    });
  };

  const ajouterProduit = (produit: Produit) => {
    append({
      produit_id: produit.id,
      quantite: 1,
      prix_unitaire: produit.prix,
      remise: 0,
    });
  };

  const getProduitInfo = (produitId: string) => {
    return produits.find(p => p.id === produitId);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Informations générales */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Informations générales</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Client */}
            <div className="space-y-2">
              <Label htmlFor="client_id">Client *</Label>
              <Select
                value={watch('client_id')}
                onValueChange={(value) => setValue('client_id', value)}
              >
                <SelectTrigger className={errors.client_id ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Sélectionner un client" />
                </SelectTrigger>
                <SelectContent>
                  {clientsLoading ? (
                    <SelectItem value="" disabled>Chargement...</SelectItem>
                  ) : (
                    clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.nom}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.client_id && (
                <p className="text-sm text-red-600">{errors.client_id.message}</p>
              )}
            </div>

            {/* Taux TVA */}
            <div className="space-y-2">
              <Label htmlFor="taux_tva">Taux TVA (%)</Label>
              <Input
                id="taux_tva"
                type="number"
                step="0.01"
                min="0"
                max="100"
                {...register('taux_tva', { valueAsNumber: true })}
                className={errors.taux_tva ? 'border-red-500' : ''}
              />
              {errors.taux_tva && (
                <p className="text-sm text-red-600">{errors.taux_tva.message}</p>
              )}
            </div>

            {/* Date devis */}
            <div className="space-y-2">
              <Label htmlFor="date_devis">Date du devis *</Label>
              <Input
                id="date_devis"
                type="date"
                {...register('date_devis')}
                className={errors.date_devis ? 'border-red-500' : ''}
              />
              {errors.date_devis && (
                <p className="text-sm text-red-600">{errors.date_devis.message}</p>
              )}
            </div>

            {/* Date validité */}
            <div className="space-y-2">
              <Label htmlFor="date_validite">Date de validité *</Label>
              <Input
                id="date_validite"
                type="date"
                {...register('date_validite')}
                className={errors.date_validite ? 'border-red-500' : ''}
              />
              {errors.date_validite && (
                <p className="text-sm text-red-600">{errors.date_validite.message}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Lignes de devis */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Lignes de devis</h3>
            <Button type="button" onClick={ajouterLigne} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter une ligne
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Aucune ligne de devis</p>
              <p className="text-sm">Ajoutez des produits ou services à votre devis</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit/Service</TableHead>
                    <TableHead className="w-24">Quantité</TableHead>
                    <TableHead className="w-32">Prix unitaire</TableHead>
                    <TableHead className="w-24">Remise (%)</TableHead>
                    <TableHead className="w-32">Total ligne</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => {
                    const ligne = watchedLignes[index];
                    const produitInfo = getProduitInfo(ligne?.produit_id || '');
                    const totalLigne = ligne ? ligne.quantite * ligne.prix_unitaire * (1 - (ligne.remise || 0) / 100) : 0;

                    return (
                      <TableRow key={field.id}>
                        <TableCell>
                          <Select
                            value={ligne?.produit_id || ''}
                            onValueChange={(value) => {
                              setValue(`lignes.${index}.produit_id`, value);
                              const produit = getProduitInfo(value);
                              if (produit) {
                                setValue(`lignes.${index}.prix_unitaire`, produit.prix);
                              }
                            }}
                          >
                            <SelectTrigger className={errors.lignes?.[index]?.produit_id ? 'border-red-500' : ''}>
                              <SelectValue placeholder="Sélectionner" />
                            </SelectTrigger>
                            <SelectContent>
                              {produitsLoading ? (
                                <SelectItem value="" disabled>Chargement...</SelectItem>
                              ) : (
                                produits.map((produit) => (
                                  <SelectItem key={produit.id} value={produit.id}>
                                    {produit.nom} - {produit.prix.toFixed(2)}€
                                    {produit.type_tarif === 'heure' && '/h'}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          {produitInfo && (
                            <p className="text-xs text-gray-500 mt-1">
                              {produitInfo.type_tarif === 'heure' ? 'Tarif horaire' : 'Tarif forfaitaire'}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            min="0.01"
                            {...register(`lignes.${index}.quantite`, { valueAsNumber: true })}
                            className={errors.lignes?.[index]?.quantite ? 'border-red-500' : ''}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            {...register(`lignes.${index}.prix_unitaire`, { valueAsNumber: true })}
                            className={errors.lignes?.[index]?.prix_unitaire ? 'border-red-500' : ''}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            {...register(`lignes.${index}.remise`, { valueAsNumber: true })}
                            className={errors.lignes?.[index]?.remise ? 'border-red-500' : ''}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {totalLigne.toFixed(2)}€
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {errors.lignes && (
            <p className="text-sm text-red-600 mt-2">{errors.lignes.message}</p>
          )}

          {/* Sélection rapide de produits */}
          {!produitsLoading && produits.length > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Ajout rapide de produits</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {produits.slice(0, 6).map((produit) => (
                  <Button
                    key={produit.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => ajouterProduit(produit)}
                    className="justify-start text-left h-auto p-2"
                  >
                    <div>
                      <div className="font-medium text-sm">{produit.nom}</div>
                      <div className="text-xs text-gray-500">
                        {produit.prix.toFixed(2)}€{produit.type_tarif === 'heure' && '/h'}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Totaux */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Récapitulatif</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Total HT:</span>
              <span className="font-medium">{totaux.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between">
              <span>TVA ({watchedTauxTVA}%):</span>
              <span className="font-medium">{montantTVA.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total TTC:</span>
              <span>{totalTTC.toFixed(2)}€</span>
            </div>
          </div>
        </Card>

        {/* Notes et conditions */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Notes et conditions</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notes">Notes internes</Label>
              <textarea
                id="notes"
                {...register('notes')}
                placeholder="Notes internes (non visibles sur le devis client)..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="conditions">Conditions commerciales</Label>
              <textarea
                id="conditions"
                {...register('conditions')}
                placeholder="Conditions de paiement, garanties, etc..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </Card>

        {/* Erreur de soumission */}
        {submitError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{submitError}</p>
          </div>
        )}

        {/* Boutons */}
        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={isSubmitting || isLoading}
            className="flex-1"
          >
            {(isSubmitting || isLoading) && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {devis ? 'Mettre à jour le devis' : 'Créer le devis'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting || isLoading}
          >
            Annuler
          </Button>
        </div>
      </form>
    </div>
  );
}

