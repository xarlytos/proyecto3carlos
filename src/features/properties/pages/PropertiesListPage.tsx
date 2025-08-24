import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { Plus, Eye, Edit, Trash2, MapPin, Euro } from 'lucide-react';
import type { Property } from '../../core/types';

export const PropertiesListPage: React.FC = () => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    city: '',
    status: '',
    type: '',
    minPrice: '',
    maxPrice: '',
  });

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.city) params.append('city', filters.city);
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      
      const response = await fetch(`/api/properties?${params}`);
      if (!response.ok) throw new Error('Failed to fetch properties');
      return response.json();
    },
  });

  const columns: ColumnDef<Property>[] = [
    {
      accessorKey: 'ref',
      header: 'Reference',
      cell: ({ row }) => (
        <div className="font-medium text-blue-600">
          {row.getValue('ref')}
        </div>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => (
        <div className="max-w-xs truncate">
          {row.getValue('title')}
        </div>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => (
        <span className="capitalize">
          {t(`properties.types.${row.getValue('type')}`)}
        </span>
      ),
    },
    {
      accessorKey: 'address.city',
      header: 'City',
      cell: ({ row }) => (
        <div className="flex items-center">
          <MapPin className="w-4 h-4 text-gray-400 mr-1" />
          {row.original.address.city}
        </div>
      ),
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ row }) => (
        <div className="flex items-center font-medium">
          <Euro className="w-4 h-4 text-gray-400 mr-1" />
          {row.getValue<number>('price').toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: 'features.rooms',
      header: 'Rooms',
      cell: ({ row }) => `${row.original.features.rooms} / ${row.original.features.baths}`,
    },
    {
      accessorKey: 'features.area',
      header: 'Area',
      cell: ({ row }) => `${row.original.features.area}m²`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        const colors = {
          draft: 'bg-gray-100 text-gray-800',
          active: 'bg-green-100 text-green-800',
          reserved: 'bg-yellow-100 text-yellow-800',
          sold: 'bg-blue-100 text-blue-800',
          rented: 'bg-purple-100 text-purple-800',
        };
        return (
          <span className={`px-2 py-1 text-xs rounded-full ${colors[status as keyof typeof colors]}`}>
            {t(`properties.status.${status}`)}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Link
            to={`/properties/${row.original.id}`}
            className="p-1 text-blue-600 hover:text-blue-800"
            title="View"
          >
            <Eye className="w-4 h-4" />
          </Link>
          <Link
            to={`/properties/${row.original.id}/edit`}
            className="p-1 text-gray-600 hover:text-gray-800"
            title="Edit"
          >
            <Edit className="w-4 h-4" />
          </Link>
          <button
            className="p-1 text-red-600 hover:text-red-800"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader title={t('properties.title')}>
        <Link
          to="/properties/new"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t('properties.newProperty')}</span>
        </Link>
      </PageHeader>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="form-label">City</label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="form-input"
                  placeholder="Filter by city..."
                />
              </div>
              <div>
                <label className="form-label">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="form-input"
                >
                  <option value="">All statuses</option>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
              <div>
                <label className="form-label">Type</label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="form-input"
                >
                  <option value="">All types</option>
                  <option value="flat">Apartment</option>
                  <option value="house">House</option>
                  <option value="studio">Studio</option>
                  <option value="office">Office</option>
                  <option value="plot">Plot</option>
                </select>
              </div>
              <div>
                <label className="form-label">Min Price</label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="form-input"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="form-label">Max Price</label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="form-input"
                  placeholder="No limit"
                />
              </div>
            </div>
          </div>

          {/* Properties Table */}
          <DataTable
            data={properties}
            columns={columns}
            searchPlaceholder="Search properties..."
            loading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};