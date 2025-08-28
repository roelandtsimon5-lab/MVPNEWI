import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// PUT /api/devis/[id]/status - Changer le statut d'un devis
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { statut } = await request.json();

    // Validation du statut
    const statutsValides = ['brouillon', 'envoye', 'accepte', 'refuse', 'expire'];
    if (!statut || !statutsValides.includes(statut)) {
      return NextResponse.json(
        { error: 'Statut invalide' },
        { status: 400 }
      );
    }

    // Vérifier que le devis existe
    const { data: devis, error: fetchError } = await supabase
      .from('devis')
      .select('statut, date_validite')
      .eq('id', params.id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Devis non trouvé' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: 'Erreur lors de la vérification du devis' },
        { status: 500 }
      );
    }

    // Vérifications de logique métier
    if (devis.statut === 'accepte' && statut !== 'accepte') {
      return NextResponse.json(
        { error: 'Impossible de modifier le statut d\'un devis accepté' },
        { status: 409 }
      );
    }

    // Vérifier la date de validité pour le statut "expire"
    if (statut === 'expire') {
      const dateValidite = new Date(devis.date_validite);
      const aujourd_hui = new Date();
      if (dateValidite > aujourd_hui) {
        return NextResponse.json(
          { error: 'Impossible de marquer comme expiré un devis encore valide' },
          { status: 409 }
        );
      }
    }

    // Mettre à jour le statut
    const updateData: any = { statut };
    
    // Ajouter la date d'acceptation si le devis est accepté
    if (statut === 'accepte') {
      updateData.date_acceptation = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('devis')
      .update(updateData)
      .eq('id', params.id)
      .select(`
        *,
        clients(nom, email),
        lignes_devis(
          id,
          produit_id,
          quantite,
          prix_unitaire,
          remise,
          total_ligne,
          produits(nom, type_tarif)
        )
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

