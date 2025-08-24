import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { Target, User, Building2, Star, Calendar, ArrowRight } from 'lucide-react';
import type { Lead, Property, MatchResult } from '../../core/types';

export const MatchingPage: React.FC = () => {
  const { t } = useTranslation();
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);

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

  const matchMutation = useMutation({
    mutationFn: async (leadId: string) => {
      const response = await fetch('/api/ai/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId }),
      });
      if (!response.ok) throw new Error('Failed to get matches');
      return response.json();
    },
    onSuccess: (results) => {
      setMatchResults(results);
    },
  });

  const createVisitMutation = useMutation({
    mutationFn: async ({ propertyId, leadId }: { propertyId: string; leadId: string }) => {
      const visitDate = new Date();
      visitDate.setDate(visitDate.getDate() + 1); // Tomorrow
      visitDate.setHours(10, 0, 0, 0); // 10 AM

      const response = await fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId,
          leadId,
          when: visitDate.toISOString(),
          status: 'scheduled',
          note: 'Visit scheduled from AI matching',
        }),
      });
      if (!response.ok) throw new Error('Failed to create visit');
      return response.json();
    },
    onSuccess: () => {
      alert('Visit scheduled successfully!');
    },
  });

  const handleMatch = () => {
    if (selectedLeadId) {
      matchMutation.mutate(selectedLeadId);
    }
  };

  const handleCreateVisit = (propertyId: string) => {
    if (selectedLeadId) {
      createVisitMutation.mutate({ propertyId, leadId: selectedLeadId });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const selectedLead = leads.find((lead: Lead) => lead.id === selectedLeadId);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('matching.title')} />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Lead Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              {t('matching.selectLead')}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <select
                  value={selectedLeadId}
                  onChange={(e) => setSelectedLeadId(e.target.value)}
                  className="form-input w-full"
                >
                  <option value="">Select a lead...</option>
                  {leads.map((lead: Lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.name} - {lead.budget ? `€${lead.budget.toLocaleString()}` : 'No budget'}
                    </option>
                  ))}
                </select>
              </div>
              
              <button
                onClick={handleMatch}
                disabled={!selectedLeadId || matchMutation.isPending}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <Target className="w-4 h-4 mr-2" />
                {matchMutation.isPending ? 'Matching...' : 'Find Matches'}
              </button>
            </div>

            {/* Selected Lead Info */}
            {selectedLead && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  {selectedLead.name}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Budget:</span>
                    <div className="font-medium">
                      {selectedLead.budget ? `€${selectedLead.budget.toLocaleString()}` : 'Not specified'}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">City:</span>
                    <div className="font-medium">{selectedLead.preferences?.city || 'Any'}</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Rooms:</span>
                    <div className="font-medium">{selectedLead.preferences?.minRooms || 'Any'}+</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Area:</span>
                    <div className="font-medium">{selectedLead.preferences?.minArea || 'Any'}m²+</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Match Results */}
          {matchResults.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Building2 className="w-5 h-5 mr-2" />
                {t('matching.results')} ({matchResults.length} properties)
              </h2>

              <div className="space-y-4">
                {matchResults.map((match) => {
                  const property = properties.find((p: Property) => p.id === match.propertyId);
                  if (!property) return null;

                  return (
                    <div
                      key={match.propertyId}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {property.title}
                            </h3>
                            <span className={`px-2 py-1 text-xs rounded-full font-medium ${getScoreColor(match.score)}`}>
                              <Star className="w-3 h-3 inline mr-1" />
                              {match.score}% match
                            </span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Price:</span>
                              <div className="font-medium">€{property.price.toLocaleString()}</div>
                            </div>
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Location:</span>
                              <div className="font-medium">{property.address.city}</div>
                            </div>
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Rooms:</span>
                              <div className="font-medium">{property.features.rooms} / {property.features.baths}</div>
                            </div>
                            <div>
                              <span className="text-gray-600 dark:text-gray-400">Area:</span>
                              <div className="font-medium">{property.features.area}m²</div>
                            </div>
                          </div>

                          <div className="mb-3">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                              Why this property matches:
                            </h4>
                            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                              {match.reasons.map((reason, index) => (
                                <li key={index} className="flex items-start">
                                  <ArrowRight className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                                  {reason}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="flex flex-col space-y-2 ml-4">
                          <button
                            onClick={() => handleCreateVisit(property.id)}
                            disabled={createVisitMutation.isPending}
                            className="btn-primary text-sm flex items-center space-x-1"
                          >
                            <Calendar className="w-4 h-4" />
                            <span>Schedule Visit</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!selectedLeadId && (
            <div className="text-center py-12">
              <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                AI Property Matching
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Select a lead to find the best matching properties using our AI algorithm. 
                We'll analyze preferences, budget, and requirements to provide scored recommendations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};