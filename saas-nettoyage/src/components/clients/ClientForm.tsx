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
import { ClientFormData, Client } from '@/types';
import { Loader2 } from 'lucide-react';

const clientSchema = z.object({
  nom: z.string().min(1, 'Le nom est obligatoire').max(100, 'Le nom ne peut pas dépasser 100 caractères'),
  prenom: z.string().min(1, 'Le prénom est obligatoire').max(100, 'Le prénom ne peut pas dépasser 100 caractères'),
  societe: z.string().max(200, 'Le nom de société ne peut pas dépasser 200 caractères').optional(),
  adresse: z.string().min(1, 'L\'adresse est obligatoire'),
  email: z.string().email('Format d\'email invalide'),
  telephone: z.string().min(1, 'Le téléphone est obligatoire').max(20, 'Le téléphone ne peut pas dépasser 20 caractères'),
  mode_paiement: z.enum(['virement', 'cheque', 'especes', 'carte'], {
    required_error: 'Le mode de paiement est obligatoire',
  }),
  infos_facturation: z.string().optional(),
});

interface ClientFormProps {
  client?: Client;
  onSubmit: (data: ClientFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ClientForm({ client, onSubmit, onCancel, isLoading = false }: ClientFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
    defaultValues: client ? {
      nom: client.nom,
      prenom: client.prenom,
      societe: client.societe || '',
      adresse: client.adresse,
      email: client.email,
      telephone: client.telephone,
      mode_paiement: client.mode_paiement,
      infos_facturation: client.infos_facturation || '',
    } : {
      nom: '',
      prenom: '',
      societe: '',
      adresse: '',
      email: '',
      telephone: '',
      mode_paiement: 'virement',
      infos_facturation: '',
    },
  });

  const modePaiement = watch('mode_paiement');

  const handleFormSubmit = async (data: ClientFormData) => {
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
              placeholder="Nom du client"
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
              placeholder="Prénom du client"
              className={errors.prenom ? 'border-red-500' : ''}
            />
            {errors.prenom && (
              <p className="text-sm text-red-600">{errors.prenom.message}</p>
            )}
          </div>
        </div>

        {/* Société */}
        <div className="space-y-2">
          <Label htmlFor="societe">Société</Label>
          <Input
            id="societe"
            {...register('societe')}
            placeholder="Nom de la société (optionnel)"
            className={errors.societe ? 'border-red-500' : ''}
          />
          {errors.societe && (
            <p className="text-sm text-red-600">{errors.societe.message}</p>
          )}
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
              placeholder="01.23.45.67.89"
              className={errors.telephone ? 'border-red-500' : ''}
            />
            {errors.telephone && (
              <p className="text-sm text-red-600">{errors.telephone.message}</p>
            )}
          </div>
        </div>

        {/* Mode de paiement */}
        <div className="space-y-2">
          <Label htmlFor="mode_paiement">Mode de paiement *</Label>
          <Select
            value={modePaiement}
            onValueChange={(value) => setValue('mode_paiement', value as any)}
          >
            <SelectTrigger className={errors.mode_paiement ? 'border-red-500' : ''}>
              <SelectValue placeholder="Sélectionner un mode de paiement" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="virement">Virement bancaire</SelectItem>
              <SelectItem value="cheque">Chèque</SelectItem>
              <SelectItem value="especes">Espèces</SelectItem>
              <SelectItem value="carte">Carte bancaire</SelectItem>
            </SelectContent>
          </Select>
          {errors.mode_paiement && (
            <p className="text-sm text-red-600">{errors.mode_paiement.message}</p>
          )}
        </div>

        {/* Informations de facturation */}
        <div className="space-y-2">
          <Label htmlFor="infos_facturation">Informations de facturation</Label>
          <Input
            id="infos_facturation"
            {...register('infos_facturation')}
            placeholder="SIRET, TVA, conditions de paiement..."
            className={errors.infos_facturation ? 'border-red-500' : ''}
          />
          {errors.infos_facturation && (
            <p className="text-sm text-red-600">{errors.infos_facturation.message}</p>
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
            {client ? 'Mettre à jour' : 'Créer le client'}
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

