import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../components/PageHeader';
import { Kanban } from '../../../components/Kanban';
import { Plus, User, Mail, Phone, Euro, Calendar } from 'lucide-react';
import type { Lead, LeadStage } from '../../core/types';

export const LeadsListPage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const response = await fetch('/api/leads');
      if (!response.ok) throw new Error('Failed to fetch leads');
      return response.json();
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Lead> }) => {
      const response = await fetch(`/api/leads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update lead');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  const handleStageChange = (leadId: string, fromStage: string, toStage: string) => {
    const updates: Partial<Lead> = { stage: toStage as LeadStage };
    
    // If moving to lost, we should ask for a reason (simplified for demo)
    if (toStage === 'lost') {
      const reason = prompt('Reason for losing this lead:');
      if (reason) {
        updates.note = reason;
      }
    }
    
    updateLeadMutation.mutate({ id: leadId, updates });
  };

  const stages = [
    { id: 'new', title: 'New Leads', color: 'bg-blue-100 text-blue-800' },
    { id: 'qualified', title: 'Qualified', color: 'bg-green-100 text-green-800' },
    { id: 'visiting', title: 'Visiting', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'offer', title: 'Offer Made', color: 'bg-purple-100 text-purple-800' },
    { id: 'won', title: 'Won', color: 'bg-emerald-100 text-emerald-800' },
    { id: 'lost', title: 'Lost', color: 'bg-red-100 text-red-800' },
  ];

  const kanbanColumns = stages.map(stage => ({
    id: stage.id,
    title: stage.title,
    color: stage.color,
    items: leads.filter((lead: Lead) => lead.stage === stage.id),
  }));

  const renderLeadCard = (lead: Lead) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-gray-900 dark:text-white">{lead.name}</h4>
        <Link
          to={`/leads/${lead.id}`}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          View
        </Link>
      </div>
      
      {lead.email && (
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Mail className="w-3 h-3 mr-1" />
          {lead.email}
        </div>
      )}
      
      {lead.phone && (
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Phone className="w-3 h-3 mr-1" />
          {lead.phone}
        </div>
      )}
      
      {lead.budget && (
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Euro className="w-3 h-3 mr-1" />
          {lead.budget.toLocaleString()}
        </div>
      )}
      
      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
        <Calendar className="w-3 h-3 mr-1" />
        {new Date(lead.createdAt).toLocaleDateString()}
      </div>
      
      {lead.source && (
        <div className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
          {lead.source}
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <PageHeader title={t('leads.title')} />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('leads.title')}>
        <div className="flex items-center space-x-4">
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1 text-sm rounded ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-gray-600 shadow'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Pipeline
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 text-sm rounded ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-gray-600 shadow'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              List
            </button>
          </div>
          <Link
            to="/leads/new"
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>{t('leads.newLead')}</span>
          </Link>
        </div>
      </PageHeader>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {viewMode === 'kanban' ? (
            <Kanban
              columns={kanbanColumns}
              onItemMove={handleStageChange}
              renderItem={renderLeadCard}
            />
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="grid gap-4">
                {leads.map((lead: Lead) => (
                  <div
                    key={lead.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    {renderLeadCard(lead)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};