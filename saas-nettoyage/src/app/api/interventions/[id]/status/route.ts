import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// PUT /api/interventions/[id]/status - Changer le statut d'une intervention
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { statut, duree_reelle, notes } = await request.json();

    // Validation du statut
    const statutsValides = ['planifiee', 'en_cours', 'terminee', 'validee', 'annulee'];
    if (!statut || !statutsValides.includes(statut)) {
      return NextResponse.json(
        { error: 'Statut invalide' },
        { status: 400 }
      );
    }

    // Vérifier que l'intervention existe
    const { data: intervention, error: fetchError } = await supabase
      .from('interventions')
      .select('statut, heure_debut, heure_fin')
      .eq('id', params.id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Intervention non trouvée' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: 'Erreur lors de la vérification de l\'intervention' },
        { status: 500 }
      );
    }

    // Vérifications de logique métier
    if (intervention.statut === 'validee' && statut !== 'validee') {
      return NextResponse.json(
        { error: 'Impossible de modifier le statut d\'une intervention validée' },
        { status: 409 }
      );
    }

    // Préparer les données de mise à jour
    const updateData: any = { statut };

    // Ajouter des timestamps selon le statut
    switch (statut) {
      case 'en_cours':
        if (!intervention.heure_debut) {
          updateData.heure_debut = new Date().toTimeString().slice(0, 5);
        }
        break;
      case 'terminee':
        if (!intervention.heure_fin) {
          updateData.heure_fin = new Date().toTimeString().slice(0, 5);
        }
        if (duree_reelle !== undefined) {
          updateData.duree_reelle = duree_reelle;
        }
        break;
      case 'validee':
        // Une intervention ne peut être validée que si elle est terminée
        if (intervention.statut !== 'terminee') {
          return NextResponse.json(
            { error: 'Une intervention ne peut être validée que si elle est terminée' },
            { status: 409 }
          );
        }
        updateData.date_validation = new Date().toISOString();
        break;
    }

    // Ajouter les notes si fournies
    if (notes !== undefined) {
      updateData.notes = notes;
    }

    const { data, error } = await supabase
      .from('interventions')
      .update(updateData)
      .eq('id', params.id)
      .select(`
        *,
        prestations(
          nom,
          clients(nom, email)
        ),
        intervenants(nom, prenom, email)
      `)
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du statut' },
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

