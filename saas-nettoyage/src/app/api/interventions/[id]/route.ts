import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { InterventionFormData } from '@/types';

// GET /api/interventions/[id] - Récupérer une intervention spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('interventions')
      .select(`
        *,
        prestations(
          id,
          nom,
          description,
          type,
          mode_facturation,
          prix_unitaire,
          clients(
            id,
            nom,
            email,
            telephone,
            adresse,
            code_postal,
            ville
          )
        ),
        intervenants(
          id,
          nom,
          prenom,
          email,
          telephone
        )
      `)
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Intervention non trouvée' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération de l\'intervention:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de l\'intervention' },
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

// PUT /api/interventions/[id] - Mettre à jour une intervention
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: InterventionFormData = await request.json();

    // Validation basique
    if (!body.prestation_id || !body.date_intervention || !body.heure_debut) {
      return NextResponse.json(
        { error: 'La prestation, la date et l\'heure de début sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier que l'intervention existe
    const { data: existingIntervention, error: fetchError } = await supabase
      .from('interventions')
      .select('statut')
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

    // Empêcher la modification d'une intervention validée
    if (existingIntervention.statut === 'validee') {
      return NextResponse.json(
        { error: 'Impossible de modifier une intervention validée' },
        { status: 409 }
      );
    }

    // Vérifier la disponibilité de l'intervenant (si changé)
    if (body.intervenant_id) {
      const { data: conflits } = await supabase
        .from('interventions')
        .select('id')
        .eq('intervenant_id', body.intervenant_id)
        .eq('date_intervention', body.date_intervention)
        .neq('id', params.id) // Exclure l'intervention actuelle
        .neq('statut', 'annulee')
        .or(`heure_debut.lte.${body.heure_debut},heure_fin.gte.${body.heure_debut}`)
        .limit(1);

      if (conflits && conflits.length > 0) {
        return NextResponse.json(
          { error: 'L\'intervenant n\'est pas disponible à cette heure' },
          { status: 409 }
        );
      }
    }

    const interventionData = {
      prestation_id: body.prestation_id,
      intervenant_id: body.intervenant_id || null,
      date_intervention: body.date_intervention,
      heure_debut: body.heure_debut,
      heure_fin: body.heure_fin || null,
      duree_estimee: body.duree_estimee || null,
      duree_reelle: body.duree_reelle || null,
      notes: body.notes || '',
    };

    const { data, error } = await supabase
      .from('interventions')
      .update(interventionData)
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
      console.error('Erreur lors de la mise à jour de l\'intervention:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de l\'intervention' },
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

// DELETE /api/interventions/[id] - Supprimer une intervention
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier que l'intervention n'est pas validée
    const { data: intervention, error: fetchError } = await supabase
      .from('interventions')
      .select('statut')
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

    if (intervention.statut === 'validee') {
      return NextResponse.json(
        { error: 'Impossible de supprimer une intervention validée' },
        { status: 409 }
      );
    }

    const { error } = await supabase
      .from('interventions')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Erreur lors de la suppression de l\'intervention:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de l\'intervention' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Intervention supprimée avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

