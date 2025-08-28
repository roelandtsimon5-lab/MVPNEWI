import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { PrestationFormData } from '@/types';

// GET /api/prestations/[id] - Récupérer une prestation spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('prestations')
      .select(`
        *,
        clients(
          id,
          nom,
          email,
          telephone,
          adresse,
          code_postal,
          ville
        ),
        devis(
          id,
          numero_devis,
          total_ttc
        ),
        interventions(
          id,
          date_intervention,
          heure_debut,
          heure_fin,
          duree_reelle,
          statut,
          notes,
          intervenants(
            id,
            nom,
            prenom,
            email
          )
        )
      `)
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Prestation non trouvée' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération de la prestation:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération de la prestation' },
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

// PUT /api/prestations/[id] - Mettre à jour une prestation
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: PrestationFormData = await request.json();

    // Validation basique
    if (!body.client_id || !body.nom || !body.type) {
      return NextResponse.json(
        { error: 'Le client, le nom et le type sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier que la prestation existe
    const { data: existingPrestation, error: fetchError } = await supabase
      .from('prestations')
      .select('statut')
      .eq('id', params.id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Prestation non trouvée' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: 'Erreur lors de la vérification de la prestation' },
        { status: 500 }
      );
    }

    // Validation spécifique selon le type
    if (body.type === 'reguliere') {
      if (!body.frequence || !body.date_debut) {
        return NextResponse.json(
          { error: 'La fréquence et la date de début sont obligatoires pour une prestation régulière' },
          { status: 400 }
        );
      }
    } else if (body.type === 'ponctuelle') {
      if (!body.date_prestation) {
        return NextResponse.json(
          { error: 'La date de prestation est obligatoire pour une prestation ponctuelle' },
          { status: 400 }
        );
      }
    }

    const prestationData = {
      client_id: body.client_id,
      nom: body.nom,
      description: body.description || '',
      type: body.type,
      frequence: body.frequence || null,
      date_debut: body.date_debut || null,
      date_fin: body.date_fin || null,
      date_prestation: body.date_prestation || null,
      duree_estimee: body.duree_estimee || null,
      prix_unitaire: body.prix_unitaire || 0,
      mode_facturation: body.mode_facturation || 'forfait',
      notes: body.notes || '',
    };

    const { data, error } = await supabase
      .from('prestations')
      .update(prestationData)
      .eq('id', params.id)
      .select(`
        *,
        clients(nom, email),
        devis(numero_devis)
      `)
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour de la prestation:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour de la prestation' },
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

// DELETE /api/prestations/[id] - Supprimer une prestation
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier s'il y a des interventions liées
    const { data: interventions } = await supabase
      .from('interventions')
      .select('id, statut')
      .eq('prestation_id', params.id)
      .limit(1);

    if (interventions && interventions.length > 0) {
      // Vérifier s'il y a des interventions validées
      const interventionsValidees = interventions.filter(i => i.statut === 'validee');
      if (interventionsValidees.length > 0) {
        return NextResponse.json(
          { error: 'Impossible de supprimer une prestation avec des interventions validées' },
          { status: 409 }
        );
      }
    }

    // Supprimer les interventions non validées
    if (interventions && interventions.length > 0) {
      const { error: interventionsError } = await supabase
        .from('interventions')
        .delete()
        .eq('prestation_id', params.id)
        .neq('statut', 'validee');

      if (interventionsError) {
        console.error('Erreur lors de la suppression des interventions:', interventionsError);
        return NextResponse.json(
          { error: 'Erreur lors de la suppression des interventions liées' },
          { status: 500 }
        );
      }
    }

    // Supprimer la prestation
    const { error } = await supabase
      .from('prestations')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Erreur lors de la suppression de la prestation:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression de la prestation' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Prestation supprimée avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

