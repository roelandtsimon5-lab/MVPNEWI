'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProduitFormData, Produit } from '@/types';
import { Loader2 } from 'lucide-react';

const produitSchema = z.object({
  nom: z.string().min(1, 'Le nom est obligatoire').max(200, 'Le nom ne peut pas dépasser 200 caractères'),
  description: z.string().max(1000, 'La description ne peut pas dépasser 1000 caractères').optional(),
  type_tarif: z.enum(['forfait', 'heure'], {
    required_error: 'Le type de tarification est obligatoire',
  }),
  prix: z.number().min(0, 'Le prix doit être positif'),
});

interface ProduitFormProps {
  produit?: Produit;
  onSubmit: (data: ProduitFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ProduitForm({ 
  produit, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: ProduitFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProduitFormData>({
    resolver: zodResolver(produitSchema),
    defaultValues: produit ? {
      nom: produit.nom,
      description: produit.description || '',
      type_tarif: produit.type_tarif,
      prix: produit.prix,
    } : {
      nom: '',
      description: '',
      type_tarif: 'heure',
      prix: 0,
    },
  });

  const typeTarif = watch('type_tarif');

  const handleFormSubmit = async (data: ProduitFormData) => {
    setSubmitError(null);
    try {
      await onSubmit(data);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    }
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Nom du service */}
        <div className="space-y-2">
          <Label htmlFor="nom">Nom du service *</Label>
          <Input
            id="nom"
            {...register('nom')}
            placeholder="Ex: Ménage standard - 2h"
            className={errors.nom ? 'border-red-500' : ''}
          />
          {errors.nom && (
            <p className="text-sm text-red-600">{errors.nom.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            {...register('description')}
            placeholder="Description détaillée du service..."
            rows={3}
            className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.description ? 'border-red-500' : ''
            }`}
          />
          {errors.description && (
            <p className="text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Type de tarification */}
          <div className="space-y-2">
            <Label htmlFor="type_tarif">Type de tarification *</Label>
            <Select
              value={typeTarif}
              onValueChange={(value) => setValue('type_tarif', value as any)}
            >
              <SelectTrigger className={errors.type_tarif ? 'border-red-500' : ''}>
                <SelectValue placeholder="Sélectionner un type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="forfait">Prix forfaitaire</SelectItem>
                <SelectItem value="heure">Prix à l'heure</SelectItem>
              </SelectContent>
            </Select>
            {errors.type_tarif && (
              <p className="text-sm text-red-600">{errors.type_tarif.message}</p>
            )}
          </div>

          {/* Prix */}
          <div className="space-y-2">
            <Label htmlFor="prix">
              Prix * {typeTarif === 'heure' ? '(€/heure)' : '(€)'}
            </Label>
            <Input
              id="prix"
              type="number"
              step="0.01"
              min="0"
              {...register('prix', { valueAsNumber: true })}
              placeholder={typeTarif === 'heure' ? '25.00' : '150.00'}
              className={errors.prix ? 'border-red-500' : ''}
            />
            {errors.prix && (
              <p className="text-sm text-red-600">{errors.prix.message}</p>
            )}
          </div>
        </div>

        {/* Aide contextuelle */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h4 className="font-medium text-blue-900 mb-2">💡 Conseils</h4>
          <div className="text-sm text-blue-800 space-y-1">
            {typeTarif === 'forfait' ? (
              <>
                <p>• <strong>Prix forfaitaire</strong> : Montant fixe pour la prestation complète</p>
                <p>• Idéal pour des services standardisés (ex: nettoyage bureau 50m²)</p>
                <p>• Le client paie le même montant peu importe le temps passé</p>
              </>
            ) : (
              <>
                <p>• <strong>Prix à l'heure</strong> : Tarif horaire pour le service</p>
                <p>• Idéal pour des services variables (ex: ménage selon surface)</p>
                <p>• La facturation dépendra du temps réellement passé</p>
              </>
            )}
          </div>
        </div>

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
            {produit ? 'Mettre à jour' : 'Créer le service'}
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
    </Card>
  );
}

