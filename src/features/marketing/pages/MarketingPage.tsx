import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { Megaphone, FileText, Mail, Video, Copy, Printer, Wand2 } from 'lucide-react';
import type { Property } from '../../core/types';

type ContentType = 'ad' | 'email' | 'reel';
type Style = 'friendly' | 'luxury' | 'investor';

export const MarketingPage: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<ContentType>('ad');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<Style>('friendly');
  const [emailContext, setEmailContext] = useState({
    to: '',
    subject: '',
    goal: '',
    bullets: [''],
  });
  const [reelDuration, setReelDuration] = useState(30);
  const [generatedContent, setGeneratedContent] = useState<string>('');

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: async () => {
      const response = await fetch('/api/properties?status=active');
      if (!response.ok) throw new Error('Failed to fetch properties');
      return response.json();
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const payload: any = { type: activeTab };

      if (activeTab === 'ad' && selectedPropertyId) {
        payload.propertyId = selectedPropertyId;
        payload.style = selectedStyle;
      } else if (activeTab === 'email') {
        payload.context = emailContext;
      } else if (activeTab === 'reel' && selectedPropertyId) {
        payload.propertyId = selectedPropertyId;
        payload.context = { seconds: reelDuration };
      }

      const response = await fetch('/api/ai/marketing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Failed to generate content');
      return response.json();
    },
    onSuccess: (data) => {
      if (activeTab === 'ad' && data.ad) {
        setGeneratedContent(data.ad);
      } else if (activeTab === 'email' && data.email) {
        setGeneratedContent(data.email);
      } else if (activeTab === 'reel' && data.reel) {
        setGeneratedContent(data.reel);
      }
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    // You could add a toast notification here
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Marketing Content</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
              .header { border-bottom: 2px solid #3B82F6; padding-bottom: 10px; margin-bottom: 20px; }
              .content { white-space: pre-wrap; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>InmoFlow AI - Marketing Content</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
            </div>
            <div class="content">${generatedContent}</div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const addEmailBullet = () => {
    setEmailContext(prev => ({
      ...prev,
      bullets: [...prev.bullets, '']
    }));
  };

  const updateEmailBullet = (index: number, value: string) => {
    setEmailContext(prev => ({
      ...prev,
      bullets: prev.bullets.map((bullet, i) => i === index ? value : bullet)
    }));
  };

  const removeEmailBullet = (index: number) => {
    setEmailContext(prev => ({
      ...prev,
      bullets: prev.bullets.filter((_, i) => i !== index)
    }));
  };

  const tabs = [
    { id: 'ad' as ContentType, name: 'Property Ad', icon: FileText },
    { id: 'email' as ContentType, name: 'Email Campaign', icon: Mail },
    { id: 'reel' as ContentType, name: 'Reel Script', icon: Video },
  ];

  const styles = [
    { id: 'friendly' as Style, name: 'Friendly', description: 'Warm and welcoming tone' },
    { id: 'luxury' as Style, name: 'Luxury', description: 'Sophisticated and exclusive' },
    { id: 'investor' as Style, name: 'Investor', description: 'Data-driven and professional' },
  ];

  const selectedProperty = properties.find((p: Property) => p.id === selectedPropertyId);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('marketing.title')} />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Content Generator */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                <Wand2 className="w-5 h-5 mr-2" />
                AI Content Generator
              </h2>

              {/* Tabs */}
              <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setGeneratedContent('');
                      }}
                      className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Property Ad Form */}
              {activeTab === 'ad' && (
                <div className="space-y-4">
                  <div>
                    <label className="form-label">Property</label>
                    <select
                      value={selectedPropertyId}
                      onChange={(e) => setSelectedPropertyId(e.target.value)}
                      className="form-input"
                      required
                    >
                      <option value="">Select a property...</option>
                      {properties.map((property: Property) => (
                        <option key={property.id} value={property.id}>
                          {property.title} - {property.address.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Style</label>
                    <div className="grid grid-cols-1 gap-2">
                      {styles.map((style) => (
                        <label
                          key={style.id}
                          className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedStyle === style.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <input
                            type="radio"
                            name="style"
                            value={style.id}
                            checked={selectedStyle === style.id}
                            onChange={(e) => setSelectedStyle(e.target.value as Style)}
                            className="mr-3"
                          />
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">
                              {style.name}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {style.description}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {selectedProperty && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        {selectedProperty.title}
                      </h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Price:</span>
                          <div className="font-medium">€{selectedProperty.price.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Area:</span>
                          <div className="font-medium">{selectedProperty.features.area}m²</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Email Form */}
              {activeTab === 'email' && (
                <div className="space-y-4">
                  <div>
                    <label className="form-label">To</label>
                    <input
                      type="text"
                      value={emailContext.to}
                      onChange={(e) => setEmailContext({ ...emailContext, to: e.target.value })}
                      className="form-input"
                      placeholder="Recipient name"
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Subject</label>
                    <input
                      type="text"
                      value={emailContext.subject}
                      onChange={(e) => setEmailContext({ ...emailContext, subject: e.target.value })}
                      className="form-input"
                      placeholder="Email subject line"
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Goal</label>
                    <input
                      type="text"
                      value={emailContext.goal}
                      onChange={(e) => setEmailContext({ ...emailContext, goal: e.target.value })}
                      className="form-input"
                      placeholder="What do you want to achieve?"
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Key Points</label>
                    {emailContext.bullets.map((bullet, index) => (
                      <div key={index} className="flex items-center space-x-2 mb-2">
                        <input
                          type="text"
                          value={bullet}
                          onChange={(e) => updateEmailBullet(index, e.target.value)}
                          className="form-input flex-1"
                          placeholder="Key point to mention"
                        />
                        {emailContext.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeEmailBullet(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addEmailBullet}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      + Add point
                    </button>
                  </div>
                </div>
              )}

              {/* Reel Script Form */}
              {activeTab === 'reel' && (
                <div className="space-y-4">
                  <div>
                    <label className="form-label">Property</label>
                    <select
                      value={selectedPropertyId}
                      onChange={(e) => setSelectedPropertyId(e.target.value)}
                      className="form-input"
                      required
                    >
                      <option value="">Select a property...</option>
                      {properties.map((property: Property) => (
                        <option key={property.id} value={property.id}>
                          {property.title} - {property.address.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Duration</label>
                    <select
                      value={reelDuration}
                      onChange={(e) => setReelDuration(parseInt(e.target.value))}
                      className="form-input"
                    >
                      <option value={15}>15 seconds</option>
                      <option value={30}>30 seconds</option>
                      <option value={60}>60 seconds</option>
                    </select>
                  </div>

                  {selectedProperty && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        {selectedProperty.title}
                      </h3>
                      <div className="text-sm text-blue-800 dark:text-blue-200">
                        Perfect for showcasing this {selectedProperty.features.rooms}-room property in {selectedProperty.address.city}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={generateMutation.isPending || 
                  (activeTab === 'ad' && !selectedPropertyId) ||
                  (activeTab === 'email' && (!emailContext.to || !emailContext.subject || !emailContext.goal)) ||
                  (activeTab === 'reel' && !selectedPropertyId)
                }
                className="w-full btn-primary mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                {generateMutation.isPending ? 'Generating...' : `Generate ${tabs.find(t => t.id === activeTab)?.name}`}
              </button>
            </div>

            {/* Generated Content */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                  <Megaphone className="w-5 h-5 mr-2" />
                  Generated Content
                </h2>
                
                {generatedContent && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopy}
                      className="btn-secondary flex items-center space-x-1"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={handlePrint}
                      className="btn-secondary flex items-center space-x-1"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print</span>
                    </button>
                  </div>
                )}
              </div>

              {generatedContent ? (
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 min-h-[400px]">
                  <pre className="whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-100 font-mono">
                    {generatedContent}
                  </pre>
                </div>
              ) : (
                <div className="flex items-center justify-center min-h-[400px] text-center">
                  <div>
                    <Megaphone className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      Ready to Create Amazing Content
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 max-w-md">
                      Fill in the form on the left and click generate to create AI-powered marketing content for your properties.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};