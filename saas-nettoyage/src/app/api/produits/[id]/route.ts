import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ProduitFormData } from '@/types';

// GET /api/produits/[id] - Récupérer un produit spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('produits')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Produit non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération du produit:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération du produit' },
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

// PUT /api/produits/[id] - Mettre à jour un produit
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: ProduitFormData = await request.json();

    // Validation basique
    if (!body.nom || !body.type_tarif || body.prix === undefined || body.prix < 0) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être remplis et le prix doit être positif' },
        { status: 400 }
      );
    }

    // Vérifier si le nom existe déjà pour un autre produit
    const { data: existingProduit } = await supabase
      .from('produits')
      .select('id')
      .eq('nom', body.nom)
      .neq('id', params.id)
      .single();

    if (existingProduit) {
      return NextResponse.json(
        { error: 'Un autre produit avec ce nom existe déjà' },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from('produits')
      .update(body)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Produit non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la mise à jour du produit:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du produit' },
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

// DELETE /api/produits/[id] - Supprimer un produit
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier s'il y a des lignes de devis liées
    const { data: lignesDevis } = await supabase
      .from('lignes_devis')
      .select('id')
      .eq('produit_id', params.id)
      .limit(1);

    if (lignesDevis && lignesDevis.length > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un produit utilisé dans des devis' },
        { status: 409 }
      );
    }

    const { error } = await supabase
      .from('produits')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Erreur lors de la suppression du produit:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression du produit' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Produit supprimé avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

