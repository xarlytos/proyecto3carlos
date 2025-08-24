import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { Settings, Users, Bot, Globe, Palette, DollarSign, Save } from 'lucide-react';
import { useTheme } from '../../../app/providers/ThemeProvider';
import type { User } from '../../core/types';

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    defaultCurrency: 'EUR',
    defaultCity: 'Madrid',
    language: i18n.language,
    theme: theme,
    companyName: 'InmoFlow AI',
    companyEmail: 'contact@inmoflow.ai',
    companyPhone: '+34 900 123 456',
  });

  const [aiTemplates, setAiTemplates] = useState({
    friendly: 'Create a warm and welcoming property description that highlights the home\'s comfort and livability. Use conversational tone and focus on lifestyle benefits.',
    luxury: 'Write an exclusive, sophisticated property description emphasizing premium features, location prestige, and exceptional quality. Use elevated language.',
    investor: 'Generate a property description focused on investment potential, rental yield, market analysis, and ROI considerations. Be data-driven and professional.',
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      // Mock users data
      return [
        { id: '1', name: 'Admin User', email: 'admin@inmoflow.com', role: 'admin' },
        { id: '2', name: 'Agent Smith', email: 'agent@inmoflow.com', role: 'agent' },
        { id: '3', name: 'Assistant Jane', email: 'assistant@inmoflow.com', role: 'assistant' },
      ];
    },
  });

  const saveSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof settings) => {
      // Mock save settings
      return new Promise(resolve => setTimeout(resolve, 1000));
    },
    onSuccess: () => {
      // Apply language change
      if (settings.language !== i18n.language) {
        i18n.changeLanguage(settings.language);
        localStorage.setItem('language', settings.language);
      }
      
      // Apply theme change
      if (settings.theme !== theme) {
        toggleTheme();
      }
    },
  });

  const saveTemplatesMutation = useMutation({
    mutationFn: async (templates: typeof aiTemplates) => {
      // Mock save templates
      return new Promise(resolve => setTimeout(resolve, 1000));
    },
  });

  const handleSaveSettings = () => {
    saveSettingsMutation.mutate(settings);
  };

  const handleSaveTemplates = () => {
    saveTemplatesMutation.mutate(aiTemplates);
  };

  const tabs = [
    { id: 'general', name: 'General', icon: Settings },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'ai', name: 'AI Templates', icon: Bot },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('settings.title')} />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex space-x-8">
            {/* Sidebar */}
            <div className="w-64 flex-shrink-0">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-2 text-left rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      General Settings
                    </h2>
                    <button
                      onClick={handleSaveSettings}
                      disabled={saveSettingsMutation.isPending}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saveSettingsMutation.isPending ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* Company Information */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                        Company Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="form-label">Company Name</label>
                          <input
                            type="text"
                            value={settings.companyName}
                            onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                            className="form-input"
                          />
                        </div>
                        <div>
                          <label className="form-label">Email</label>
                          <input
                            type="email"
                            value={settings.companyEmail}
                            onChange={(e) => setSettings({ ...settings, companyEmail: e.target.value })}
                            className="form-input"
                          />
                        </div>
                        <div>
                          <label className="form-label">Phone</label>
                          <input
                            type="tel"
                            value={settings.companyPhone}
                            onChange={(e) => setSettings({ ...settings, companyPhone: e.target.value })}
                            className="form-input"
                          />
                        </div>
                        <div>
                          <label className="form-label">Default City</label>
                          <input
                            type="text"
                            value={settings.defaultCity}
                            onChange={(e) => setSettings({ ...settings, defaultCity: e.target.value })}
                            className="form-input"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Preferences */}
                    <div>
                      <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                        Preferences
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="form-label flex items-center">
                            <Globe className="w-4 h-4 mr-2" />
                            Language
                          </label>
                          <select
                            value={settings.language}
                            onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                            className="form-input"
                          >
                            <option value="en">English</option>
                            <option value="es">Español</option>
                          </select>
                        </div>
                        <div>
                          <label className="form-label flex items-center">
                            <Palette className="w-4 h-4 mr-2" />
                            Theme
                          </label>
                          <select
                            value={settings.theme}
                            onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                            className="form-input"
                          >
                            <option value="light">Light</option>
                            <option value="dark">Dark</option>
                          </select>
                        </div>
                        <div>
                          <label className="form-label flex items-center">
                            <DollarSign className="w-4 h-4 mr-2" />
                            Default Currency
                          </label>
                          <select
                            value={settings.defaultCurrency}
                            onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                            className="form-input"
                          >
                            <option value="EUR">EUR (€)</option>
                            <option value="USD">USD ($)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Users Management */}
              {activeTab === 'users' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      User Management
                    </h2>
                    <button className="btn-primary">
                      Add User
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                            Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                            Role
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {users.map((user: User) => (
                          <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                              {user.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                              {user.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full capitalize ${
                                user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                user.role === 'agent' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                              <button className="text-blue-600 hover:text-blue-800">
                                Edit
                              </button>
                              <button className="text-red-600 hover:text-red-800">
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* AI Templates */}
              {activeTab === 'ai' && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      AI Content Templates
                    </h2>
                    <button
                      onClick={handleSaveTemplates}
                      disabled={saveTemplatesMutation.isPending}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saveTemplatesMutation.isPending ? 'Saving...' : 'Save Templates'}</span>
                    </button>
                  </div>

                  <div className="space-y-6">
                    <p className="text-gray-600 dark:text-gray-400">
                      Customize the AI prompts used for generating marketing content. These templates guide the AI to create content in different styles.
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="form-label">Friendly Style Template</label>
                        <textarea
                          value={aiTemplates.friendly}
                          onChange={(e) => setAiTemplates({ ...aiTemplates, friendly: e.target.value })}
                          className="form-input h-24"
                          placeholder="Template for friendly, warm content..."
                        />
                      </div>

                      <div>
                        <label className="form-label">Luxury Style Template</label>
                        <textarea
                          value={aiTemplates.luxury}
                          onChange={(e) => setAiTemplates({ ...aiTemplates, luxury: e.target.value })}
                          className="form-input h-24"
                          placeholder="Template for luxury, sophisticated content..."
                        />
                      </div>

                      <div>
                        <label className="form-label">Investor Style Template</label>
                        <textarea
                          value={aiTemplates.investor}
                          onChange={(e) => setAiTemplates({ ...aiTemplates, investor: e.target.value })}
                          className="form-input h-24"
                          placeholder="Template for investor-focused content..."
                        />
                      </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        Template Variables
                      </h4>
                      <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                        You can use these variables in your templates:
                      </p>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                        <li>• <code>{'{{property.title}}'}</code> - Property title</li>
                        <li>• <code>{'{{property.price}}'}</code> - Property price</li>
                        <li>• <code>{'{{property.city}}'}</code> - Property city</li>
                        <li>• <code>{'{{property.rooms}}'}</code> - Number of rooms</li>
                        <li>• <code>{'{{property.area}}'}</code> - Property area in m²</li>
                      </ul>
                    </div>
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