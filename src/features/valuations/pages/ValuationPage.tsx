import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { Calculator, MapPin, Home, TrendingUp, FileText } from 'lucide-react';
import type { ValuationInput, ValuationResult } from '../../core/types';

export const ValuationPage: React.FC = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<ValuationInput>({
    address: {
      street: '',
      city: '',
      state: '',
      zip: '',
      country: 'Spain',
    },
    features: {
      rooms: 2,
      baths: 1,
      area: 80,
      floor: 1,
      hasElevator: false,
      hasBalcony: false,
      heating: 'central',
      parking: false,
      year: 2000,
      energyLabel: 'C',
    },
    priceHint: undefined,
  });

  const [result, setResult] = useState<ValuationResult | null>(null);

  const valuationMutation = useMutation({
    mutationFn: async (input: ValuationInput) => {
      const response = await fetch('/api/ai/valuation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!response.ok) throw new Error('Failed to get valuation');
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    valuationMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: any) => {
    if (field.startsWith('address.')) {
      const addressField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: { ...prev.address, [addressField]: value }
      }));
    } else if (field.startsWith('features.')) {
      const featureField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        features: { ...prev.features, [featureField]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('valuations.title')} />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Valuation Form */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                <Home className="w-5 h-5 mr-2" />
                Property Details
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Address Section */}
                <div>
                  <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <MapPin className="w-4 h-4 mr-2" />
                    Address
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Street</label>
                      <input
                        type="text"
                        value={formData.address.street}
                        onChange={(e) => handleInputChange('address.street', e.target.value)}
                        className="form-input"
                        placeholder="Street address"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">City</label>
                      <input
                        type="text"
                        value={formData.address.city}
                        onChange={(e) => handleInputChange('address.city', e.target.value)}
                        className="form-input"
                        placeholder="City"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">State/Province</label>
                      <input
                        type="text"
                        value={formData.address.state}
                        onChange={(e) => handleInputChange('address.state', e.target.value)}
                        className="form-input"
                        placeholder="State or province"
                      />
                    </div>
                    <div>
                      <label className="form-label">Postal Code</label>
                      <input
                        type="text"
                        value={formData.address.zip}
                        onChange={(e) => handleInputChange('address.zip', e.target.value)}
                        className="form-input"
                        placeholder="Postal code"
                      />
                    </div>
                  </div>
                </div>

                {/* Features Section */}
                <div>
                  <h3 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                    Property Features
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Rooms</label>
                      <input
                        type="number"
                        value={formData.features.rooms}
                        onChange={(e) => handleInputChange('features.rooms', parseInt(e.target.value))}
                        className="form-input"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Bathrooms</label>
                      <input
                        type="number"
                        value={formData.features.baths}
                        onChange={(e) => handleInputChange('features.baths', parseInt(e.target.value))}
                        className="form-input"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Area (m²)</label>
                      <input
                        type="number"
                        value={formData.features.area}
                        onChange={(e) => handleInputChange('features.area', parseInt(e.target.value))}
                        className="form-input"
                        min="1"
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label">Floor</label>
                      <input
                        type="number"
                        value={formData.features.floor || ''}
                        onChange={(e) => handleInputChange('features.floor', e.target.value ? parseInt(e.target.value) : undefined)}
                        className="form-input"
                        placeholder="Floor number"
                      />
                    </div>
                    <div>
                      <label className="form-label">Construction Year</label>
                      <input
                        type="number"
                        value={formData.features.year || ''}
                        onChange={(e) => handleInputChange('features.year', e.target.value ? parseInt(e.target.value) : undefined)}
                        className="form-input"
                        placeholder="Year built"
                        min="1800"
                        max={new Date().getFullYear()}
                      />
                    </div>
                    <div>
                      <label className="form-label">Energy Label</label>
                      <select
                        value={formData.features.energyLabel || ''}
                        onChange={(e) => handleInputChange('features.energyLabel', e.target.value)}
                        className="form-input"
                      >
                        <option value="">Not specified</option>
                        <option value="A">A - Very efficient</option>
                        <option value="B">B - Efficient</option>
                        <option value="C">C - Moderate</option>
                        <option value="D">D - Average</option>
                        <option value="E">E - Below average</option>
                        <option value="F">F - Poor</option>
                        <option value="G">G - Very poor</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.features.hasElevator || false}
                        onChange={(e) => handleInputChange('features.hasElevator', e.target.checked)}
                        className="mr-2"
                      />
                      Has Elevator
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.features.hasBalcony || false}
                        onChange={(e) => handleInputChange('features.hasBalcony', e.target.checked)}
                        className="mr-2"
                      />
                      Has Balcony
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.features.parking || false}
                        onChange={(e) => handleInputChange('features.parking', e.target.checked)}
                        className="mr-2"
                      />
                      Parking Space
                    </label>
                  </div>
                </div>

                {/* Price Hint */}
                <div>
                  <label className="form-label">Price Hint (Optional)</label>
                  <input
                    type="number"
                    value={formData.priceHint || ''}
                    onChange={(e) => handleInputChange('priceHint', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="form-input"
                    placeholder="Expected price range"
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Provide a rough estimate to improve accuracy
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={valuationMutation.isPending}
                  className="w-full btn-primary flex items-center justify-center"
                >
                  <Calculator className="w-4 h-4 mr-2" />
                  {valuationMutation.isPending ? 'Calculating...' : t('valuations.getValuation')}
                </button>
              </form>
            </div>

            {/* Valuation Results */}
            <div className="space-y-6">
              {result && (
                <>
                  {/* Price Result */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2" />
                      Valuation Result
                    </h2>

                    <div className="text-center mb-6">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        €{result.suggestedPrice.toLocaleString()}
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        Range: €{result.range[0].toLocaleString()} - €{result.range[1].toLocaleString()}
                      </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        Valuation Rationale
                      </h3>
                      <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                        {result.rationale.map((reason, index) => (
                          <li key={index}>• {reason}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Comparable Properties */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                      <FileText className="w-5 h-5 mr-2" />
                      Comparable Properties
                    </h2>

                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                              Reference
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                              Distance
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                              Price
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                              Area
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                              Rooms
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                              €/m²
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          {result.comps.map((comp, index) => (
                            <tr key={index}>
                              <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white">
                                {comp.ref}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                                {comp.distanceKm}km
                              </td>
                              <td className="px-4 py-2 text-sm font-medium text-gray-900 dark:text-white">
                                €{comp.price.toLocaleString()}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                                {comp.area}m²
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                                {comp.rooms}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                                €{Math.round(comp.price / comp.area)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* Empty State */}
              {!result && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                  <Calculator className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    AI Property Valuation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                    Fill in the property details to get an AI-powered valuation with comparable properties analysis and market insights.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};