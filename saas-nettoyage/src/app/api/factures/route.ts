import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/factures - Liste des factures avec pagination et recherche
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const statut = searchParams.get('statut') || '';
    const client_id = searchParams.get('client_id') || '';
    const date_debut = searchParams.get('date_debut') || '';
    const date_fin = searchParams.get('date_fin') || '';
    const offset = (page - 1) * limit;

    let query = supabase
      .from('factures')
      .select(`
        *,
        clients!inner(nom, email),
        lignes_factures(
          id,
          intervention_id,
          description,
          montant,
          interventions(
            date_intervention,
            prestations(nom)
          )
        )
      `, { count: 'exact' });

    // Recherche par numéro de facture ou nom du client
    if (search) {
      query = query.or(`numero_facture.ilike.%${search}%,clients.nom.ilike.%${search}%`);
    }

    // Filtrage par statut
    if (statut && statut !== 'tous') {
      query = query.eq('statut', statut);
    }

    // Filtrage par client
    if (client_id) {
      query = query.eq('client_id', client_id);
    }

    // Filtrage par période
    if (date_debut) {
      query = query.gte('date_facture', date_debut);
    }
    if (date_fin) {
      query = query.lte('date_facture', date_fin);
    }

    const { data, error, count } = await query
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des factures:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des factures' },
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

// POST /api/factures - Générer des factures automatiquement
export async function POST(request: NextRequest) {
  try {
    const { periode, client_ids } = await request.json();

    // Validation
    if (!periode) {
      return NextResponse.json(
        { error: 'La période est obligatoire (format: YYYY-MM)' },
        { status: 400 }
      );
    }

    const [year, month] = periode.split('-');
    const dateDebut = new Date(parseInt(year), parseInt(month) - 1, 1);
    const dateFin = new Date(parseInt(year), parseInt(month), 0);

    // Récupérer les interventions validées pour la période
    let interventionsQuery = supabase
      .from('interventions')
      .select(`
        *,
        prestations(
          client_id,
          nom,
          mode_facturation,
          prix_unitaire,
          clients(nom, email)
        )
      `)
      .eq('statut', 'validee')
      .gte('date_intervention', dateDebut.toISOString().split('T')[0])
      .lte('date_intervention', dateFin.toISOString().split('T')[0])
      .is('facture_id', null); // Interventions non encore facturées

    // Filtrer par clients si spécifié
    if (client_ids && client_ids.length > 0) {
      interventionsQuery = interventionsQuery.in('prestations.client_id', client_ids);
    }

    const { data: interventions, error: interventionsError } = await interventionsQuery;

    if (interventionsError) {
      console.error('Erreur lors de la récupération des interventions:', interventionsError);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération des interventions' },
        { status: 500 }
      );
    }

    if (!interventions || interventions.length === 0) {
      return NextResponse.json(
        { error: 'Aucune intervention validée à facturer pour cette période' },
        { status: 404 }
      );
    }

    // Grouper les interventions par client
    const interventionsParClient = interventions.reduce((acc, intervention) => {
      const clientId = intervention.prestations?.client_id;
      if (!clientId) return acc;

      if (!acc[clientId]) {
        acc[clientId] = {
          client: intervention.prestations?.clients,
          interventions: [],
        };
      }
      acc[clientId].interventions.push(intervention);
      return acc;
    }, {} as Record<string, any>);

    const facturesCreees = [];

    // Créer une facture par client
    for (const [clientId, data] of Object.entries(interventionsParClient)) {
      const { client, interventions: clientInterventions } = data as any;

      // Générer le numéro de facture
      const yearMonth = periode.replace('-', '');
      const { data: lastFacture } = await supabase
        .from('factures')
        .select('numero_facture')
        .like('numero_facture', `FAC-${yearMonth}-%`)
        .order('numero_facture', { ascending: false })
        .limit(1)
        .single();

      let nextNumber = 1;
      if (lastFacture?.numero_facture) {
        const lastNumber = parseInt(lastFacture.numero_facture.split('-')[2]);
        nextNumber = lastNumber + 1;
      }

      const numeroFacture = `FAC-${yearMonth}-${nextNumber.toString().padStart(4, '0')}`;

      // Calculer le montant total
      let totalHT = 0;
      const lignesFacture = clientInterventions.map((intervention: any) => {
        let montant = 0;
        
        if (intervention.prestations?.mode_facturation === 'heure') {
          // Facturation à l'heure
          const duree = intervention.duree_reelle || intervention.duree_estimee || 0;
          montant = duree * (intervention.prestations?.prix_unitaire || 0);
        } else {
          // Facturation forfaitaire
          montant = intervention.prestations?.prix_unitaire || 0;
        }

        totalHT += montant;

        return {
          intervention_id: intervention.id,
          description: `${intervention.prestations?.nom} - ${new Date(intervention.date_intervention).toLocaleDateString('fr-FR')}`,
          montant,
        };
      });

      const tauxTVA = 20; // TVA par défaut
      const montantTVA = totalHT * (tauxTVA / 100);
      const totalTTC = totalHT + montantTVA;

      // Créer la facture
      const factureData = {
        numero_facture: numeroFacture,
        client_id: clientId,
        date_facture: new Date().toISOString().split('T')[0],
        date_echeance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +30 jours
        total_ht: totalHT,
        taux_tva: tauxTVA,
        montant_tva: montantTVA,
        total_ttc: totalTTC,
        statut: 'brouillon',
      };

      const { data: facture, error: factureError } = await supabase
        .from('factures')
        .insert([factureData])
        .select()
        .single();

      if (factureError) {
        console.error('Erreur lors de la création de la facture:', factureError);
        continue;
      }

      // Créer les lignes de facture
      const lignesData = lignesFacture.map(ligne => ({
        facture_id: facture.id,
        ...ligne,
      }));

      const { error: lignesError } = await supabase
        .from('lignes_factures')
        .insert(lignesData);

      if (lignesError) {
        console.error('Erreur lors de la création des lignes de facture:', lignesError);
        // Supprimer la facture en cas d'erreur
        await supabase.from('factures').delete().eq('id', facture.id);
        continue;
      }

      // Marquer les interventions comme facturées
      const { error: updateError } = await supabase
        .from('interventions')
        .update({ facture_id: facture.id })
        .in('id', clientInterventions.map((i: any) => i.id));

      if (updateError) {
        console.error('Erreur lors de la mise à jour des interventions:', updateError);
      }

      facturesCreees.push({
        ...facture,
        client: client,
        lignes_count: lignesData.length,
      });
    }

    return NextResponse.json({ 
      data: facturesCreees,
      message: `${facturesCreees.length} facture(s) créée(s) avec succès`
    }, { status: 201 });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

