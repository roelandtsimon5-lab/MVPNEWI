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
import { IntervenantFormData, Intervenant } from '@/types';
import { Loader2 } from 'lucide-react';

const intervenantSchema = z.object({
  nom: z.string().min(1, 'Le nom est obligatoire').max(100, 'Le nom ne peut pas dépasser 100 caractères'),
  prenom: z.string().min(1, 'Le prénom est obligatoire').max(100, 'Le prénom ne peut pas dépasser 100 caractères'),
  email: z.string().email('Format d\'email invalide'),
  telephone: z.string().min(1, 'Le téléphone est obligatoire').max(20, 'Le téléphone ne peut pas dépasser 20 caractères'),
  adresse: z.string().min(1, 'L\'adresse est obligatoire'),
  statut: z.enum(['actif', 'inactif'], {
    required_error: 'Le statut est obligatoire',
  }),
  type_contrat: z.enum(['horaire', 'forfaitaire'], {
    required_error: 'Le type de contrat est obligatoire',
  }),
  taux_horaire: z.number().min(0, 'Le taux horaire doit être positif').optional(),
  taux_forfaitaire: z.number().min(0, 'Le taux forfaitaire doit être positif').optional(),
}).refine((data) => {
  if (data.type_contrat === 'horaire') {
    return data.taux_horaire !== undefined && data.taux_horaire > 0;
  }
  if (data.type_contrat === 'forfaitaire') {
    return data.taux_forfaitaire !== undefined && data.taux_forfaitaire > 0;
  }
  return true;
}, {
  message: 'Le taux correspondant au type de contrat est obligatoire',
  path: ['taux_horaire'], // Affichera l'erreur sur ce champ
});

interface IntervenantFormProps {
  intervenant?: Intervenant;
  onSubmit: (data: IntervenantFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function IntervenantForm({ 
  intervenant, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: IntervenantFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<IntervenantFormData>({
    resolver: zodResolver(intervenantSchema),
    defaultValues: intervenant ? {
      nom: intervenant.nom,
      prenom: intervenant.prenom,
      email: intervenant.email,
      telephone: intervenant.telephone,
      adresse: intervenant.adresse,
      statut: intervenant.statut,
      type_contrat: intervenant.contrats_intervenants?.type || 'horaire',
      taux_horaire: intervenant.contrats_intervenants?.taux_horaire || undefined,
      taux_forfaitaire: intervenant.contrats_intervenants?.taux_forfaitaire || undefined,
    } : {
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      adresse: '',
      statut: 'actif',
      type_contrat: 'horaire',
      taux_horaire: undefined,
      taux_forfaitaire: undefined,
    },
  });

  const statut = watch('statut');
  const typeContrat = watch('type_contrat');

  const handleFormSubmit = async (data: IntervenantFormData) => {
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nom */}
          <div className="space-y-2">
            <Label htmlFor="nom">Nom *</Label>
            <Input
              id="nom"
              {...register('nom')}
              placeholder="Nom de l'intervenant"
              className={errors.nom ? 'border-red-500' : ''}
            />
            {errors.nom && (
              <p className="text-sm text-red-600">{errors.nom.message}</p>
            )}
          </div>

          {/* Prénom */}
          <div className="space-y-2">
            <Label htmlFor="prenom">Prénom *</Label>
            <Input
              id="prenom"
              {...register('prenom')}
              placeholder="Prénom de l'intervenant"
              className={errors.prenom ? 'border-red-500' : ''}
            />
            {errors.prenom && (
              <p className="text-sm text-red-600">{errors.prenom.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              placeholder="email@exemple.com"
              className={errors.email ? 'border-red-500' : ''}
            />
            {errors.email && (
              <p className="text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Téléphone */}
          <div className="space-y-2">
            <Label htmlFor="telephone">Téléphone *</Label>
            <Input
              id="telephone"
              {...register('telephone')}
              placeholder="06.12.34.56.78"
              className={errors.telephone ? 'border-red-500' : ''}
            />
            {errors.telephone && (
              <p className="text-sm text-red-600">{errors.telephone.message}</p>
            )}
          </div>
        </div>

        {/* Adresse */}
        <div className="space-y-2">
          <Label htmlFor="adresse">Adresse *</Label>
          <Input
            id="adresse"
            {...register('adresse')}
            placeholder="Adresse complète"
            className={errors.adresse ? 'border-red-500' : ''}
          />
          {errors.adresse && (
            <p className="text-sm text-red-600">{errors.adresse.message}</p>
          )}
        </div>

        {/* Statut */}
        <div className="space-y-2">
          <Label htmlFor="statut">Statut *</Label>
          <Select
            value={statut}
            onValueChange={(value) => setValue('statut', value as any)}
          >
            <SelectTrigger className={errors.statut ? 'border-red-500' : ''}>
              <SelectValue placeholder="Sélectionner un statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="actif">Actif</SelectItem>
              <SelectItem value="inactif">Inactif</SelectItem>
            </SelectContent>
          </Select>
          {errors.statut && (
            <p className="text-sm text-red-600">{errors.statut.message}</p>
          )}
        </div>

        {/* Section Contrat */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold mb-4">Informations de contrat</h3>
          
          {/* Type de contrat */}
          <div className="space-y-2 mb-4">
            <Label htmlFor="type_contrat">Type de contrat *</Label>
            <Select
              value={typeContrat}
              onValueChange={(value) => {
                setValue('type_contrat', value as any);
                // Réinitialiser les taux quand on change de type
                if (value === 'horaire') {
                  setValue('taux_forfaitaire', undefined);
                } else {
                  setValue('taux_horaire', undefined);
                }
              }}
            >
              <SelectTrigger className={errors.type_contrat ? 'border-red-500' : ''}>
                <SelectValue placeholder="Sélectionner un type de contrat" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="horaire">Taux horaire</SelectItem>
                <SelectItem value="forfaitaire">Taux forfaitaire</SelectItem>
              </SelectContent>
            </Select>
            {errors.type_contrat && (
              <p className="text-sm text-red-600">{errors.type_contrat.message}</p>
            )}
          </div>

          {/* Taux selon le type */}
          {typeContrat === 'horaire' && (
            <div className="space-y-2">
              <Label htmlFor="taux_horaire">Taux horaire (€/h) *</Label>
              <Input
                id="taux_horaire"
                type="number"
                step="0.01"
                min="0"
                {...register('taux_horaire', { valueAsNumber: true })}
                placeholder="15.00"
                className={errors.taux_horaire ? 'border-red-500' : ''}
              />
              {errors.taux_horaire && (
                <p className="text-sm text-red-600">{errors.taux_horaire.message}</p>
              )}
            </div>
          )}

          {typeContrat === 'forfaitaire' && (
            <div className="space-y-2">
              <Label htmlFor="taux_forfaitaire">Taux forfaitaire (€) *</Label>
              <Input
                id="taux_forfaitaire"
                type="number"
                step="0.01"
                min="0"
                {...register('taux_forfaitaire', { valueAsNumber: true })}
                placeholder="120.00"
                className={errors.taux_forfaitaire ? 'border-red-500' : ''}
              />
              {errors.taux_forfaitaire && (
                <p className="text-sm text-red-600">{errors.taux_forfaitaire.message}</p>
              )}
            </div>
          )}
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
            {intervenant ? 'Mettre à jour' : 'Créer l\'intervenant'}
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

