import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { PrestationFormData } from '@/types';

// GET /api/prestations - Liste des prestations avec pagination et recherche
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const statut = searchParams.get('statut') || '';
    const client_id = searchParams.get('client_id') || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('prestations')
      .select(`
        *,
        clients!inner(nom, email),
        devis(numero_devis),
        interventions(
          id,
          date_intervention,
          heure_debut,
          heure_fin,
          statut,
          intervenants(nom, prenom)
        )
      `, { count: 'exact' });

    // Recherche par nom de prestation ou nom du client
    if (search) {
      query = query.or(`nom.ilike.%${search}%,clients.nom.ilike.%${search}%`);
    }

    // Filtrage par type
    if (type && type !== 'tous') {
      query = query.eq('type', type);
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
      console.error('Erreur lors de la récupération des prestations:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des prestations' },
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

// POST /api/prestations - Créer une nouvelle prestation
export async function POST(request: NextRequest) {
  try {
    const body: PrestationFormData = await request.json();

    // Validation basique
    if (!body.client_id || !body.nom || !body.type) {
      return NextResponse.json(
        { error: 'Le client, le nom et le type sont obligatoires' },
        { status: 400 }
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

    // Vérifier que le devis existe et est accepté (si fourni)
    if (body.devis_id) {
      const { data: devis, error: devisError } = await supabase
        .from('devis')
        .select('statut')
        .eq('id', body.devis_id)
        .single();

      if (devisError || !devis) {
        return NextResponse.json(
          { error: 'Devis non trouvé' },
          { status: 404 }
        );
      }

      if (devis.statut !== 'accepte') {
        return NextResponse.json(
          { error: 'Seuls les devis acceptés peuvent être convertis en prestation' },
          { status: 409 }
        );
      }
    }

    const prestationData = {
      client_id: body.client_id,
      devis_id: body.devis_id || null,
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
      statut: 'active',
      notes: body.notes || '',
    };

    const { data, error } = await supabase
      .from('prestations')
      .insert([prestationData])
      .select(`
        *,
        clients(nom, email),
        devis(numero_devis)
      `)
      .single();

    if (error) {
      console.error('Erreur lors de la création de la prestation:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la création de la prestation' },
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

