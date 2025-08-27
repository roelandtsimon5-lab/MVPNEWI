'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  Receipt, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Package,
  FileText,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DashboardStats {
  clients: number;
  intervenants: number;
  prestations: number;
  interventions: {
    total: number;
    planifiees: number;
    en_cours: number;
    terminees: number;
    validees: number;
  };
  devis: {
    total: number;
    en_attente: number;
    acceptes: number;
    ca_potentiel: number;
  };
  factures: {
    total: number;
    payees: number;
    en_attente: number;
    ca_encaisse: number;
  };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    clients: 0,
    intervenants: 0,
    prestations: 0,
    interventions: {
      total: 0,
      planifiees: 0,
      en_cours: 0,
      terminees: 0,
      validees: 0,
    },
    devis: {
      total: 0,
      en_attente: 0,
      acceptes: 0,
      ca_potentiel: 0,
    },
    factures: {
      total: 0,
      payees: 0,
      en_attente: 0,
      ca_encaisse: 0,
    },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Simuler le chargement des statistiques
        // En production, ces données viendraient des APIs
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setStats({
          clients: 24,
          intervenants: 8,
          prestations: 45,
          interventions: {
            total: 156,
            planifiees: 12,
            en_cours: 3,
            terminees: 8,
            validees: 133,
          },
          devis: {
            total: 18,
            en_attente: 5,
            acceptes: 12,
            ca_potentiel: 15750,
          },
          factures: {
            total: 32,
            payees: 28,
            en_attente: 4,
            ca_encaisse: 8450,
          },
        });
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatMontant = (montant: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(montant);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2">Chargement du tableau de bord...</span>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600">
            Bienvenue dans votre SaaS de gestion de nettoyage - {format(new Date(), 'EEEE dd MMMM yyyy', { locale: fr })}
          </p>
        </div>

        {/* Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Clients actifs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.clients}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Intervenants</p>
                <p className="text-2xl font-bold text-gray-900">{stats.intervenants}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Prestations actives</p>
                <p className="text-2xl font-bold text-gray-900">{stats.prestations}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">CA encaissé</p>
                <p className="text-2xl font-bold text-gray-900">{formatMontant(stats.factures.ca_encaisse)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Métriques détaillées */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interventions */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Interventions</h3>
              <Link href="/planning">
                <Button variant="ghost" size="sm">
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total ce mois</span>
                <span className="font-medium">{stats.interventions.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  Planifiées
                </span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {stats.interventions.planifiees}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-orange-500" />
                  En cours
                </span>
                <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                  {stats.interventions.en_cours}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Validées
                </span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {stats.interventions.validees}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Devis */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Devis</h3>
              <Link href="/devis">
                <Button variant="ghost" size="sm">
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total</span>
                <span className="font-medium">{stats.devis.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  En attente
                </span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {stats.devis.en_attente}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Acceptés
                </span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {stats.devis.acceptes}
                </Badge>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-medium text-gray-700">CA potentiel</span>
                <span className="font-bold text-green-600">{formatMontant(stats.devis.ca_potentiel)}</span>
              </div>
            </div>
          </Card>

          {/* Facturation */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Facturation</h3>
              <Link href="/factures">
                <Button variant="ghost" size="sm">
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total factures</span>
                <span className="font-medium">{stats.factures.total}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Payées
                </span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {stats.factures.payees}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                  En attente
                </span>
                <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                  {stats.factures.en_attente}
                </Badge>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-medium text-gray-700">CA encaissé</span>
                <span className="font-bold text-green-600">{formatMontant(stats.factures.ca_encaisse)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Actions rapides */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href="/clients">
              <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                <Users className="h-6 w-6" />
                <span className="text-sm">Gérer les clients</span>
              </Button>
            </Link>
            <Link href="/devis">
              <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                <FileText className="h-6 w-6" />
                <span className="text-sm">Créer un devis</span>
              </Button>
            </Link>
            <Link href="/planning">
              <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                <Calendar className="h-6 w-6" />
                <span className="text-sm">Voir le planning</span>
              </Button>
            </Link>
            <Link href="/catalogue">
              <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                <Package className="h-6 w-6" />
                <span className="text-sm">Catalogue services</span>
              </Button>
            </Link>
          </div>
        </Card>

        {/* Activité récente */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activité récente</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  Intervention chez <span className="font-medium">Entreprise ABC</span> terminée
                </p>
                <p className="text-sm text-gray-500">Il y a 2 heures</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  Nouveau devis créé pour <span className="font-medium">Restaurant Le Gourmet</span>
                </p>
                <p className="text-sm text-gray-500">Il y a 4 heures</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  Facture en retard pour <span className="font-medium">Hôtel Central</span>
                </p>
                <p className="text-sm text-gray-500">Il y a 1 jour</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-purple-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">
                  Facture payée par <span className="font-medium">Cabinet Médical Santé+</span>
                </p>
                <p className="text-sm text-gray-500">Il y a 2 jours</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}