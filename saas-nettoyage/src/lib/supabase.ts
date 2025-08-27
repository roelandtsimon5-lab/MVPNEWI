import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Vérification des variables d'environnement
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Configuration Supabase manquante!');
  console.error('📝 Créez un fichier .env.local avec:');
  console.error('   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co');
  console.error('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here');
  console.error('🔗 Obtenez vos clés sur: https://app.supabase.com/project/YOUR_PROJECT_ID/settings/api');
}

// Utiliser des valeurs par défaut pour éviter l'erreur de construction d'URL
const defaultUrl = supabaseUrl || 'https://placeholder.supabase.co';
const defaultKey = supabaseAnonKey || 'placeholder-key';

export const supabase = createClient(defaultUrl, defaultKey);

// Flag pour indiquer si la configuration est valide
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Configuration pour l'authentification
export const authConfig = {
  redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/dashboard`,
};

// Helper pour vérifier si l'utilisateur est connecté
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    return null;
  }
  return user;
};

// Helper pour la déconnexion
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error('Erreur lors de la déconnexion:', error);
  }
  return { error };
};
