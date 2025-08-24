import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../../components/PageHeader';
import { FileText, Plus, Edit, Eye, PenTool, CheckCircle, Download } from 'lucide-react';
import type { Contract, Property, Lead } from '../../core/types';

export const ContractsPage: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showNewContractModal, setShowNewContractModal] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [newContract, setNewContract] = useState({
    propertyId: '',
    leadId: '',
    type: 'sale' as 'sale' | 'rent',
    price: 0,
    template: 'standard',
  });

  const { data: contracts = [] } = useQuery({
    queryKey: ['contracts'],
    queryFn: async () => {
      // Mock contracts data since we don't have a real endpoint
      return [
        {
          id: '1',
          propertyId: 'prop-1',
          leadId: 'lead-1',
          type: 'sale',
          price: 350000,
          template: 'standard',
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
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

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const response = await fetch('/api/leads');
      if (!response.ok) throw new Error('Failed to fetch leads');
      return response.json();
    },
  });

  const createContractMutation = useMutation({
    mutationFn: async (contractData: typeof newContract) => {
      // Mock contract creation
      return {
        id: Date.now().toString(),
        ...contractData,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      setShowNewContractModal(false);
      setNewContract({
        propertyId: '',
        leadId: '',
        type: 'sale',
        price: 0,
        template: 'standard',
      });
    },
  });

  const signContractMutation = useMutation({
    mutationFn: async ({ id, signature }: { id: string; signature: string }) => {
      // Mock contract signing
      return {
        ...selectedContract,
        status: 'signed',
        signature,
        signedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contracts'] });
      setShowSignModal(false);
      setSelectedContract(null);
    },
  });

  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();
    createContractMutation.mutate(newContract);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedContract) return;

    const signature = canvas.toDataURL();
    signContractMutation.mutate({ id: selectedContract.id, signature });
  };

  const generateContractPreview = (contract: Contract) => {
    const property = properties.find((p: Property) => p.id === contract.propertyId);
    const lead = leads.find((l: Lead) => l.id === contract.leadId);

    return `
PROPERTY ${contract.type.toUpperCase()} CONTRACT

Property: ${property?.title || 'Unknown Property'}
Address: ${property?.address.street}, ${property?.address.city}
Price: €${contract.price.toLocaleString()}

Client: ${lead?.name || 'Unknown Client'}
Email: ${lead?.email || 'Not provided'}
Phone: ${lead?.phone || 'Not provided'}

Contract Type: ${contract.type === 'sale' ? 'Sale' : 'Rental'}
Template: ${contract.template}

Terms and Conditions:
1. The property is sold/rented in its current condition
2. Payment terms as agreed between parties
3. All legal requirements must be met
4. This contract is binding upon signature

Date: ${new Date().toLocaleDateString()}
Status: ${contract.status}
${contract.signedAt ? `Signed on: ${new Date(contract.signedAt).toLocaleDateString()}` : ''}
    `.trim();
  };

  const downloadContract = (contract: Contract) => {
    const content = generateContractPreview(contract);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contract-${contract.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: Contract['status']) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      sent: 'bg-blue-100 text-blue-800',
      signed: 'bg-green-100 text-green-800',
    };
    return colors[status];
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('contracts.title')}>
        <button
          onClick={() => setShowNewContractModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t('contracts.newContract')}</span>
        </button>
      </PageHeader>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Contracts List */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Contract Management
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Contract ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Property
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {contracts.map((contract: Contract) => {
                    const property = properties.find((p: Property) => p.id === contract.propertyId);
                    const lead = leads.find((l: Lead) => l.id === contract.leadId);

                    return (
                      <tr key={contract.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          #{contract.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {property?.title || 'Unknown Property'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                          {lead?.name || 'Unknown Client'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400 capitalize">
                          {contract.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          €{contract.price.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(contract.status)}`}>
                            {contract.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                          <button
                            onClick={() => downloadContract(contract)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          {contract.status !== 'signed' && (
                            <button
                              onClick={() => {
                                setSelectedContract(contract);
                                setShowSignModal(true);
                              }}
                              className="text-green-600 hover:text-green-800"
                              title="Sign Contract"
                            >
                              <PenTool className="w-4 h-4" />
                            </button>
                          )}
                          {contract.status === 'signed' && (
                            <CheckCircle className="w-4 h-4 text-green-500" title="Signed" />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {contracts.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No contracts yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Create your first contract to get started with digital contract management.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Contract Modal */}
      {showNewContractModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Create New Contract
            </h3>

            <form onSubmit={handleCreateContract} className="space-y-4">
              <div>
                <label className="form-label">Property</label>
                <select
                  value={newContract.propertyId}
                  onChange={(e) => setNewContract({ ...newContract, propertyId: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Select property...</option>
                  {properties.map((property: Property) => (
                    <option key={property.id} value={property.id}>
                      {property.title} - €{property.price.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Client</label>
                <select
                  value={newContract.leadId}
                  onChange={(e) => setNewContract({ ...newContract, leadId: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Select client...</option>
                  {leads.map((lead: Lead) => (
                    <option key={lead.id} value={lead.id}>
                      {lead.name} {lead.email && `(${lead.email})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Contract Type</label>
                <select
                  value={newContract.type}
                  onChange={(e) => setNewContract({ ...newContract, type: e.target.value as 'sale' | 'rent' })}
                  className="form-input"
                >
                  <option value="sale">Sale</option>
                  <option value="rent">Rental</option>
                </select>
              </div>

              <div>
                <label className="form-label">Price</label>
                <input
                  type="number"
                  value={newContract.price}
                  onChange={(e) => setNewContract({ ...newContract, price: parseInt(e.target.value) })}
                  className="form-input"
                  required
                  min="0"
                />
              </div>

              <div>
                <label className="form-label">Template</label>
                <select
                  value={newContract.template}
                  onChange={(e) => setNewContract({ ...newContract, template: e.target.value })}
                  className="form-input"
                >
                  <option value="standard">Standard Contract</option>
                  <option value="premium">Premium Contract</option>
                  <option value="custom">Custom Contract</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowNewContractModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createContractMutation.isPending}
                  className="btn-primary"
                >
                  {createContractMutation.isPending ? 'Creating...' : 'Create Contract'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sign Contract Modal */}
      {showSignModal && selectedContract && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Sign Contract #{selectedContract.id}
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Contract Preview */}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Contract Preview</h4>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 h-64 overflow-y-auto">
                  <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {generateContractPreview(selectedContract)}
                  </pre>
                </div>
              </div>

              {/* Signature Pad */}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Digital Signature</h4>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
                  <canvas
                    ref={canvasRef}
                    width={400}
                    height={200}
                    className="border border-gray-300 dark:border-gray-600 rounded cursor-crosshair bg-white"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                  />
                  <div className="flex justify-between mt-2">
                    <button
                      onClick={clearSignature}
                      className="btn-secondary text-sm"
                    >
                      Clear
                    </button>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Draw your signature above
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSignModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={saveSignature}
                disabled={signContractMutation.isPending}
                className="btn-primary flex items-center space-x-2"
              >
                <PenTool className="w-4 h-4" />
                <span>{signContractMutation.isPending ? 'Signing...' : 'Sign Contract'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};