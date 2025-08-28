import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { IntervenantFormData } from '@/types';

// GET /api/intervenants/[id] - Récupérer un intervenant spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('intervenants')
      .select(`
        *,
        contrats_intervenants (
          id,
          type,
          taux_horaire,
          taux_forfaitaire
        )
      `)
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Intervenant non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération de l\'intervenant:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de l\'intervenant' },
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

// PUT /api/intervenants/[id] - Mettre à jour un intervenant et son contrat
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: IntervenantFormData = await request.json();

    // Validation basique
    if (!body.nom || !body.prenom || !body.email || !body.telephone || !body.adresse) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    if (!body.type_contrat || (!body.taux_horaire && !body.taux_forfaitaire)) {
      return NextResponse.json(
        { error: 'Le type de contrat et le taux correspondant sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier si l'email existe déjà pour un autre intervenant
    const { data: existingIntervenant } = await supabase
      .from('intervenants')
      .select('id, contrat_id')
      .eq('email', body.email)
      .neq('id', params.id)
      .single();

    if (existingIntervenant) {
      return NextResponse.json(
        { error: 'Un autre intervenant avec cet email existe déjà' },
        { status: 409 }
      );
    }

    // Récupérer l'intervenant actuel pour obtenir l'ID du contrat
    const { data: currentIntervenant, error: fetchError } = await supabase
      .from('intervenants')
      .select('contrat_id')
      .eq('id', params.id)
      .single();

    if (fetchError) {
      return NextResponse.json(
        { error: 'Intervenant non trouvé' },
        { status: 404 }
      );
    }

    // Mettre à jour le contrat
    const { error: contratError } = await supabase
      .from('contrats_intervenants')
      .update({
        type: body.type_contrat,
        taux_horaire: body.type_contrat === 'horaire' ? body.taux_horaire : null,
        taux_forfaitaire: body.type_contrat === 'forfaitaire' ? body.taux_forfaitaire : null,
      })
      .eq('id', currentIntervenant.contrat_id);

    if (contratError) {
      console.error('Erreur lors de la mise à jour du contrat:', contratError);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du contrat' },
        { status: 500 }
      );
    }

    // Mettre à jour l'intervenant
    const { data, error } = await supabase
      .from('intervenants')
      .update({
        nom: body.nom,
        prenom: body.prenom,
        email: body.email,
        telephone: body.telephone,
        adresse: body.adresse,
        statut: body.statut || 'actif',
      })
      .eq('id', params.id)
      .select(`
        *,
        contrats_intervenants (
          id,
          type,
          taux_horaire,
          taux_forfaitaire
        )
      `)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Intervenant non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la mise à jour de l\'intervenant:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de l\'intervenant' },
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

// DELETE /api/intervenants/[id] - Supprimer un intervenant
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier s'il y a des interventions liées
    const { data: interventions } = await supabase
      .from('interventions')
      .select('id')
      .eq('intervenant_id', params.id)
      .limit(1);

    if (interventions && interventions.length > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un intervenant ayant des interventions associées' },
        { status: 409 }
      );
    }

    // Récupérer l'ID du contrat avant suppression
    const { data: intervenant } = await supabase
      .from('intervenants')
      .select('contrat_id')
      .eq('id', params.id)
      .single();

    if (!intervenant) {
      return NextResponse.json(
        { error: 'Intervenant non trouvé' },
        { status: 404 }
      );
    }

    // Supprimer l'intervenant (le contrat sera supprimé par CASCADE ou manuellement)
    const { error: deleteIntervenantError } = await supabase
      .from('intervenants')
      .delete()
      .eq('id', params.id);

    if (deleteIntervenantError) {
      console.error('Erreur lors de la suppression de l\'intervenant:', deleteIntervenantError);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de l\'intervenant' },
        { status: 500 }
      );
    }

    // Supprimer le contrat associé
    await supabase
      .from('contrats_intervenants')
      .delete()
      .eq('id', intervenant.contrat_id);

    return NextResponse.json({ message: 'Intervenant supprimé avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

