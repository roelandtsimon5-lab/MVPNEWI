import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { DevisFormData } from '@/types';

// GET /api/devis - Liste des devis avec pagination et recherche
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const statut = searchParams.get('statut') || '';
    const client_id = searchParams.get('client_id') || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('devis')
      .select(`
        *,
        clients!inner(nom, email),
        lignes_devis(
          id,
          produit_id,
          quantite,
          prix_unitaire,
          remise,
          total_ligne,
          produits(nom, type_tarif)
        )
      `, { count: 'exact' });

    // Recherche par numéro de devis ou nom du client
    if (search) {
      query = query.or(`numero_devis.ilike.%${search}%,clients.nom.ilike.%${search}%`);
    }

    // Filtrage par statut
    if (statut && statut !== 'tous') {
      query = query.eq('statut', statut);
    }

    // Filtrage par client
    if (client_id) {
      query = query.eq('client_id', client_id);
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des devis:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des devis' },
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

// POST /api/devis - Créer un nouveau devis
export async function POST(request: NextRequest) {
  try {
    const body: DevisFormData = await request.json();

    // Validation basique
    if (!body.client_id || !body.lignes || body.lignes.length === 0) {
      return NextResponse.json(
        { error: 'Le client et au moins une ligne de devis sont obligatoires' },
        { status: 400 }
      );
    }

    // Générer le numéro de devis
    const year = new Date().getFullYear();
    const { data: lastDevis } = await supabase
      .from('devis')
      .select('numero_devis')
      .like('numero_devis', `DEV-${year}-%`)
      .order('numero_devis', { ascending: false })
      .limit(1)
      .single();

    let nextNumber = 1;
    if (lastDevis?.numero_devis) {
      const lastNumber = parseInt(lastDevis.numero_devis.split('-')[2]);
      nextNumber = lastNumber + 1;
    }

    const numeroDevis = `DEV-${year}-${nextNumber.toString().padStart(4, '0')}`;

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
      numero_devis: numeroDevis,
      client_id: body.client_id,
      date_devis: body.date_devis || new Date().toISOString().split('T')[0],
      date_validite: body.date_validite,
      statut: 'brouillon',
      total_ht: totalHT,
      taux_tva: tauxTVA,
      montant_tva: montantTVA,
      total_ttc: totalTTC,
      notes: body.notes || '',
      conditions: body.conditions || '',
    };

    // Créer le devis
    const { data: devis, error: devisError } = await supabase
      .from('devis')
      .insert([devisData])
      .select()
      .single();

    if (devisError) {
      console.error('Erreur lors de la création du devis:', devisError);
      return NextResponse.json(
        { error: 'Erreur lors de la création du devis' },
        { status: 500 }
      );
    }

    // Créer les lignes de devis
    const lignesData = lignesAvecTotaux.map(ligne => ({
      devis_id: devis.id,
      produit_id: ligne.produit_id,
      quantite: ligne.quantite,
      prix_unitaire: ligne.prix_unitaire,
      remise: ligne.remise || 0,
      total_ligne: ligne.total_ligne,
    }));

    const { error: lignesError } = await supabase
      .from('lignes_devis')
      .insert(lignesData);

    if (lignesError) {
      console.error('Erreur lors de la création des lignes:', lignesError);
      // Supprimer le devis créé en cas d'erreur
      await supabase.from('devis').delete().eq('id', devis.id);
      return NextResponse.json(
        { error: 'Erreur lors de la création des lignes de devis' },
        { status: 500 }
      );
    }

    // Récupérer le devis complet avec les lignes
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
      .eq('id', devis.id)
      .single();

    return NextResponse.json({ data: devisComplet }, { status: 201 });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

