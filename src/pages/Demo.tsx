import React from 'react';
import { Link } from 'react-router-dom';
import OrgChartEditor from '../components/OrgChartEditor';
import { mockEmployees } from '../data/mockData';
import { ArrowLeft, Info } from 'lucide-react';

const Demo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Demo Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
              <span>Back to Login</span>
            </Link>
            <div className="h-6 w-px bg-white/30"></div>
            <div className="flex items-center space-x-2">
              <Info size={20} />
              <span className="font-medium">Demo Mode</span>
            </div>
          </div>
          <div className="text-sm">
            <span className="text-white/80">Using sample data • </span>
            <Link to="/" className="underline hover:text-white/90">
              Sign in for real data
            </Link>
          </div>
        </div>
      </div>

      {/* Demo Notice */}
      <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center space-x-3">
          <Info className="text-yellow-600 flex-shrink-0" size={18} />
          <p className="text-sm text-yellow-800">
            <strong>Demo Mode:</strong> You're viewing sample organization data. 
            All changes are temporary and won't be saved. 
            <Link to="/" className="ml-2 underline font-medium hover:text-yellow-900">
              Sign in with Google Workspace
            </Link> to manage your real organization.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <OrgChartEditor initialEmployees={mockEmployees} isDemo={true} />
    </div>
  );
};

export default Demo;