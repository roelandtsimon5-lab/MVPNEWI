'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useInterventionsPlanning } from '@/hooks/useInterventions';
import { useAllIntervenants } from '@/hooks/useIntervenants';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight, Plus, Filter, Users, Clock } from 'lucide-react';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

const statutColors = {
  planifiee: 'bg-blue-100 text-blue-800 border-blue-200',
  en_cours: 'bg-orange-100 text-orange-800 border-orange-200',
  terminee: 'bg-green-100 text-green-800 border-green-200',
  validee: 'bg-purple-100 text-purple-800 border-purple-200',
  annulee: 'bg-red-100 text-red-800 border-red-200',
};

const statutLabels = {
  planifiee: 'Planifiée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  validee: 'Validée',
  annulee: 'Annulée',
};

export default function PlanningPage() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedIntervenant, setSelectedIntervenant] = useState('tous');
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Lundi
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 }); // Dimanche
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const { interventions, loading, error } = useInterventionsPlanning(
    format(weekStart, 'yyyy-MM-dd'),
    format(weekEnd, 'yyyy-MM-dd')
  );

  const { intervenants } = useAllIntervenants();

  const filteredInterventions = selectedIntervenant === 'tous' 
    ? interventions 
    : interventions.filter(i => i.intervenant_id === selectedIntervenant);

  const getInterventionsForDay = (date: Date) => {
    return filteredInterventions.filter(intervention => 
      isSameDay(parseISO(intervention.date_intervention), date)
    );
  };

  const getInterventionsForDayAndHour = (date: Date, hour: number) => {
    const dayInterventions = getInterventionsForDay(date);
    return dayInterventions.filter(intervention => {
      const heureDebut = parseInt(intervention.heure_debut.split(':')[0]);
      const heureFin = intervention.heure_fin ? parseInt(intervention.heure_fin.split(':')[0]) : heureDebut + 2;
      return hour >= heureDebut && hour < heureFin;
    });
  };

  const previousWeek = () => {
    setCurrentWeek(subWeeks(currentWeek, 1));
  };

  const nextWeek = () => {
    setCurrentWeek(addWeeks(currentWeek, 1));
  };

  const goToToday = () => {
    setCurrentWeek(new Date());
  };

  const formatTime = (time: string) => {
    return time.slice(0, 5); // HH:MM
  };

  const getIntervenantName = (intervenantId: string) => {
    const intervenant = intervenants.find(i => i.id === intervenantId);
    return intervenant ? `${intervenant.prenom} ${intervenant.nom}` : 'Non assigné';
  };

  const renderWeekView = () => {
    const hours = Array.from({ length: 12 }, (_, i) => i + 7); // 7h à 18h

    return (
      <div className="overflow-x-auto">
        <div className="min-w-full">
          {/* En-tête des jours */}
          <div className="grid grid-cols-8 gap-1 mb-4">
            <div className="p-2"></div> {/* Colonne des heures */}
            {weekDays.map((day) => (
              <div key={day.toISOString()} className="p-2 text-center">
                <div className="font-semibold text-gray-900">
                  {format(day, 'EEEE', { locale: fr })}
                </div>
                <div className="text-sm text-gray-600">
                  {format(day, 'dd/MM')}
                </div>
                <div className="text-xs text-blue-600 mt-1">
                  {getInterventionsForDay(day).length} intervention{getInterventionsForDay(day).length !== 1 ? 's' : ''}
                </div>
              </div>
            ))}
          </div>

          {/* Grille horaire */}
          <div className="grid grid-cols-8 gap-1">
            {hours.map((hour) => (
              <div key={hour} className="contents">
                {/* Colonne des heures */}
                <div className="p-2 text-right text-sm text-gray-500 font-medium border-r">
                  {hour}:00
                </div>
                
                {/* Colonnes des jours */}
                {weekDays.map((day) => {
                  const dayInterventions = getInterventionsForDayAndHour(day, hour);
                  
                  return (
                    <div key={`${day.toISOString()}-${hour}`} className="min-h-16 p-1 border border-gray-100">
                      {dayInterventions.map((intervention) => (
                        <div
                          key={intervention.id}
                          className={`p-2 rounded-md text-xs mb-1 border cursor-pointer hover:shadow-sm transition-shadow ${
                            statutColors[intervention.statut as keyof typeof statutColors]
                          }`}
                          title={`${intervention.prestations?.nom} - ${getIntervenantName(intervention.intervenant_id || '')}`}
                        >
                          <div className="font-medium truncate">
                            {intervention.prestations?.clients?.nom}
                          </div>
                          <div className="truncate text-xs opacity-75">
                            {intervention.prestations?.nom}
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatTime(intervention.heure_debut)}</span>
                            {intervention.heure_fin && (
                              <span>-{formatTime(intervention.heure_fin)}</span>
                            )}
                          </div>
                          {intervention.intervenant_id && (
                            <div className="text-xs mt-1 opacity-75">
                              {getIntervenantName(intervention.intervenant_id)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const today = weekDays[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1] || weekDays[0];
    const dayInterventions = getInterventionsForDay(today);
    const hours = Array.from({ length: 12 }, (_, i) => i + 7);

    return (
      <div className="space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold">
            {format(today, 'EEEE dd MMMM yyyy', { locale: fr })}
          </h2>
          <p className="text-gray-600">
            {dayInterventions.length} intervention{dayInterventions.length !== 1 ? 's' : ''} prévue{dayInterventions.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {hours.map((hour) => {
            const hourInterventions = getInterventionsForDayAndHour(today, hour);
            
            return (
              <div key={hour} className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="text-sm font-medium text-gray-500 w-16">
                  {hour}:00
                </div>
                <div className="flex-1 space-y-2">
                  {hourInterventions.length === 0 ? (
                    <div className="text-gray-400 text-sm">Aucune intervention</div>
                  ) : (
                    hourInterventions.map((intervention) => (
                      <Card key={intervention.id} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">
                              {intervention.prestations?.clients?.nom}
                            </div>
                            <div className="text-sm text-gray-600">
                              {intervention.prestations?.nom}
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {formatTime(intervention.heure_debut)}
                                {intervention.heure_fin && ` - ${formatTime(intervention.heure_fin)}`}
                              </div>
                              {intervention.intervenant_id && (
                                <div className="flex items-center gap-1">
                                  <Users className="h-4 w-4" />
                                  {getIntervenantName(intervention.intervenant_id)}
                                </div>
                              )}
                            </div>
                          </div>
                          <Badge 
                            variant="secondary"
                            className={statutColors[intervention.statut as keyof typeof statutColors]}
                          >
                            {statutLabels[intervention.statut as keyof typeof statutLabels]}
                          </Badge>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="h-6 w-6" />
              Planning des interventions
            </h1>
            <p className="text-gray-600">
              Semaine du {format(weekStart, 'dd MMMM', { locale: fr })} au {format(weekEnd, 'dd MMMM yyyy', { locale: fr })}
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={goToToday} variant="outline">
              Aujourd'hui
            </Button>
            <Button disabled>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle intervention
            </Button>
          </div>
        </div>

        {/* Contrôles */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Navigation semaine */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={previousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={nextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Filtre intervenant */}
            <Select value={selectedIntervenant} onValueChange={setSelectedIntervenant}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tous">Tous les intervenants</SelectItem>
                {intervenants.map((intervenant) => (
                  <SelectItem key={intervenant.id} value={intervenant.id}>
                    {intervenant.prenom} {intervenant.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Mode d'affichage */}
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'week' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('week')}
            >
              Semaine
            </Button>
            <Button
              variant={viewMode === 'day' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('day')}
            >
              Jour
            </Button>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(statutLabels).map(([statut, label]) => {
            const count = filteredInterventions.filter(i => i.statut === statut).length;
            return (
              <Card key={statut} className="p-4">
                <div className="text-sm text-gray-600">{label}</div>
                <div className="text-2xl font-bold">{count}</div>
              </Card>
            );
          })}
        </div>

        {/* Contenu principal */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Chargement du planning...</span>
          </div>
        ) : (
          <Card className="p-6">
            {viewMode === 'week' ? renderWeekView() : renderDayView()}
          </Card>
        )}

        {/* Légende */}
        <Card className="p-4">
          <h3 className="font-medium mb-3">Légende des statuts</h3>
          <div className="flex flex-wrap gap-4">
            {Object.entries(statutLabels).map(([statut, label]) => (
              <div key={statut} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded border ${statutColors[statut as keyof typeof statutColors]}`}></div>
                <span className="text-sm">{label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

