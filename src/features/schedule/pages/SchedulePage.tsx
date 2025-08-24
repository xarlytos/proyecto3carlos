import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { Calendar, Clock, User, Building2, Plus, Download, Eye } from 'lucide-react';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';
import type { Visit, Lead, Property } from '../../core/types';

export const SchedulePage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showNewVisitModal, setShowNewVisitModal] = useState(false);
  const [newVisit, setNewVisit] = useState({
    propertyId: '',
    leadId: '',
    when: '',
    note: '',
    reminderMins: 30,
  });

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const { data: visits = [] } = useQuery({
    queryKey: ['visits', format(weekStart, 'yyyy-MM-dd')],
    queryFn: async () => {
      const from = format(weekStart, 'yyyy-MM-dd');
      const to = format(addDays(weekStart, 6), 'yyyy-MM-dd');
      const response = await fetch(`/api/visits?from=${from}&to=${to}`);
      if (!response.ok) throw new Error('Failed to fetch visits');
      return response.json();
    },
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const response = await fetch('/api/leads');
      if (!response.ok) throw new Error('Failed to fetch leads');
      return response.json();
    },
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: async () => {
      const response = await fetch('/api/properties');
      if (!response.ok) throw new Error('Failed to fetch properties');
      return response.json();
    },
  });

  const createVisitMutation = useMutation({
    mutationFn: async (visitData: typeof newVisit) => {
      const response = await fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...visitData,
          status: 'scheduled',
        }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create visit');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      setShowNewVisitModal(false);
      setNewVisit({
        propertyId: '',
        leadId: '',
        when: '',
        note: '',
        reminderMins: 30,
      });
    },
  });

  const updateVisitMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Visit> }) => {
      const response = await fetch(`/api/visits/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update visit');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visits'] });
    },
  });

  const handleCreateVisit = (e: React.FormEvent) => {
    e.preventDefault();
    createVisitMutation.mutate(newVisit);
  };

  const handleStatusChange = (visitId: string, status: Visit['status']) => {
    updateVisitMutation.mutate({ id: visitId, updates: { status } });
  };

  const exportToICS = (visit?: Visit) => {
    const visitsToExport = visit ? [visit] : visits;
    
    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//InmoFlow AI//Property Visits//EN',
    ];

    visitsToExport.forEach((v: Visit) => {
      const property = properties.find((p: Property) => p.id === v.propertyId);
      const lead = leads.find((l: Lead) => l.id === v.leadId);
      const startDate = new Date(v.when);
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour duration

      icsContent.push(
        'BEGIN:VEVENT',
        `UID:${v.id}@inmoflow.ai`,
        `DTSTART:${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        `DTEND:${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        `SUMMARY:Property Visit - ${property?.title || 'Unknown Property'}`,
        `DESCRIPTION:Visit with ${lead?.name || 'Unknown Lead'}${v.note ? `\\n\\nNotes: ${v.note}` : ''}`,
        `LOCATION:${property?.address.street}, ${property?.address.city}`,
        'END:VEVENT'
      );
    });

    icsContent.push('END:VCALENDAR');

    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = visit ? `visit-${visit.id}.ics` : `visits-week-${format(weekStart, 'yyyy-MM-dd')}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getVisitsForDay = (day: Date) => {
    return visits.filter((visit: Visit) => isSameDay(parseISO(visit.when), day));
  };

  const getStatusColor = (status: Visit['status']) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
      done: 'bg-green-100 text-green-800 border-green-200',
      no_show: 'bg-red-100 text-red-800 border-red-200',
      canceled: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return colors[status];
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('schedule.title')}>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => exportToICS()}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Week</span>
          </button>
          <button
            onClick={() => setShowNewVisitModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>{t('schedule.newVisit')}</span>
          </button>
        </div>
      </PageHeader>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Week Navigation */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, -7))}
                className="btn-secondary"
              >
                Previous Week
              </button>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
              </h2>
              <button
                onClick={() => setSelectedDate(addDays(selectedDate, 7))}
                className="btn-secondary"
              >
                Next Week
              </button>
            </div>
            <button
              onClick={() => setSelectedDate(new Date())}
              className="btn-secondary"
            >
              Today
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
              {weekDays.map((day) => (
                <div
                  key={day.toISOString()}
                  className="p-4 text-center border-r border-gray-200 dark:border-gray-700 last:border-r-0"
                >
                  <div className="font-medium text-gray-900 dark:text-white">
                    {format(day, 'EEE')}
                  </div>
                  <div className="text-2xl font-bold text-gray-600 dark:text-gray-400 mt-1">
                    {format(day, 'd')}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 min-h-[400px]">
              {weekDays.map((day) => {
                const dayVisits = getVisitsForDay(day);
                return (
                  <div
                    key={day.toISOString()}
                    className="p-2 border-r border-gray-200 dark:border-gray-700 last:border-r-0 space-y-2"
                  >
                    {dayVisits.map((visit: Visit) => {
                      const property = properties.find((p: Property) => p.id === visit.propertyId);
                      const lead = leads.find((l: Lead) => l.id === visit.leadId);
                      
                      return (
                        <div
                          key={visit.id}
                          className={`p-2 rounded-lg border text-xs ${getStatusColor(visit.status)}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {format(parseISO(visit.when), 'HH:mm')}
                            </div>
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => exportToICS(visit)}
                                className="text-gray-500 hover:text-gray-700"
                                title="Export to calendar"
                              >
                                <Download className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="font-medium truncate" title={property?.title}>
                            <Building2 className="w-3 h-3 inline mr-1" />
                            {property?.title || 'Unknown Property'}
                          </div>
                          
                          <div className="truncate" title={lead?.name}>
                            <User className="w-3 h-3 inline mr-1" />
                            {lead?.name || 'Unknown Lead'}
                          </div>

                          {visit.status === 'scheduled' && (
                            <div className="flex space-x-1 mt-2">
                              <button
                                onClick={() => handleStatusChange(visit.id, 'done')}
                                className="px-1 py-0.5 bg-green-200 text-green-800 rounded text-xs"
                              >
                                Done
                              </button>
                              <button
                                onClick={() => handleStatusChange(visit.id, 'no_show')}
                                className="px-1 py-0.5 bg-red-200 text-red-800 rounded text-xs"
                              >
                                No Show
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* New Visit Modal */}
      {showNewVisitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Schedule New Visit
            </h3>

            <form onSubmit={handleCreateVisit} className="space-y-4">
              <div>
                <label className="form-label">Property</label>
                <select
                  value={newVisit.propertyId}
                  onChange={(e) => setNewVisit({ ...newVisit, propertyId: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Select property...</option>
                  {properties.map((property: Property) => (
                    <option key={property.id} value={property.id}>
                      {property.title} - {property.address.city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Lead</label>
                <select
                  value={newVisit.leadId}
                  onChange={(e) => setNewVisit({ ...newVisit, leadId: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Select lead...</option>
                  {leads.map((lead: Lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.name} {lead.email && `(${lead.email})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Date & Time</label>
                <input
                  type="datetime-local"
                  value={newVisit.when}
                  onChange={(e) => setNewVisit({ ...newVisit, when: e.target.value })}
                  className="form-input"
                  required
                />
              </div>

              <div>
                <label className="form-label">Notes</label>
                <textarea
                  value={newVisit.note}
                  onChange={(e) => setNewVisit({ ...newVisit, note: e.target.value })}
                  className="form-input"
                  rows={3}
                  placeholder="Additional notes for the visit..."
                />
              </div>

              <div>
                <label className="form-label">Reminder (minutes before)</label>
                <select
                  value={newVisit.reminderMins}
                  onChange={(e) => setNewVisit({ ...newVisit, reminderMins: parseInt(e.target.value) })}
                  className="form-input"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={120}>2 hours</option>
                  <option value={1440}>1 day</option>
                </select>
              </div>

              {createVisitMutation.error && (
                <div className="text-red-600 text-sm">
                  {createVisitMutation.error.message}
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowNewVisitModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createVisitMutation.isPending}
                  className="btn-primary"
                >
                  {createVisitMutation.isPending ? 'Creating...' : 'Schedule Visit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};