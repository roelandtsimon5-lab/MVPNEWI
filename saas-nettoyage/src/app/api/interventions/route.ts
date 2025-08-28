import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { InterventionFormData } from '@/types';

// GET /api/interventions - Liste des interventions avec pagination et recherche
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const statut = searchParams.get('statut') || '';
    const intervenant_id = searchParams.get('intervenant_id') || '';
    const prestation_id = searchParams.get('prestation_id') || '';
    const date_debut = searchParams.get('date_debut') || '';
    const date_fin = searchParams.get('date_fin') || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('interventions')
      .select(`
        *,
        prestations!inner(
          nom,
          type,
          clients(nom, email)
        ),
        intervenants(
          nom,
          prenom,
          email
        )
      `, { count: 'exact' });

    // Recherche par nom de prestation ou nom du client
    if (search) {
      query = query.or(`prestations.nom.ilike.%${search}%,prestations.clients.nom.ilike.%${search}%`);
    }

    // Filtrage par statut
    if (statut && statut !== 'tous') {
      query = query.eq('statut', statut);
    }

    // Filtrage par intervenant
    if (intervenant_id) {
      query = query.eq('intervenant_id', intervenant_id);
    }

    // Filtrage par prestation
    if (prestation_id) {
      query = query.eq('prestation_id', prestation_id);
    }

    // Filtrage par période
    if (date_debut) {
      query = query.gte('date_intervention', date_debut);
    }
    if (date_fin) {
      query = query.lte('date_intervention', date_fin);
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('date_intervention', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des interventions:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des interventions' },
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

// POST /api/interventions - Créer une nouvelle intervention
export async function POST(request: NextRequest) {
  try {
    const body: InterventionFormData = await request.json();

    // Validation basique
    if (!body.prestation_id || !body.date_intervention || !body.heure_debut) {
      return NextResponse.json(
        { error: 'La prestation, la date et l\'heure de début sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier que la prestation existe et est active
    const { data: prestation, error: prestationError } = await supabase
      .from('prestations')
      .select('statut, type, date_debut, date_fin')
      .eq('id', body.prestation_id)
      .single();

    if (prestationError || !prestation) {
      return NextResponse.json(
        { error: 'Prestation non trouvée' },
        { status: 404 }
      );
    }

    if (prestation.statut !== 'active') {
      return NextResponse.json(
        { error: 'Impossible de créer une intervention pour une prestation inactive' },
        { status: 409 }
      );
    }

    // Vérifier les dates pour les prestations régulières
    if (prestation.type === 'reguliere') {
      const dateIntervention = new Date(body.date_intervention);
      const dateDebut = new Date(prestation.date_debut);
      const dateFin = prestation.date_fin ? new Date(prestation.date_fin) : null;

      if (dateIntervention < dateDebut) {
        return NextResponse.json(
          { error: 'La date d\'intervention ne peut pas être antérieure à la date de début de la prestation' },
          { status: 400 }
        );
      }

      if (dateFin && dateIntervention > dateFin) {
        return NextResponse.json(
          { error: 'La date d\'intervention ne peut pas être postérieure à la date de fin de la prestation' },
          { status: 400 }
        );
      }
    }

    // Vérifier la disponibilité de l'intervenant (si fourni)
    if (body.intervenant_id) {
      const { data: conflits } = await supabase
        .from('interventions')
        .select('id')
        .eq('intervenant_id', body.intervenant_id)
        .eq('date_intervention', body.date_intervention)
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
      statut: 'planifiee',
      notes: body.notes || '',
    };

    const { data, error } = await supabase
      .from('interventions')
      .insert([interventionData])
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
      console.error('Erreur lors de la création de l\'intervention:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la création de l\'intervention' },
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

