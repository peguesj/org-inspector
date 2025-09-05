import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle,
  UserPlus,
  GitMerge,
  AlertCircle,
  ChevronRight,
  Wand2
} from 'lucide-react';
import {
  suggestManagers,
  detectAndFixCircularReferences,
  identifyOrphanedTeams,
  findDepartmentHead,
  getRoleLevel
} from '../utils/hierarchyFixer';
import { analyzeHierarchy } from '../utils/hierarchyDebugger';

interface ManagerFixerModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: any[];
  onApplyFixes: (updatedEmployees: any[]) => void;
}

const ManagerFixerModal: React.FC<ManagerFixerModalProps> = ({
  isOpen,
  onClose,
  employees,
  onApplyFixes
}) => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<Map<string, string>>(new Map());
  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<string>>(new Set());
  const [fixedCircular, setFixedCircular] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isOpen && employees.length > 0) {
      analyzeData();
    }
  }, [isOpen, employees]);

  const analyzeData = () => {
    setIsProcessing(true);
    
    // Analyze hierarchy
    const hierarchyAnalysis = analyzeHierarchy(employees);
    setAnalysis(hierarchyAnalysis);
    
    // Fix circular references
    const circularFixed = detectAndFixCircularReferences(employees);
    setFixedCircular(circularFixed);
    
    // Generate manager suggestions
    const managerSuggestions = suggestManagers(employees);
    setSuggestions(managerSuggestions);
    
    // Auto-select all suggestions initially
    setSelectedSuggestions(new Set(managerSuggestions.keys()));
    
    setIsProcessing(false);
  };

  const handleApplySelected = () => {
    const updatedEmployees = employees.map(emp => {
      if (selectedSuggestions.has(emp.id)) {
        const suggestedManagerId = suggestions.get(emp.id);
        if (suggestedManagerId) {
          return { ...emp, managerId: suggestedManagerId };
        }
      }
      return emp;
    });
    
    onApplyFixes(updatedEmployees);
    onClose();
  };

  const toggleSuggestion = (empId: string) => {
    const newSelected = new Set(selectedSuggestions);
    if (newSelected.has(empId)) {
      newSelected.delete(empId);
    } else {
      newSelected.add(empId);
    }
    setSelectedSuggestions(newSelected);
  };

  const selectAll = () => {
    setSelectedSuggestions(new Set(suggestions.keys()));
  };

  const deselectAll = () => {
    setSelectedSuggestions(new Set());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Wand2 size={24} />
              <div>
                <h2 className="text-xl font-bold">Smart Manager Assignment</h2>
                <p className="text-sm opacity-90">Automatically fix organizational hierarchy issues</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white hover:bg-opacity-20 rounded transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Analysis Summary */}
        {analysis && (
          <div className="px-6 py-4 bg-gray-50 border-b">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <AlertCircle size={18} />
              Hierarchy Analysis
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-2xl font-bold text-blue-600">{analysis.totalEmployees}</div>
                <div className="text-sm text-gray-600">Total Employees</div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-2xl font-bold text-amber-600">{analysis.managerlessEmployees.length}</div>
                <div className="text-sm text-gray-600">Without Manager</div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-2xl font-bold text-green-600">{suggestions.size}</div>
                <div className="text-sm text-gray-600">Suggestions</div>
              </div>
              <div className="bg-white rounded-lg p-3 border">
                <div className="text-2xl font-bold text-red-600">{fixedCircular}</div>
                <div className="text-sm text-gray-600">Circular Fixed</div>
              </div>
            </div>

            {/* Issues Found */}
            {(analysis.selfReferences.length > 0 || analysis.circularReferences.length > 0 || analysis.missingManagers.length > 0) && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="text-amber-600 mt-0.5" size={16} />
                  <div className="text-sm">
                    <div className="font-medium text-amber-800 mb-1">Issues Detected:</div>
                    {analysis.selfReferences.length > 0 && (
                      <div className="text-amber-700">• {analysis.selfReferences.length} self-references found</div>
                    )}
                    {analysis.circularReferences.length > 0 && (
                      <div className="text-amber-700">• {analysis.circularReferences.length} circular references fixed</div>
                    )}
                    {analysis.missingManagers.length > 0 && (
                      <div className="text-amber-700">• {analysis.missingManagers.length} missing managers</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Suggestions List */}
        <div className="px-6 py-4 overflow-y-auto" style={{ maxHeight: '400px' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <UserPlus size={18} />
              Manager Suggestions ({selectedSuggestions.size}/{suggestions.size} selected)
            </h3>
            <div className="flex gap-2">
              <button
                onClick={selectAll}
                className="px-3 py-1 text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-md transition-colors"
              >
                Select All
              </button>
              <button
                onClick={deselectAll}
                className="px-3 py-1 text-sm bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
              >
                Deselect All
              </button>
            </div>
          </div>

          {isProcessing ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : suggestions.size > 0 ? (
            <div className="space-y-2">
              {Array.from(suggestions.entries()).map(([empId, managerId]) => {
                const employee = employees.find(e => e.id === empId);
                const manager = employees.find(e => e.id === managerId);
                
                if (!employee || !manager) return null;
                
                return (
                  <div
                    key={empId}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      selectedSuggestions.has(empId)
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => toggleSuggestion(empId)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedSuggestions.has(empId)}
                          onChange={() => toggleSuggestion(empId)}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded text-blue-600"
                        />
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-medium">
                              {employee.firstName} {employee.lastName}
                            </div>
                            <div className="text-sm text-gray-600">
                              {employee.role} • {employee.department}
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-gray-400" />
                          <div>
                            <div className="font-medium text-blue-600">
                              {manager.firstName} {manager.lastName}
                            </div>
                            <div className="text-sm text-gray-600">
                              {manager.role} • {manager.department}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
                          Level {getRoleLevel(employee.role)} → {getRoleLevel(manager.role)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle size={48} className="mx-auto mb-3 text-green-500" />
              <p>No manager assignment suggestions needed!</p>
              <p className="text-sm mt-1">Your organizational hierarchy looks good.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {selectedSuggestions.size > 0 && (
              <span>
                {selectedSuggestions.size} assignment{selectedSuggestions.size !== 1 ? 's' : ''} will be applied
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleApplySelected}
              disabled={selectedSuggestions.size === 0}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedSuggestions.size > 0
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Apply Selected ({selectedSuggestions.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerFixerModal;