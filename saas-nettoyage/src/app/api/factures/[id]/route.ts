import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/factures/[id] - Récupérer une facture spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('factures')
      .select(`
        *,
        clients(
          id,
          nom,
          email,
          telephone,
          adresse,
          code_postal,
          ville,
          siret
        ),
        lignes_factures(
          id,
          intervention_id,
          description,
          montant,
          interventions(
            id,
            date_intervention,
            heure_debut,
            heure_fin,
            duree_reelle,
            prestations(
              nom,
              mode_facturation
            )
          )
        )
      `)
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Facture non trouvée' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération de la facture:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de la facture' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// PUT /api/factures/[id] - Mettre à jour une facture
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { statut, date_echeance, notes } = await request.json();

    // Vérifier que la facture existe
    const { data: existingFacture, error: fetchError } = await supabase
      .from('factures')
      .select('statut')
      .eq('id', params.id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Facture non trouvée' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: 'Erreur lors de la vérification de la facture' },
        { status: 500 }
      );
    }

    // Empêcher la modification d'une facture payée
    if (existingFacture.statut === 'payee') {
      return NextResponse.json(
        { error: 'Impossible de modifier une facture payée' },
        { status: 409 }
      );
    }

    const updateData: any = {};
    
    if (statut !== undefined) {
      // Validation du statut
      const statutsValides = ['brouillon', 'envoyee', 'payee'];
      if (!statutsValides.includes(statut)) {
        return NextResponse.json(
          { error: 'Statut invalide' },
          { status: 400 }
        );
      }
      updateData.statut = statut;
      
      // Ajouter la date de paiement si la facture est payée
      if (statut === 'payee') {
        updateData.date_paiement = new Date().toISOString().split('T')[0];
      }
    }

    if (date_echeance !== undefined) {
      updateData.date_echeance = date_echeance;
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const { data, error } = await supabase
      .from('factures')
      .update(updateData)
      .eq('id', params.id)
      .select(`
        *,
        clients(nom, email),
        lignes_factures(
          id,
          intervention_id,
          description,
          montant
        )
      `)
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour de la facture:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de la facture' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// DELETE /api/factures/[id] - Supprimer une facture
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier que la facture n'est pas payée
    const { data: facture, error: fetchError } = await supabase
      .from('factures')
      .select('statut')
      .eq('id', params.id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Facture non trouvée' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: 'Erreur lors de la vérification de la facture' },
        { status: 500 }
      );
    }

    if (facture.statut === 'payee') {
      return NextResponse.json(
        { error: 'Impossible de supprimer une facture payée' },
        { status: 409 }
      );
    }

    // Récupérer les interventions liées pour les "défacturer"
    const { data: lignesFacture } = await supabase
      .from('lignes_factures')
      .select('intervention_id')
      .eq('facture_id', params.id);

    // Remettre les interventions comme non facturées
    if (lignesFacture && lignesFacture.length > 0) {
      const interventionIds = lignesFacture
        .map(ligne => ligne.intervention_id)
        .filter(id => id !== null);

      if (interventionIds.length > 0) {
        await supabase
          .from('interventions')
          .update({ facture_id: null })
          .in('id', interventionIds);
      }
    }

    // Supprimer les lignes de facture
    const { error: lignesError } = await supabase
      .from('lignes_factures')
      .delete()
      .eq('facture_id', params.id);

    if (lignesError) {
      console.error('Erreur lors de la suppression des lignes:', lignesError);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression des lignes de facture' },
        { status: 500 }
      );
    }

    // Supprimer la facture
    const { error } = await supabase
      .from('factures')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Erreur lors de la suppression de la facture:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de la facture' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Facture supprimée avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

