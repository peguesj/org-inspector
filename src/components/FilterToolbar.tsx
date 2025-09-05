import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  X,
  ChevronDown,
  Building,
  Globe,
  Users,
  Eye,
  EyeOff,
  Layers,
  SlidersHorizontal
} from 'lucide-react';

interface FilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterDepartment: string;
  onDepartmentChange: (value: string) => void;
  filterSource: string;
  onSourceChange: (value: string) => void;
  showInactive: boolean;
  onShowInactiveChange: (value: boolean) => void;
  departments: string[];
  sources: string[];
  totalEmployees: number;
  filteredCount: number;
}

const FilterToolbar: React.FC<FilterToolbarProps> = ({
  searchTerm,
  onSearchChange,
  filterDepartment,
  onDepartmentChange,
  filterSource,
  onSourceChange,
  showInactive,
  onShowInactiveChange,
  departments,
  sources,
  totalEmployees,
  filteredCount
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  
  // Check if any filters are active
  const hasActiveFilters = filterDepartment || filterSource || showInactive || searchTerm;
  const hiddenCount = totalEmployees - filteredCount;
  
  // Quick filter buttons for common departments
  const quickFilters = departments.slice(0, 4);
  
  return (
    <div className="bg-white border-b">
      {/* Main Filter Bar */}
      <div className="px-6 py-3">
        <div className="flex items-center space-x-4">
          {/* Enhanced Search Box */}
          <div className={`relative flex-1 max-w-md transition-all ${searchFocused ? 'max-w-lg' : ''}`}>
            <Search 
              size={18} 
              className={`absolute left-3 top-1/2 transform -translate-y-1/2 transition-colors ${
                searchFocused ? 'text-blue-500' : 'text-gray-400'
              }`} 
            />
            <input
              type="text"
              placeholder="Search by name, role, email, or department..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className={`w-full pl-10 pr-10 py-2 border rounded-lg transition-all ${
                searchFocused 
                  ? 'border-blue-500 ring-2 ring-blue-100' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>
          
          {/* Quick Department Filters */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Quick:</span>
            {quickFilters.map(dept => (
              <button
                key={dept}
                onClick={() => onDepartmentChange(filterDepartment === dept ? '' : dept)}
                className={`px-3 py-1 text-sm rounded-full transition-all ${
                  filterDepartment === dept
                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
          
          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all ${
              hasActiveFilters
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                {[filterDepartment, filterSource, showInactive, searchTerm].filter(Boolean).length}
              </span>
            )}
            <ChevronDown 
              size={16} 
              className={`transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`}
            />
          </button>
          
          {/* Active/Inactive Toggle */}
          <button
            onClick={() => onShowInactiveChange(!showInactive)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-all ${
              showInactive
                ? 'bg-amber-50 border-amber-300 text-amber-700'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {showInactive ? <Eye size={16} /> : <EyeOff size={16} />}
            <span className="text-sm">{showInactive ? 'All' : 'Active Only'}</span>
          </button>
          
          {/* Result Count */}
          <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
            <span className="font-medium">{filteredCount}</span>
            <span className="text-gray-500"> of </span>
            <span className="font-medium">{totalEmployees}</span>
            {hiddenCount > 0 && (
              <span className="text-gray-500"> ({hiddenCount} hidden)</span>
            )}
          </div>
        </div>
      </div>
      
      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <div className="px-6 py-4 bg-gray-50 border-t space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {/* Department Filter */}
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Building size={14} />
                <span>Department</span>
              </label>
              <select
                value={filterDepartment}
                onChange={(e) => onDepartmentChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Departments</option>
                <optgroup label="Common">
                  {departments.slice(0, 5).map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </optgroup>
                {departments.length > 5 && (
                  <optgroup label="Other">
                    {departments.slice(5).map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
            
            {/* Source Filter */}
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Globe size={14} />
                <span>Data Source</span>
              </label>
              <select
                value={filterSource}
                onChange={(e) => onSourceChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Sources</option>
                {sources.map(source => (
                  <option key={source} value={source}>
                    {source.charAt(0).toUpperCase() + source.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Additional Filters */}
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                <Layers size={14} />
                <span>View Options</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={showInactive}
                    onChange={(e) => onShowInactiveChange(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span className="text-sm">Include inactive employees</span>
                </label>
              </div>
            </div>
          </div>
          
          {/* Active Filters Summary */}
          {hasActiveFilters && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Active filters:</span>
              {searchTerm && (
                <span className="inline-flex items-center space-x-1 px-2 py-1 bg-white rounded-full border text-sm">
                  <span>Search: "{searchTerm}"</span>
                  <button onClick={() => onSearchChange('')}>
                    <X size={14} />
                  </button>
                </span>
              )}
              {filterDepartment && (
                <span className="inline-flex items-center space-x-1 px-2 py-1 bg-white rounded-full border text-sm">
                  <span>{filterDepartment}</span>
                  <button onClick={() => onDepartmentChange('')}>
                    <X size={14} />
                  </button>
                </span>
              )}
              {filterSource && (
                <span className="inline-flex items-center space-x-1 px-2 py-1 bg-white rounded-full border text-sm">
                  <span>{filterSource}</span>
                  <button onClick={() => onSourceChange('')}>
                    <X size={14} />
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  onSearchChange('');
                  onDepartmentChange('');
                  onSourceChange('');
                  onShowInactiveChange(false);
                }}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterToolbar;