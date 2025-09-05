import React, { useState } from 'react';
import {
  LayoutGrid,
  Grid3x3,
  Square,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalSpaceAround,
  ArrowUpDown,
  Building,
  User,
  Briefcase,
  Image,
  Type,
  ChevronRight
} from 'lucide-react';

export interface ArrangeOptions {
  spacing: 'tight' | 'comfortable' | 'spacious';
  sortBy: 'name' | 'department' | 'role' | 'hierarchy';
  alignment: 'top' | 'center' | 'distribute';
  viewMode: 'full' | 'compact' | 'photo';
  showLabels: boolean;
  groupBy?: 'department' | 'level' | 'none';
}

interface ArrangeMenuProps {
  options: ArrangeOptions;
  onOptionsChange: (options: ArrangeOptions) => void;
  isOpen: boolean;
  onClose: () => void;
}

const ArrangeMenu: React.FC<ArrangeMenuProps> = ({
  options,
  onOptionsChange,
  isOpen,
  onClose
}) => {
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleOptionChange = (updates: Partial<ArrangeOptions>) => {
    onOptionsChange({ ...options, ...updates });
  };

  const SpacingIcon = {
    tight: Grid3x3,
    comfortable: LayoutGrid,
    spacious: Square
  }[options.spacing];

  const AlignmentIcon = {
    top: AlignVerticalJustifyStart,
    center: AlignVerticalJustifyCenter,
    distribute: AlignVerticalSpaceAround
  }[options.alignment];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose}
      />
      
      {/* Menu */}
      <div className="absolute top-full mt-2 right-0 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
        {/* Grid Spacing Section */}
        <div 
          className="border-b border-gray-100"
          onMouseEnter={() => setHoveredSection('spacing')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Grid Spacing</span>
            <SpacingIcon size={16} className="text-gray-500" />
          </div>
          <div className="px-2 pb-2">
            <div className="flex gap-1">
              {(['tight', 'comfortable', 'spacious'] as const).map((spacing) => {
                const Icon = {
                  tight: Grid3x3,
                  comfortable: LayoutGrid,
                  spacious: Square
                }[spacing];
                
                return (
                  <button
                    key={spacing}
                    onClick={() => handleOptionChange({ spacing })}
                    className={`flex-1 flex flex-col items-center gap-1 px-3 py-2 rounded-md transition-all ${
                      options.spacing === spacing
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="text-xs capitalize">{spacing}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sort By Section */}
        <div 
          className="border-b border-gray-100"
          onMouseEnter={() => setHoveredSection('sort')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Sort By</span>
            <ArrowUpDown size={16} className="text-gray-500" />
          </div>
          <div className="px-2 pb-2 space-y-1">
            {[
              { value: 'name', label: 'Name', icon: User },
              { value: 'department', label: 'Department', icon: Building },
              { value: 'role', label: 'Role', icon: Briefcase },
              { value: 'hierarchy', label: 'Hierarchy Level', icon: ArrowUpDown }
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => handleOptionChange({ sortBy: value as ArrangeOptions['sortBy'] })}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                  options.sortBy === value
                    ? 'bg-blue-50 text-blue-700'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Icon size={16} />
                <span className="text-sm">{label}</span>
                {options.sortBy === value && (
                  <ChevronRight size={14} className="ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Alignment Section */}
        <div 
          className="border-b border-gray-100"
          onMouseEnter={() => setHoveredSection('alignment')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Alignment</span>
            <AlignmentIcon size={16} className="text-gray-500" />
          </div>
          <div className="px-2 pb-2">
            <div className="flex gap-1">
              {(['top', 'center', 'distribute'] as const).map((alignment) => {
                const Icon = {
                  top: AlignVerticalJustifyStart,
                  center: AlignVerticalJustifyCenter,
                  distribute: AlignVerticalSpaceAround
                }[alignment];
                
                return (
                  <button
                    key={alignment}
                    onClick={() => handleOptionChange({ alignment })}
                    className={`flex-1 flex flex-col items-center gap-1 px-3 py-2 rounded-md transition-all ${
                      options.alignment === alignment
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="text-xs capitalize">{alignment}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* View Mode Section */}
        <div 
          className="border-b border-gray-100"
          onMouseEnter={() => setHoveredSection('view')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">View Mode</span>
            <Image size={16} className="text-gray-500" />
          </div>
          <div className="px-2 pb-2">
            <div className="flex gap-1">
              {(['full', 'compact', 'photo'] as const).map((mode) => {
                const Icon = mode === 'photo' ? Image : Type;
                const label = mode === 'photo' ? 'Photo Only' : mode;
                
                return (
                  <button
                    key={mode}
                    onClick={() => handleOptionChange({ viewMode: mode })}
                    className={`flex-1 flex flex-col items-center gap-1 px-3 py-2 rounded-md transition-all ${
                      options.viewMode === mode
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="text-xs capitalize">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Group By Section */}
        <div 
          className=""
          onMouseEnter={() => setHoveredSection('group')}
          onMouseLeave={() => setHoveredSection(null)}
        >
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Group By</span>
            <Building size={16} className="text-gray-500" />
          </div>
          <div className="px-2 pb-2 space-y-1">
            {[
              { value: 'none', label: 'No Grouping' },
              { value: 'department', label: 'Department' },
              { value: 'level', label: 'Hierarchy Level' }
            ].map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleOptionChange({ groupBy: value as ArrangeOptions['groupBy'] })}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                  options.groupBy === value
                    ? 'bg-blue-50 text-blue-700'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <span className="text-sm">{label}</span>
                {options.groupBy === value && (
                  <ChevronRight size={14} className="ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Additional Options */}
        <div className="px-4 py-3 bg-gray-50 rounded-b-lg">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.showLabels}
              onChange={(e) => handleOptionChange({ showLabels: e.target.checked })}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Show labels</span>
          </label>
        </div>
      </div>
    </>
  );
};

export default ArrangeMenu;