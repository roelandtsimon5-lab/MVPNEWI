import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { IntervenantFormData } from '@/types';

// GET /api/intervenants - Liste des intervenants avec pagination et recherche
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const statut = searchParams.get('statut') || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('intervenants')
      .select(`
        *,
        contrats_intervenants (
          id,
          type,
          taux_horaire,
          taux_forfaitaire
        )
      `, { count: 'exact' });

    // Recherche par nom, prénom ou email
    if (search) {
      query = query.or(`nom.ilike.%${search}%,prenom.ilike.%${search}%,email.ilike.%${search}%`);
    }

    // Filtrage par statut
    if (statut && statut !== 'tous') {
      query = query.eq('statut', statut);
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des intervenants:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des intervenants' },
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

// POST /api/intervenants - Créer un nouvel intervenant avec son contrat
export async function POST(request: NextRequest) {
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

    // Vérifier si l'email existe déjà
    const { data: existingIntervenant } = await supabase
      .from('intervenants')
      .select('id')
      .eq('email', body.email)
      .single();

    if (existingIntervenant) {
      return NextResponse.json(
        { error: 'Un intervenant avec cet email existe déjà' },
        { status: 409 }
      );
    }

    // Transaction : créer d'abord le contrat, puis l'intervenant
    const { data: contrat, error: contratError } = await supabase
      .from('contrats_intervenants')
      .insert([{
        type: body.type_contrat,
        taux_horaire: body.type_contrat === 'horaire' ? body.taux_horaire : null,
        taux_forfaitaire: body.type_contrat === 'forfaitaire' ? body.taux_forfaitaire : null,
      }])
      .select()
      .single();

    if (contratError) {
      console.error('Erreur lors de la création du contrat:', contratError);
      return NextResponse.json(
        { error: 'Erreur lors de la création du contrat' },
        { status: 500 }
      );
    }

    // Créer l'intervenant avec le contrat
    const { data: intervenant, error: intervenantError } = await supabase
      .from('intervenants')
      .insert([{
        nom: body.nom,
        prenom: body.prenom,
        email: body.email,
        telephone: body.telephone,
        adresse: body.adresse,
        statut: body.statut || 'actif',
        contrat_id: contrat.id,
      }])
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

    if (intervenantError) {
      // Supprimer le contrat créé en cas d'erreur
      await supabase.from('contrats_intervenants').delete().eq('id', contrat.id);
      
      console.error('Erreur lors de la création de l\'intervenant:', intervenantError);
      return NextResponse.json(
        { error: 'Erreur lors de la création de l\'intervenant' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: intervenant }, { status: 201 });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

