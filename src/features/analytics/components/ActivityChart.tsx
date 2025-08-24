import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockData = [
  { date: '2024-01-01', visits: 12, leads: 8, properties: 3 },
  { date: '2024-01-02', visits: 15, leads: 12, properties: 5 },
  { date: '2024-01-03', visits: 8, leads: 6, properties: 2 },
  { date: '2024-01-04', visits: 18, leads: 15, properties: 7 },
  { date: '2024-01-05', visits: 22, leads: 18, properties: 4 },
  { date: '2024-01-06', visits: 16, leads: 10, properties: 6 },
  { date: '2024-01-07', visits: 20, leads: 14, properties: 8 },
];

export const ActivityChart: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={mockData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="date" 
            stroke="#6B7280"
            fontSize={12}
            tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
          <YAxis 
            stroke="#6B7280"
            fontSize={12}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: '#1F2937',
              border: 'none',
              borderRadius: '8px',
              color: '#F9FAFB'
            }}
            labelFormatter={(date) => new Date(date).toLocaleDateString()}
          />
          <Line 
            type="monotone" 
            dataKey="visits" 
            stroke="#3B82F6" 
            strokeWidth={2}
            dot={{ fill: '#3B82F6', strokeWidth: 2 }}
            name="Visits"
          />
          <Line 
            type="monotone" 
            dataKey="leads" 
            stroke="#10B981" 
            strokeWidth={2}
            dot={{ fill: '#10B981', strokeWidth: 2 }}
            name="Leads"
          />
          <Line 
            type="monotone" 
            dataKey="properties" 
            stroke="#F59E0B" 
            strokeWidth={2}
            dot={{ fill: '#F59E0B', strokeWidth: 2 }}
            name="Properties"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};