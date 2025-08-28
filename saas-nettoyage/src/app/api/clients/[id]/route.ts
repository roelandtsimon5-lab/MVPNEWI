import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { ClientFormData } from '@/types';

// GET /api/clients/[id] - Récupérer un client spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Client non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la récupération du client:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la récupération du client' },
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

// PUT /api/clients/[id] - Mettre à jour un client
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: ClientFormData = await request.json();

    // Validation basique
    if (!body.nom || !body.prenom || !body.email || !body.telephone || !body.adresse) {
      return NextResponse.json(
        { error: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier si l'email existe déjà pour un autre client
    const { data: existingClient } = await supabase
      .from('clients')
      .select('id')
      .eq('email', body.email)
      .neq('id', params.id)
      .single();

    if (existingClient) {
      return NextResponse.json(
        { error: 'Un autre client avec cet email existe déjà' },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from('clients')
      .update(body)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Client non trouvé' },
          { status: 404 }
        );
      }
      console.error('Erreur lors de la mise à jour du client:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la mise à jour du client' },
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

// DELETE /api/clients/[id] - Supprimer un client (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier s'il y a des devis liés
    const { data: devis } = await supabase
      .from('devis')
      .select('id')
      .eq('client_id', params.id)
      .limit(1);

    if (devis && devis.length > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un client ayant des devis associés' },
        { status: 409 }
      );
    }

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Erreur lors de la suppression du client:', error);
      return NextResponse.json(
        { error: 'Erreur lors de la suppression du client' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Client supprimé avec succès' });
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

