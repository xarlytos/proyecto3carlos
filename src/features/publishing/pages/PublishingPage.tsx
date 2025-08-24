import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { Share, Building2, CheckCircle, XCircle, Clock, AlertCircle, ExternalLink } from 'lucide-react';
import type { Property, Portal, Publication } from '../../core/types';

export const PublishingPage: React.FC = () => {
  const { t } = useTranslation();
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedPortals, setSelectedPortals] = useState<Portal[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isPolling, setIsPolling] = useState(false);

  const portals: { id: Portal; name: string; description: string; color: string }[] = [
    { id: 'Idealista', name: 'Idealista', description: 'Spain\'s leading property portal', color: 'bg-yellow-500' },
    { id: 'Fotocasa', name: 'Fotocasa', description: 'Popular real estate platform', color: 'bg-green-500' },
    { id: 'Habitaclia', name: 'Habitaclia', description: 'Catalonia-focused portal', color: 'bg-blue-500' },
    { id: 'OwnSite', name: 'Own Website', description: 'Your company website', color: 'bg-purple-500' },
  ];

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: async () => {
      const response = await fetch('/api/properties?status=active');
      if (!response.ok) throw new Error('Failed to fetch properties');
      return response.json();
    },
  });

  const publishMutation = useMutation({
    mutationFn: async ({ propertyId, portals }: { propertyId: string; portals: Portal[] }) => {
      const response = await fetch('/api/publishing/queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ propertyId, portals }),
      });
      if (!response.ok) throw new Error('Failed to queue publications');
      return response.json();
    },
    onSuccess: (newPublications) => {
      setPublications(newPublications);
      setIsPolling(true);
    },
  });

  // Poll for publication status updates
  useEffect(() => {
    if (!isPolling || !selectedPropertyId) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/publishing/status?propertyId=${selectedPropertyId}`);
        if (response.ok) {
          const updatedPublications = await response.json();
          setPublications(updatedPublications);
          
          // Stop polling if all publications are complete
          const allComplete = updatedPublications.every((pub: Publication) => 
            pub.status === 'published' || pub.status === 'error'
          );
          if (allComplete) {
            setIsPolling(false);
          }
        }
      } catch (error) {
        console.error('Failed to fetch publication status:', error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isPolling, selectedPropertyId]);

  const handlePublish = () => {
    if (selectedPropertyId && selectedPortals.length > 0) {
      publishMutation.mutate({ propertyId: selectedPropertyId, portals: selectedPortals });
    }
  };

  const handlePortalToggle = (portal: Portal) => {
    setSelectedPortals(prev => 
      prev.includes(portal) 
        ? prev.filter(p => p !== portal)
        : [...prev, portal]
    );
  };

  const getStatusIcon = (status: Publication['status']) => {
    switch (status) {
      case 'queued':
        return <Clock className="w-4 h-4 text-gray-500" />;
      case 'publishing':
        return <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />;
      case 'published':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusText = (status: Publication['status']) => {
    switch (status) {
      case 'queued':
        return 'Queued';
      case 'publishing':
        return 'Publishing...';
      case 'published':
        return 'Published';
      case 'error':
        return 'Error';
    }
  };

  const getStatusColor = (status: Publication['status']) => {
    switch (status) {
      case 'queued':
        return 'bg-gray-100 text-gray-800';
      case 'publishing':
        return 'bg-blue-100 text-blue-800';
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
    }
  };

  const selectedProperty = properties.find((p: Property) => p.id === selectedPropertyId);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('publishing.title')} />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Property Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Building2 className="w-5 h-5 mr-2" />
              {t('publishing.selectProperty')}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <select
                  value={selectedPropertyId}
                  onChange={(e) => {
                    setSelectedPropertyId(e.target.value);
                    setPublications([]);
                    setIsPolling(false);
                  }}
                  className="form-input w-full"
                >
                  <option value="">Select a property to publish...</option>
                  {properties.map((property: Property) => (
                    <option key={property.id} value={property.id}>
                      {property.title} - {property.address.city} (€{property.price.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedProperty && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                  {selectedProperty.title}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Price:</span>
                    <div className="font-medium">€{selectedProperty.price.toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Location:</span>
                    <div className="font-medium">{selectedProperty.address.city}</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                    <div className="font-medium capitalize">{selectedProperty.type}</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Area:</span>
                    <div className="font-medium">{selectedProperty.features.area}m²</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Portal Selection */}
          {selectedPropertyId && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Share className="w-5 h-5 mr-2" />
                {t('publishing.selectPortals')}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {portals.map((portal) => (
                  <div
                    key={portal.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      selectedPortals.includes(portal.id)
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                    onClick={() => handlePortalToggle(portal.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${portal.color}`}></div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {portal.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {portal.description}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={selectedPortals.includes(portal.id)}
                        onChange={() => handlePortalToggle(portal.id)}
                        className="w-4 h-4 text-blue-600"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handlePublish}
                disabled={selectedPortals.length === 0 || publishMutation.isPending}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {publishMutation.isPending ? 'Publishing...' : `Publish to ${selectedPortals.length} Portal${selectedPortals.length !== 1 ? 's' : ''}`}
              </button>
            </div>
          )}

          {/* Publication Status */}
          {publications.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Publication Status
              </h2>

              <div className="space-y-4">
                {publications.map((publication) => {
                  const portal = portals.find(p => p.id === publication.portal);
                  return (
                    <div
                      key={publication.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${portal?.color || 'bg-gray-500'}`}></div>
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {portal?.name || publication.portal}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {portal?.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(publication.status)}
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(publication.status)}`}>
                            {getStatusText(publication.status)}
                          </span>
                        </div>

                        {publication.status === 'published' && publication.url && (
                          <a
                            href={publication.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span className="text-sm">View</span>
                          </a>
                        )}

                        {publication.status === 'error' && publication.message && (
                          <div className="flex items-center space-x-1 text-red-600">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-sm">{publication.message}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {isPolling && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center space-x-2 text-blue-800 dark:text-blue-200">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm">Publishing in progress... Status updates every 2 seconds</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Empty State */}
          {!selectedPropertyId && (
            <div className="text-center py-12">
              <Share className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Property Publishing
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Select a property to publish it across multiple real estate portals. 
                Track the publishing progress and manage your listings from one place.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};