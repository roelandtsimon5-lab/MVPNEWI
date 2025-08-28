import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ProduitFormData } from '@/types';

// GET /api/produits - Liste des produits/services avec pagination et recherche
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const type_tarif = searchParams.get('type_tarif') || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('produits')
      .select('*', { count: 'exact' });

    // Recherche par nom ou description
    if (search) {
      query = query.or(`nom.ilike.%${search}%,description.ilike.%${search}%`);
    }

    // Filtrage par type de tarification
    if (type_tarif && type_tarif !== 'tous') {
      query = query.eq('type_tarif', type_tarif);
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des produits' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      data,
      count: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

// POST /api/produits - Créer un nouveau produit/service
export async function POST(request: NextRequest) {
  try {
    const body: ProduitFormData = await request.json();

    // Validation basique
    if (!body.nom || !body.type_tarif || body.prix === undefined || body.prix < 0) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être remplis et le prix doit être positif' },
        { status: 400 }
      );
    }

    // Vérifier si le nom existe déjà
    const { data: existingProduit } = await supabase
      .from('produits')
      .select('id')
      .eq('nom', body.nom)
      .single();

    if (existingProduit) {
      return NextResponse.json(
        { error: 'Un produit avec ce nom existe déjà' },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from('produits')
      .insert([body])
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la création du produit:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la création du produit' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

