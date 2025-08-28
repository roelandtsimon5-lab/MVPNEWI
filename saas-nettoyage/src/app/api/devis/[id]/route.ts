import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { DevisFormData } from '@/types';

// GET /api/devis/[id] - Récupérer un devis spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('devis')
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
        lignes_devis(
          id,
          produit_id,
          quantite,
          prix_unitaire,
          remise,
          total_ligne,
          produits(
            id,
            nom,
            description,
            type_tarif,
            prix
          )
        )
      `)
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Devis non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération du devis:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération du devis' },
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

// PUT /api/devis/[id] - Mettre à jour un devis
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: DevisFormData = await request.json();

    // Validation basique
    if (!body.client_id || !body.lignes || body.lignes.length === 0) {
      return NextResponse.json(
        { error: 'Le client et au moins une ligne de devis sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier que le devis existe et n'est pas accepté
    const { data: existingDevis, error: fetchError } = await supabase
      .from('devis')
      .select('statut')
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

    if (existingDevis.statut === 'accepte') {
      return NextResponse.json(
        { error: 'Impossible de modifier un devis accepté' },
        { status: 409 }
      );
    }

    // Calculer les totaux
    let totalHT = 0;
    const lignesAvecTotaux = body.lignes.map(ligne => {
      const totalLigne = ligne.quantite * ligne.prix_unitaire * (1 - (ligne.remise || 0) / 100);
      totalHT += totalLigne;
      return {
        ...ligne,
        total_ligne: totalLigne,
      };
    });

    const tauxTVA = body.taux_tva || 20;
    const montantTVA = totalHT * (tauxTVA / 100);
    const totalTTC = totalHT + montantTVA;

    const devisData = {
      client_id: body.client_id,
      date_devis: body.date_devis,
      date_validite: body.date_validite,
      total_ht: totalHT,
      taux_tva: tauxTVA,
      montant_tva: montantTVA,
      total_ttc: totalTTC,
      notes: body.notes || '',
      conditions: body.conditions || '',
    };

    // Mettre à jour le devis
    const { error: updateError } = await supabase
      .from('devis')
      .update(devisData)
      .eq('id', params.id);

    if (updateError) {
      console.error('Erreur lors de la mise à jour du devis:', updateError);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du devis' },
        { status: 500 }
      );
    }

    // Supprimer les anciennes lignes
    const { error: deleteError } = await supabase
      .from('lignes_devis')
      .delete()
      .eq('devis_id', params.id);

    if (deleteError) {
      console.error('Erreur lors de la suppression des anciennes lignes:', deleteError);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour des lignes' },
        { status: 500 }
      );
    }

    // Créer les nouvelles lignes
    const lignesData = lignesAvecTotaux.map(ligne => ({
      devis_id: params.id,
      produit_id: ligne.produit_id,
      quantite: ligne.quantite,
      prix_unitaire: ligne.prix_unitaire,
      remise: ligne.remise || 0,
      total_ligne: ligne.total_ligne,
    }));

    const { error: insertError } = await supabase
      .from('lignes_devis')
      .insert(lignesData);

    if (insertError) {
      console.error('Erreur lors de la création des nouvelles lignes:', insertError);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour des lignes' },
        { status: 500 }
      );
    }

    // Récupérer le devis mis à jour
    const { data: devisComplet } = await supabase
      .from('devis')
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
      .eq('id', params.id)
      .single();

    return NextResponse.json({ data: devisComplet });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// DELETE /api/devis/[id] - Supprimer un devis
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier que le devis n'est pas accepté
    const { data: devis, error: fetchError } = await supabase
      .from('devis')
      .select('statut')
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

    if (devis.statut === 'accepte') {
      return NextResponse.json(
        { error: 'Impossible de supprimer un devis accepté' },
        { status: 409 }
      );
    }

    // Supprimer les lignes de devis (cascade automatique normalement)
    const { error: lignesError } = await supabase
      .from('lignes_devis')
      .delete()
      .eq('devis_id', params.id);

    if (lignesError) {
      console.error('Erreur lors de la suppression des lignes:', lignesError);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression des lignes de devis' },
        { status: 500 }
      );
    }

    // Supprimer le devis
    const { error: devisError } = await supabase
      .from('devis')
      .delete()
      .eq('id', params.id);

    if (devisError) {
      console.error('Erreur lors de la suppression du devis:', devisError);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression du devis' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Devis supprimé avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

