'use client';

import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import { Button } from '@/components/ui/button';
import { LogOut, User, AlertTriangle } from 'lucide-react';
import { signOut, isSupabaseConfigured } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Configuration Warning */}
        {!isSupabaseConfigured && (
          <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-3">
            <div className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">
                Configuration Supabase requise - Créez un fichier .env.local avec vos clés Supabase
              </span>
            </div>
          </div>
        )}
        
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Tableau de bord
              </h2>
              <p className="text-sm text-gray-600">
                Gérez votre entreprise de nettoyage en toute simplicité
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm">
                <User className="h-4 w-4 mr-2" />
                Profil
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
