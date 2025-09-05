import React, { useState, useEffect, useRef, useCallback } from 'react';
import HierarchyView from './HierarchyView';
import { 
  Users, 
  Edit, 
  Save, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronRight, 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Settings, 
  RefreshCw, 
  MapPin, 
  Eye, 
  EyeOff,
  User,
  Building,
  Mail,
  Phone,
  Calendar,
  Globe,
  Monitor,
  Database,
  Zap,
  X,
  Check,
  AlertCircle,
  Clock,
  ExternalLink,
  Copy,
  FileText,
  BarChart3,
  Network,
  List,
  Grid,
  FolderOpen,
  FolderTree,
  Link,
  ArrowUpDown
} from 'lucide-react';

interface OrgChartEditorProps {
  initialEmployees?: any[];
  isDemo?: boolean;
  currentUserEmail?: string;
  hideHeader?: boolean;
}

// Default mock data for backward compatibility
const defaultMockEmployees = [
  {
    id: '1',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'Chief Executive Officer',
    email: 'sarah.johnson@company.com',
    phone: '+1 (555) 123-4567',
    department: 'Executive',
    location: 'San Francisco, CA',
    managerId: null,
    profilePhoto: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    startDate: '2020-01-15',
    isActive: true,
    source: 'google',
    employeeId: 'EMP001',
    costCenter: 'CC001',
    office: 'HQ',
    lastUpdated: '2025-09-05T10:30:00Z'
  },
  {
    id: '2',
    firstName: 'Michael',
    lastName: 'Chen',
    role: 'Chief Technology Officer',
    email: 'michael.chen@company.com',
    phone: '+1 (555) 123-4568',
    department: 'Engineering',
    location: 'San Francisco, CA',
    managerId: '1',
    profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    startDate: '2020-03-01',
    isActive: true,
    source: 'google',
    employeeId: 'EMP002',
    costCenter: 'CC002',
    office: 'HQ',
    lastUpdated: '2025-09-05T09:15:00Z'
  },
  {
    id: '3',
    firstName: 'Emily',
    lastName: 'Rodriguez',
    role: 'VP of Marketing',
    email: 'emily.rodriguez@company.com',
    phone: '+1 (555) 123-4569',
    department: 'Marketing',
    location: 'New York, NY',
    managerId: '1',
    profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    startDate: '2020-05-15',
    isActive: true,
    source: 'slack',
    employeeId: 'EMP003',
    costCenter: 'CC003',
    office: 'NYC',
    lastUpdated: '2025-09-04T16:20:00Z'
  },
  {
    id: '4',
    firstName: 'David',
    lastName: 'Kim',
    role: 'Senior Software Engineer',
    email: 'david.kim@company.com',
    phone: '+1 (555) 123-4570',
    department: 'Engineering',
    location: 'San Francisco, CA',
    managerId: '2',
    profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    startDate: '2021-01-10',
    isActive: true,
    source: 'jamf',
    employeeId: 'EMP004',
    costCenter: 'CC002',
    office: 'HQ',
    lastUpdated: '2025-09-03T14:45:00Z'
  },
  {
    id: '5',
    firstName: 'Lisa',
    lastName: 'Wang',
    role: 'Product Manager',
    email: 'lisa.wang@company.com',
    phone: '+1 (555) 123-4571',
    department: 'Product',
    location: 'San Francisco, CA',
    managerId: '1',
    profilePhoto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    startDate: '2021-06-01',
    isActive: true,
    source: 'google',
    employeeId: 'EMP005',
    costCenter: 'CC004',
    office: 'HQ',
    lastUpdated: '2025-09-05T08:00:00Z'
  },
  {
    id: '6',
    firstName: 'James',
    lastName: 'Thompson',
    role: 'Software Engineer',
    email: 'james.thompson@company.com',
    phone: '+1 (555) 123-4572',
    department: 'Engineering',
    location: 'Austin, TX',
    managerId: '2',
    profilePhoto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop&crop=face',
    startDate: '2022-03-15',
    isActive: true,
    source: 'google',
    employeeId: 'EMP006',
    costCenter: 'CC002',
    office: 'ATX',
    lastUpdated: '2025-09-05T11:20:00Z'
  }
];

const connectorConfigs = {
  google: {
    name: 'Google Workspace',
    icon: Globe,
    description: 'Primary directory source with full employee profiles',
    fields: ['email', 'firstName', 'lastName', 'role', 'department', 'managerId', 'phone', 'orgUnitPath'],
    status: 'connected',
    lastSync: '2025-09-05T10:30:00Z',
    syncFrequency: 'hourly',
    recordCount: 1250,
    color: 'blue'
  },
  slack: {
    name: 'Slack',
    icon: Zap,
    description: 'Communication platform with profile data and status',
    fields: ['displayName', 'title', 'email', 'phone', 'profile.image', 'profile.status'],
    status: 'connected',
    lastSync: '2025-09-05T09:15:00Z',
    syncFrequency: 'daily',
    recordCount: 980,
    color: 'purple'
  },
  jamf: {
    name: 'Jamf Pro',
    icon: Monitor,
    description: 'Device management with user assignments',
    fields: ['username', 'fullName', 'email', 'department', 'building', 'position'],
    status: 'warning',
    lastSync: '2025-09-04T14:30:00Z',
    syncFrequency: 'daily',
    recordCount: 450,
    color: 'green'
  },
  workday: {
    name: 'Workday',
    icon: Database,
    description: 'HR system with compensation and performance data',
    fields: ['employeeId', 'firstName', 'lastName', 'jobTitle', 'department', 'supervisor', 'hireDate'],
    status: 'disconnected',
    lastSync: null,
    syncFrequency: 'daily',
    recordCount: 0,
    color: 'orange'
  }
};

const OrgChartEditor: React.FC<OrgChartEditorProps> = ({ 
  initialEmployees = defaultMockEmployees,
  isDemo = false,
  currentUserEmail,
  hideHeader = false 
}) => {
  const [employees, setEmployees] = useState(initialEmployees);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [collapsedNodes, setCollapsedNodes] = useState(new Set());
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'hierarchy'>('list');
  const [cardSize, setCardSize] = useState('default');
  const [showInactiveEmployees, setShowInactiveEmployees] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [showManagerModal, setShowManagerModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [groupBy, setGroupBy] = useState<'none' | 'department' | 'ou' | 'location'>('none');
  const itemsPerPage = 20;
  const [connectors, setConnectors] = useState(connectorConfigs);
  const [showConnectorModal, setShowConnectorModal] = useState(false);
  const [showFieldMapping, setShowFieldMapping] = useState(false);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [selectedConnector, setSelectedConnector] = useState<string | null>(null);
  const [fieldMappings, setFieldMappings] = useState({
    google: {
      firstName: 'givenName',
      lastName: 'familyName',
      email: 'primaryEmail',
      role: 'title',
      department: 'orgUnitPath',
      phone: 'phones.work'
    },
    slack: {
      firstName: 'profile.first_name',
      lastName: 'profile.last_name',
      email: 'profile.email',
      role: 'profile.title',
      phone: 'profile.phone'
    }
  });
  const [syncStatus, setSyncStatus] = useState('idle');
  const [notifications, setNotifications] = useState<{id: number; message: string; type: string}[]>([]);

  // Listen for events from parent
  useEffect(() => {
    const handleShowAddEmployee = () => setShowAddEmployee(true);
    const handleShowConnectors = () => setShowConnectorModal(true);
    const handleExportData = () => handleExport();

    window.addEventListener('showAddEmployee', handleShowAddEmployee);
    window.addEventListener('showConnectors', handleShowConnectors);
    window.addEventListener('exportData', handleExportData);

    return () => {
      window.removeEventListener('showAddEmployee', handleShowAddEmployee);
      window.removeEventListener('showConnectors', handleShowConnectors);
      window.removeEventListener('exportData', handleExportData);
    };
  });

  // Build hierarchy tree
  const buildHierarchy = useCallback(() => {
    const employeeMap = new Map();
    const roots: any[] = [];
    
    employees.forEach(emp => {
      if (!showInactiveEmployees && !emp.isActive) return;
      employeeMap.set(emp.id, { ...emp, children: [] });
    });
    
    employeeMap.forEach(emp => {
      if (emp.managerId && employeeMap.has(emp.managerId)) {
        employeeMap.get(emp.managerId).children.push(emp);
      } else {
        roots.push(emp);
      }
    });
    
    return roots;
  }, [employees, showInactiveEmployees]);

  // Filter employees based on search, department, and source
  const filteredHierarchy = useCallback(() => {
    const hierarchy = buildHierarchy();
    
    const filterNode = (node: any) => {
      const matchesSearch = !searchTerm || 
        `${node.firstName} ${node.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = !filterDepartment || node.department === filterDepartment;
      const matchesSource = !filterSource || node.source === filterSource;
      
      const filteredChildren = node.children.map(filterNode).filter(Boolean);
      
      if (matchesSearch && matchesDepartment && matchesSource) {
        return { ...node, children: filteredChildren };
      } else if (filteredChildren.length > 0) {
        return { ...node, children: filteredChildren };
      }
      
      return null;
    };
    
    return hierarchy.map(filterNode).filter(Boolean);
  }, [buildHierarchy, searchTerm, filterDepartment, filterSource]);

  // Group employees by specified field
  const groupEmployees = useCallback(() => {
    const flatEmployees = filteredHierarchy().reduce((acc: any[], node) => {
      const collectEmployees = (n: any): any[] => {
        return [n, ...n.children.reduce((childAcc: any[], child: any) => 
          [...childAcc, ...collectEmployees(child)], [])];
      };
      return [...acc, ...collectEmployees(node)];
    }, []);

    if (groupBy === 'none') {
      return { 'All Employees': flatEmployees };
    }

    const groups: { [key: string]: any[] } = {};
    
    flatEmployees.forEach(emp => {
      let groupKey = 'Other';
      
      switch (groupBy) {
        case 'department':
          groupKey = emp.department || 'No Department';
          break;
        case 'ou':
          groupKey = emp.orgUnitPath || '/';
          break;
        case 'location':
          groupKey = emp.location || 'No Location';
          break;
      }
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(emp);
    });
    
    return groups;
  }, [filteredHierarchy, groupBy]);

  // Toggle node collapse
  const toggleCollapse = (nodeId: any) => {
    setCollapsedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  // Add notification
  const addNotification = (message: string, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  // Grid card component for grid view
  const GridCard = ({ employee }: { employee: any }) => {
    const isSelected = selectedEmployee?.id === employee.id;
    
    return (
      <div
        onClick={() => setSelectedEmployee(employee)}
        className={`relative bg-white rounded-lg shadow-sm border p-4 cursor-pointer hover:shadow-lg transition-all ${
          isSelected ? 'ring-2 ring-blue-500' : ''
        } ${cardSize === 'compact' ? 'p-3' : cardSize === 'expanded' ? 'p-5' : 'p-4'}`}
      >
        {editMode && (
          <input
            type="checkbox"
            checked={selectedEmployees.has(employee.id)}
            onChange={(e) => {
              e.stopPropagation();
              const newSelected = new Set(selectedEmployees);
              if (e.target.checked) {
                newSelected.add(employee.id);
              } else {
                newSelected.delete(employee.id);
              }
              setSelectedEmployees(newSelected);
            }}
            className="absolute top-2 right-2 z-10"
            onClick={(e) => e.stopPropagation()}
          />
        )}
        
        <div className="flex flex-col items-center text-center">
          {employee.profilePhoto ? (
            <img
              src={employee.profilePhoto}
              alt={`${employee.firstName} ${employee.lastName}`}
              className="w-16 h-16 rounded-full object-cover mb-3"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-3">
              <User size={24} className="text-gray-500" />
            </div>
          )}
          
          <h3 className="font-semibold text-gray-900">
            {employee.firstName} {employee.lastName}
          </h3>
          <p className="text-sm text-gray-600 mt-1">{employee.role}</p>
          <p className="text-xs text-gray-500 mt-1">{employee.department}</p>
          
          {cardSize !== 'compact' && (
            <>
              <div className="flex items-center justify-center space-x-4 mt-3 text-xs text-gray-500">
                <div className="flex items-center space-x-1">
                  <Mail size={12} />
                  <span className="truncate max-w-[150px]">{employee.email}</span>
                </div>
              </div>
              
              {cardSize === 'expanded' && (
                <div className="mt-3 pt-3 border-t w-full">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Location:</span>
                    <span className="text-gray-700">{employee.location}</span>
                  </div>
                  {employee.managerId && (
                    <div className="flex justify-between text-xs mt-1">
                      <span className="text-gray-500">Reports to:</span>
                      <span className="text-gray-700">
                        {employees.find(e => e.email === employee.managerId)?.firstName || 'Unknown'}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          
          <div className="mt-3">
            <span className={`px-2 py-1 text-xs rounded-full ${
              employee.source === 'google' ? 'bg-blue-100 text-blue-800' :
              employee.source === 'slack' ? 'bg-purple-100 text-purple-800' :
              employee.source === 'jamf' ? 'bg-green-100 text-green-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {employee.source}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Employee card component
  const EmployeeCard = ({ employee, depth = 0 }) => {
    const isCollapsed = collapsedNodes.has(employee.id);
    const hasChildren = employee.children && employee.children.length > 0;
    const isSelected = selectedEmployee?.id === employee.id;
    
    const getCardClasses = () => {
      const baseClasses = `bg-white rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
        isSelected ? 'ring-2 ring-blue-500 shadow-md' : 'shadow-sm hover:border-gray-300'
      }`;
      
      switch (cardSize) {
        case 'compact':
          return `${baseClasses} p-2`;
        case 'expanded':
          return `${baseClasses} p-4`;
        default:
          return `${baseClasses} p-3`;
      }
    };

    const getSourceColor = (source: string) => {
      const sourceColors = {
        google: 'bg-blue-100 text-blue-800 border-blue-200',
        slack: 'bg-purple-100 text-purple-800 border-purple-200',
        jamf: 'bg-green-100 text-green-800 border-green-200',
        workday: 'bg-orange-100 text-orange-800 border-orange-200'
      };
      return sourceColors[source] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getManagerName = (managerId: string | null) => {
      if (!managerId) return null;
      const manager = employees.find(emp => emp.id === managerId);
      return manager ? `${manager.firstName} ${manager.lastName}` : 'Unknown Manager';
    };

    return (
      <div className="relative">
        {/* Connection lines for hierarchy */}
        {depth > 0 && (
          <div className="absolute left-0 top-0 w-5 h-6 border-l-2 border-b-2 border-gray-200"></div>
        )}
        
        <div 
          className={getCardClasses()}
          onClick={() => setSelectedEmployee(employee)}
          style={{ marginLeft: `${depth * 32}px` }}
        >
          {/* Collapse toggle for nodes with children */}
          {hasChildren && (
            <button
              className="absolute -left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-white border-2 border-gray-300 rounded-full flex items-center justify-center hover:bg-gray-50 hover:border-gray-400 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                toggleCollapse(employee.id);
              }}
            >
              {isCollapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
            </button>
          )}

          <div className="flex items-start space-x-3">
            {/* Profile Photo */}
            <div className={`flex-shrink-0 relative ${
              cardSize === 'compact' ? 'w-10 h-10' : 
              cardSize === 'expanded' ? 'w-16 h-16' : 'w-12 h-12'
            }`}>
              {employee.profilePhoto ? (
                <img
                  src={employee.profilePhoto}
                  alt={`${employee.firstName} ${employee.lastName}`}
                  className="w-full h-full rounded-full object-cover border-2 border-gray-100"
                />
              ) : (
                <div className={`w-full h-full rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center border-2 border-gray-100`}>
                  <User size={cardSize === 'compact' ? 16 : cardSize === 'expanded' ? 24 : 20} className="text-gray-500" />
                </div>
              )}
              
              {/* Online status indicator */}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></div>
            </div>

            {/* Employee Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h3 className={`font-semibold text-gray-900 truncate ${
                      cardSize === 'compact' ? 'text-sm' : 
                      cardSize === 'expanded' ? 'text-lg' : 'text-base'
                    }`}>
                      {employee.firstName} {employee.lastName}
                    </h3>
                    {employee.employeeId && (
                      <span className="text-xs text-gray-500 font-mono bg-gray-100 px-1 rounded">
                        {employee.employeeId}
                      </span>
                    )}
                  </div>
                  
                  <p className={`text-gray-600 truncate ${
                    cardSize === 'compact' ? 'text-xs' : 'text-sm'
                  }`}>
                    {employee.role}
                  </p>
                  
                  {cardSize !== 'compact' && (
                    <>
                      <div className="flex items-center space-x-4 mt-1">
                        <div className="flex items-center space-x-1">
                          <Building size={12} className="text-gray-400" />
                          <span className="text-xs text-gray-500">{employee.department}</span>
                        </div>
                        
                        {employee.managerId && (
                          <div className="flex items-center space-x-1">
                            <User size={12} className="text-gray-400" />
                            <span className="text-xs text-gray-500">
                              Reports to {getManagerName(employee.managerId)}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {cardSize === 'expanded' && (
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center space-x-1">
                            <Mail size={12} className="text-gray-400" />
                            <span className="text-xs text-gray-600 truncate">{employee.email}</span>
                          </div>
                          {employee.phone && (
                            <div className="flex items-center space-x-1">
                              <Phone size={12} className="text-gray-400" />
                              <span className="text-xs text-gray-600">{employee.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-1">
                            <MapPin size={12} className="text-gray-400" />
                            <span className="text-xs text-gray-600">{employee.location}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar size={12} className="text-gray-400" />
                            <span className="text-xs text-gray-600">
                              Started {new Date(employee.startDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Status indicators */}
                <div className="flex flex-col items-end space-y-1 ml-2">
                  <span className={`px-2 py-1 text-xs rounded-full border ${getSourceColor(employee.source)}`}>
                    {employee.source}
                  </span>
                  
                  {!employee.isActive && (
                    <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 border border-red-200">
                      Inactive
                    </span>
                  )}
                  
                  {hasChildren && (
                    <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-full">
                      {employee.children.length} direct report{employee.children.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Children */}
        {hasChildren && !isCollapsed && (
          <div className="mt-3 space-y-3">
            {employee.children.map(child => (
              <EmployeeCard key={child.id} employee={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // Add/Edit Employee Modal
  const EmployeeModal = ({ employee, onSave, onClose }: { employee: any; onSave: any; onClose: any }) => {
    const [formData, setFormData] = useState(employee || {
      firstName: '',
      lastName: '',
      email: '',
      role: '',
      department: '',
      phone: '',
      location: '',
      managerId: '',
      isActive: true,
      source: 'manual'
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave(formData);
    };

    const managers = employees.filter(emp => emp.id !== employee?.id);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">
              {employee ? 'Edit Employee' : 'Add New Employee'}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role *
                </label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department *
                </label>
                <select
                  required
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Department</option>
                  <option value="Executive">Executive</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Product">Product</option>
                  <option value="Sales">Sales</option>
                  <option value="HR">Human Resources</option>
                  <option value="Finance">Finance</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Manager
              </label>
              <select
                value={formData.managerId}
                onChange={(e) => setFormData({...formData, managerId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">No Manager</option>
                {managers.map(manager => (
                  <option key={manager.id} value={manager.id}>
                    {manager.firstName} {manager.lastName} - {manager.role}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {employee ? 'Update Employee' : 'Add Employee'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Connector management modal
  const ConnectorModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-semibold">Data Source Connectors</h2>
            <p className="text-gray-600 text-sm mt-1">Manage integrations with external systems</p>
          </div>
          <button
            onClick={() => setShowConnectorModal(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(connectors).map(([key, connector]) => {
            const IconComponent = connector.icon;
            const getStatusColor = (status: string) => {
              switch (status) {
                case 'connected': return 'bg-green-100 text-green-800 border-green-200';
                case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
                case 'disconnected': return 'bg-red-100 text-red-800 border-red-200';
                default: return 'bg-gray-100 text-gray-800 border-gray-200';
              }
            };

            return (
              <div key={key} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg bg-${connector.color}-100`}>
                    <IconComponent size={24} className={`text-${connector.color}-600`} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{connector.name}</h3>
                      <span className={`px-3 py-1 text-xs rounded-full border ${getStatusColor(connector.status)}`}>
                        {connector.status}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4">{connector.description}</p>
                    
                    <div className="space-y-2 text-sm">
                      {connector.lastSync && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Last Sync:</span>
                          <span className="text-gray-900">
                            {new Date(connector.lastSync).toLocaleString()}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex justify-between">
                        <span className="text-gray-500">Sync Frequency:</span>
                        <span className="text-gray-900 capitalize">{connector.syncFrequency}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-500">Records:</span>
                        <span className="text-gray-900">{connector.recordCount.toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 mt-4">
                      <button
                        onClick={() => {
                          setSelectedConnector(key);
                          setShowFieldMapping(true);
                        }}
                        className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        Configure Fields
                      </button>
                      
                      <button
                        onClick={() => handleSync(key)}
                        className="px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                        disabled={syncStatus === 'syncing'}
                      >
                        <RefreshCw size={16} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                      </button>
                      
                      <button className="px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                        <Settings size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle size={20} className="text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Integration Guidelines</h4>
              <p className="text-blue-700 text-sm mt-1">
                Configure field mappings to ensure data consistency across systems. 
                Google Workspace serves as the primary source of truth for employee data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Field mapping modal
  const FieldMappingModal = () => {
    if (!selectedConnector) return null;
    
    const connector = connectors[selectedConnector];
    const directoryFields = ['firstName', 'lastName', 'email', 'role', 'department', 'managerId', 'phone', 'location'];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold">Field Mapping - {connector.name}</h2>
              <p className="text-gray-600 text-sm mt-1">Map external fields to directory schema</p>
            </div>
            <button
              onClick={() => setShowFieldMapping(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6 text-sm font-medium text-gray-700">
            <div>Directory Field</div>
            <div className="text-center">Mapping</div>
            <div>{connector.name} Field</div>
          </div>

          <div className="space-y-3">
            {directoryFields.map(dirField => (
              <div key={dirField} className="grid grid-cols-3 gap-4 items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900 capitalize">
                    {dirField.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <div className="text-xs text-gray-500 mt-1">
                    {dirField === 'firstName' && 'Employee first name'}
                    {dirField === 'lastName' && 'Employee last name'}
                    {dirField === 'email' && 'Primary email address'}
                    {dirField === 'role' && 'Job title or position'}
                    {dirField === 'department' && 'Organizational department'}
                    {dirField === 'managerId' && 'Direct manager reference'}
                    {dirField === 'phone' && 'Primary phone number'}
                    {dirField === 'location' && 'Work location or office'}
                  </div>
                </div>
                
                <div className="text-center">
                  <MapPin size={16} className="text-gray-400 mx-auto" />
                </div>
                
                <div>
                  <select 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={fieldMappings[selectedConnector]?.[dirField] || ''}
                    onChange={(e) => {
                      setFieldMappings(prev => ({
                        ...prev,
                        [selectedConnector]: {
                          ...prev[selectedConnector],
                          [dirField]: e.target.value
                        }
                      }));
                    }}
                  >
                    <option value="">Select field...</option>
                    {connector.fields.map(field => (
                      <option key={field} value={field}>{field}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 bg-yellow-50 rounded-lg">
            <div className="flex items-start space-x-3">
              <AlertCircle size={20} className="text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-900">Mapping Recommendations</h4>
                <ul className="text-yellow-700 text-sm mt-1 space-y-1">
                  <li>• Ensure email fields are mapped for user identification</li>
                  <li>• Manager relationships require consistent ID mapping</li>
                  <li>• Test mappings with a small dataset before full sync</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowFieldMapping(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                addNotification(`Field mappings saved for ${connector.name}`, 'success');
                setShowFieldMapping(false);
              }}
              className="px-6 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Save Mappings
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Handle sync
  const handleSync = async (connectorKey) => {
    setSyncStatus('syncing');
    addNotification(`Starting sync for ${connectors[connectorKey].name}...`, 'info');
    
    // Simulate API call
    setTimeout(() => {
      setConnectors(prev => ({
        ...prev,
        [connectorKey]: {
          ...prev[connectorKey],
          lastSync: new Date().toISOString(),
          status: 'connected'
        }
      }));
      setSyncStatus('idle');
      addNotification(`Successfully synced ${connectors[connectorKey].name}`, 'success');
    }, 3000);
  };

  // Handle export
  const handleExport = () => {
    const exportData = {
      employees: employees,
      departments: departments,
      exportDate: new Date().toISOString(),
      totalEmployees: employees.length,
      activeEmployees: employees.filter(e => e.isActive).length
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileName = `org-chart-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileName);
    linkElement.click();
    
    addNotification('Organization data exported successfully', 'success');
  };

  // Save employee
  const handleSaveEmployee = (employeeData) => {
    if (selectedEmployee) {
      // Update existing employee
      setEmployees(prev => prev.map(emp => 
        emp.id === selectedEmployee.id 
          ? { ...emp, ...employeeData, id: selectedEmployee.id, lastUpdated: new Date().toISOString() }
          : emp
      ));
      addNotification('Employee updated successfully', 'success');
    } else {
      // Add new employee
      const newEmployee = {
        ...employeeData,
        id: Date.now().toString(),
        startDate: new Date().toISOString().split('T')[0],
        isActive: true,
        source: 'manual',
        lastUpdated: new Date().toISOString()
      };
      setEmployees(prev => [...prev, newEmployee]);
      addNotification('Employee added successfully', 'success');
    }
    
    setShowAddEmployee(false);
    setSelectedEmployee(null);
    setIsEditing(false);
  };

  // Get unique departments and sources for filters
  const departments = [...new Set(employees.map(emp => emp.department))];
  const sources = [...new Set(employees.map(emp => emp.source))];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-lg border ${
              notification.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
              notification.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
              'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            <div className="flex items-center space-x-2">
              {notification.type === 'success' && <Check size={16} />}
              {notification.type === 'error' && <AlertCircle size={16} />}
              {notification.type === 'info' && <AlertCircle size={16} />}
              <span className="text-sm">{notification.message}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Header - Only show if not hidden */}
      {!hideHeader && (
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users size={24} className="text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Organization Chart</h1>
                <p className="text-gray-600 text-sm">
                  {employees.filter(emp => emp.isActive).length} active employees across {departments.length} departments
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowAddEmployee(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus size={18} />
                <span>Add Employee</span>
              </button>
              
              <button
                onClick={() => setShowConnectorModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw size={18} />
                <span>Connectors</span>
              </button>
              
              <button 
                onClick={handleExport}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download size={18} />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar - make sticky */}
      <div className="bg-white border-b px-6 py-4 sticky top-0 z-20">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Department Filter */}
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            {/* Source Filter */}
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Sources</option>
              {sources.map(source => (
                <option key={source} value={source} className="capitalize">{source}</option>
              ))}
            </select>

            {/* Show Inactive Toggle */}
            <button
              onClick={() => setShowInactiveEmployees(!showInactiveEmployees)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
                showInactiveEmployees 
                  ? 'bg-blue-50 border-blue-300 text-blue-700' 
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {showInactiveEmployees ? <Eye size={16} /> : <EyeOff size={16} />}
              <span>Show Inactive</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center space-x-1 px-3 py-1 rounded transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <List size={16} />
                <span className="text-sm font-medium">List</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center space-x-1 px-3 py-1 rounded transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Grid size={16} />
                <span className="text-sm font-medium">Grid</span>
              </button>
              <button
                onClick={() => setViewMode('hierarchy')}
                className={`flex items-center space-x-1 px-3 py-1 rounded transition-colors ${
                  viewMode === 'hierarchy' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Network size={16} />
                <span className="text-sm font-medium">Tree</span>
              </button>
            </div>

            {/* Group By - only show in list and grid view */}
            {(viewMode === 'list' || viewMode === 'grid') && (
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="none">No Grouping</option>
                <option value="department">Group by Department</option>
                <option value="ou">Group by Org Unit</option>
                <option value="location">Group by Location</option>
              </select>
            )}

            {/* Card Size - only show in list and grid view */}
            {(viewMode === 'list' || viewMode === 'grid') && (
              <select
                value={cardSize}
                onChange={(e) => setCardSize(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="compact">Compact</option>
                <option value="default">Default</option>
                <option value="expanded">Expanded</option>
              </select>
            )}

            {/* Edit Mode Toggle - only in list and grid view */}
            {(viewMode === 'list' || viewMode === 'grid') && (
              <button
                onClick={() => {
                  setEditMode(!editMode);
                  setSelectedEmployees(new Set());
                }}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors ${
                  editMode 
                    ? 'bg-blue-50 border-blue-300 text-blue-700' 
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Edit size={16} />
                <span>Edit Mode</span>
              </button>
            )}

            {/* Stats */}
            <div className="text-sm text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
              Showing {filteredHierarchy().reduce((count, node) => {
                const countNode = (n) => 1 + n.children.reduce((sum, child) => sum + countNode(child), 0);
                return count + countNode(node);
              }, 0)} employees
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-140px)] relative">
        {/* Org Chart */}
        <div className={`flex-1 ${viewMode === 'hierarchy' ? '' : 'p-6 overflow-y-auto'}`}>
          {filteredHierarchy().length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || filterDepartment || filterSource 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Get started by adding your first employee'
                }
              </p>
              {!searchTerm && !filterDepartment && !filterSource && (
                <button
                  onClick={() => setShowAddEmployee(true)}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Plus size={18} />
                  <span>Add First Employee</span>
                </button>
              )}
            </div>
          ) : viewMode === 'hierarchy' ? (
            <div className="h-[calc(100vh-200px)]">
              <HierarchyView 
                employees={employees}
                currentUserEmail={currentUserEmail}
                searchTerm={searchTerm}
                onEmployeeClick={(emp: any) => {
                  if (emp.action === 'updateManager') {
                    // Update manager for the employee
                    const updatedEmployees = employees.map(e => {
                      if (e.id === emp.id || e.email === emp.email) {
                        return { ...e, managerId: emp.newManagerId };
                      }
                      return e;
                    });
                    setEmployees(updatedEmployees);
                    addNotification(`Updated manager for ${emp.firstName} ${emp.lastName}`, 'success');
                  } else if (emp.action === 'setDepartmentHead') {
                    // Open modal to set department head
                    addNotification('Department head feature coming soon', 'info');
                  } else {
                    setSelectedEmployee(emp);
                  }
                }}
              />
            </div>
          ) : viewMode === 'grid' ? (
            <>
              <div className="space-y-8">
                {Object.entries(groupEmployees()).map(([groupName, groupEmployees]) => (
                  <div key={groupName}>
                    {groupBy !== 'none' && (
                      <div className="flex items-center space-x-2 mb-4 pb-2 border-b">
                        <FolderOpen size={18} className="text-gray-500" />
                        <h3 className="font-semibold text-lg text-gray-800">{groupName}</h3>
                        <span className="text-sm text-gray-500">({groupEmployees.length})</span>
                      </div>
                    )}
                    <div className={`grid gap-4 ${
                      cardSize === 'compact' ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6' :
                      cardSize === 'expanded' ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4' :
                      'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                    }`}>
                      {groupEmployees
                        .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                        .map((employee: any) => (
                          <GridCard key={employee.id} employee={employee} />
                        ))}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Sticky Pagination for Grid View */}
              <div className="sticky bottom-0 bg-white border-t px-6 py-4 mt-6">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    {(() => {
                      const allEmployees = Object.values(groupEmployees()).flat();
                      return `Showing ${Math.min((currentPage - 1) * itemsPerPage + 1, allEmployees.length)} to ${Math.min(currentPage * itemsPerPage, allEmployees.length)} of ${allEmployees.length} employees`;
                    })()}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 border rounded-lg disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1">
                      Page {currentPage} of {Math.ceil(Object.values(groupEmployees()).flat().length / itemsPerPage)}
                    </span>
                    <button
                      onClick={() => {
                        const totalEmployees = Object.values(groupEmployees()).flat().length;
                        setCurrentPage(Math.min(Math.ceil(totalEmployees / itemsPerPage), currentPage + 1));
                      }}
                      disabled={currentPage >= Math.ceil(Object.values(groupEmployees()).flat().length / itemsPerPage)}
                      className="px-3 py-1 border rounded-lg disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
                
                {/* Edit Actions for Grid View */}
                {editMode && selectedEmployees.size > 0 && (
                  <div className="mt-4 pt-4 border-t flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      {selectedEmployees.size} employee{selectedEmployees.size > 1 ? 's' : ''} selected
                    </span>
                    <button
                      onClick={() => setShowManagerModal(true)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                    >
                      Change Manager
                    </button>
                    <button
                      onClick={() => setSelectedEmployees(new Set())}
                      className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                    >
                      Clear Selection
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="space-y-6">
                {filteredHierarchy()
                  .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                  .map(employee => (
                    <div key={employee.id} className="relative">
                      {editMode && (
                        <input
                          type="checkbox"
                          checked={selectedEmployees.has(employee.id)}
                          onChange={(e) => {
                            const newSelected = new Set(selectedEmployees);
                            if (e.target.checked) {
                              newSelected.add(employee.id);
                            } else {
                              newSelected.delete(employee.id);
                            }
                            setSelectedEmployees(newSelected);
                          }}
                          className="absolute left-2 top-6 z-10"
                        />
                      )}
                      <div className={editMode ? 'ml-8' : ''}>
                        <EmployeeCard employee={employee} />
                      </div>
                    </div>
                  ))}
              </div>
              
              {/* Sticky Pagination */}
              <div className="sticky bottom-0 bg-white border-t px-6 py-4 mt-6">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredHierarchy().length)} to{' '}
                    {Math.min(currentPage * itemsPerPage, filteredHierarchy().length)} of{' '}
                    {filteredHierarchy().length} employees
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 border rounded-lg disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1">
                      Page {currentPage} of {Math.ceil(filteredHierarchy().length / itemsPerPage)}
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(Math.ceil(filteredHierarchy().length / itemsPerPage), currentPage + 1))}
                      disabled={currentPage >= Math.ceil(filteredHierarchy().length / itemsPerPage)}
                      className="px-3 py-1 border rounded-lg disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
                
                {/* Edit Actions */}
                {editMode && selectedEmployees.size > 0 && (
                  <div className="mt-4 pt-4 border-t flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      {selectedEmployees.size} employee{selectedEmployees.size > 1 ? 's' : ''} selected
                    </span>
                    <button
                      onClick={() => setShowManagerModal(true)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                    >
                      Change Manager
                    </button>
                    <button
                      onClick={() => setSelectedEmployees(new Set())}
                      className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                    >
                      Clear Selection
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Side Panel - Employee Details */}
        {selectedEmployee && (
          <div className="w-96 bg-white border-l overflow-y-auto h-full">
            <div className="sticky top-0 bg-white z-10 p-6 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Employee Details</h3>
                <button
                  onClick={() => setSelectedEmployee(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {/* Profile Section */}
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto mb-4">
                    {selectedEmployee.profilePhoto ? (
                      <img
                        src={selectedEmployee.profilePhoto}
                        alt={`${selectedEmployee.firstName} ${selectedEmployee.lastName}`}
                        className="w-full h-full rounded-full object-cover border-4 border-gray-100"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center border-4 border-gray-100">
                        <User size={32} className="text-gray-500" />
                      </div>
                    )}
                  </div>
                  <h4 className="font-semibold text-xl text-gray-900">
                    {selectedEmployee.firstName} {selectedEmployee.lastName}
                  </h4>
                  <p className="text-gray-600">{selectedEmployee.role}</p>
                  <div className="flex items-center justify-center space-x-2 mt-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      selectedEmployee.source === 'google' ? 'bg-blue-100 text-blue-800' :
                      selectedEmployee.source === 'slack' ? 'bg-purple-100 text-purple-800' :
                      selectedEmployee.source === 'jamf' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedEmployee.source}
                    </span>
                    {selectedEmployee.employeeId && (
                      <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                        {selectedEmployee.employeeId}
                      </span>
                    )}
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Contact Information</h5>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Mail size={16} className="text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-900">{selectedEmployee.email}</p>
                        <p className="text-xs text-gray-500">Primary Email</p>
                      </div>
                    </div>
                    
                    {selectedEmployee.phone && (
                      <div className="flex items-center space-x-3">
                        <Phone size={16} className="text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-900">{selectedEmployee.phone}</p>
                          <p className="text-xs text-gray-500">Work Phone</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-3">
                      <MapPin size={16} className="text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-900">{selectedEmployee.location}</p>
                        <p className="text-xs text-gray-500">Work Location</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Organization Information */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Organization</h5>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Building size={16} className="text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-900">{selectedEmployee.department}</p>
                        <p className="text-xs text-gray-500">Department</p>
                      </div>
                    </div>
                    
                    {selectedEmployee.orgUnitPath && (
                      <div className="flex items-center space-x-3">
                        <FolderTree size={16} className="text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-900">{selectedEmployee.orgUnitPath}</p>
                          <p className="text-xs text-gray-500">Organizational Unit</p>
                        </div>
                      </div>
                    )}
                    
                    {selectedEmployee.managerId && (
                      <div className="flex items-center space-x-3">
                        <User size={16} className="text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-900">
                            {(() => {
                              const manager = employees.find(emp => emp.id === selectedEmployee.managerId || emp.email === selectedEmployee.managerId);
                              return manager ? `${manager.firstName} ${manager.lastName}` : 'Unknown Manager';
                            })()}
                          </p>
                          <p className="text-xs text-gray-500">Reports To</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Direct Reports */}
                    {(() => {
                      const directReports = employees.filter(emp => 
                        emp.managerId === selectedEmployee.id || emp.managerId === selectedEmployee.email
                      );
                      if (directReports.length > 0) {
                        return (
                          <div className="flex items-center space-x-3">
                            <Users size={16} className="text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-900">{directReports.length} Direct Reports</p>
                              <p className="text-xs text-gray-500">
                                {directReports.slice(0, 3).map(r => r.firstName).join(', ')}
                                {directReports.length > 3 && '...'}
                              </p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                    
                    <div className="flex items-center space-x-3">
                      <Calendar size={16} className="text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-900">
                          {selectedEmployee.startDate ? 
                            new Date(selectedEmployee.startDate).toLocaleDateString() : 
                            'Not specified'}
                        </p>
                        <p className="text-xs text-gray-500">Start Date</p>
                      </div>
                    </div>
                    
                    {/* Tenure */}
                    {selectedEmployee.startDate && (
                      <div className="flex items-center space-x-3">
                        <Clock size={16} className="text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-900">
                            {(() => {
                              const start = new Date(selectedEmployee.startDate);
                              const now = new Date();
                              const years = now.getFullYear() - start.getFullYear();
                              const months = now.getMonth() - start.getMonth();
                              const totalMonths = years * 12 + months;
                              
                              if (totalMonths < 12) {
                                return `${totalMonths} month${totalMonths !== 1 ? 's' : ''}`;
                              }
                              const y = Math.floor(totalMonths / 12);
                              const m = totalMonths % 12;
                              return `${y} year${y !== 1 ? 's' : ''}${m > 0 ? `, ${m} month${m !== 1 ? 's' : ''}` : ''}`;
                            })()}
                          </p>
                          <p className="text-xs text-gray-500">Tenure</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Information */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Additional Information</h5>
                  <div className="space-y-3">
                    {selectedEmployee.employeeId && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Employee ID</span>
                        <span className="text-sm text-gray-900 font-mono">{selectedEmployee.employeeId}</span>
                      </div>
                    )}
                    {selectedEmployee.costCenter && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Cost Center</span>
                        <span className="text-sm text-gray-900">{selectedEmployee.costCenter}</span>
                      </div>
                    )}
                    {selectedEmployee.office && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Office</span>
                        <span className="text-sm text-gray-900">{selectedEmployee.office}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Status</span>
                      <span className={`text-sm font-medium ${
                        selectedEmployee.isActive !== false ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        {selectedEmployee.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {selectedEmployee.lastUpdated && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Last Sync</span>
                        <span className="text-sm text-gray-900">
                          {new Date(selectedEmployee.lastUpdated).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Connected Systems */}
                {(selectedEmployee.jamfData || selectedEmployee.slackData) && (
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3">Connected Systems</h5>
                    <div className="space-y-2">
                      {selectedEmployee.jamfData?.devices && selectedEmployee.jamfData.devices.length > 0 && (
                        <div className="bg-green-50 rounded-lg p-3">
                          <div className="flex items-center space-x-2 mb-1">
                            <Monitor size={14} className="text-green-600" />
                            <span className="text-sm font-medium text-green-900">Jamf Devices</span>
                          </div>
                          {selectedEmployee.jamfData.devices.map((device: any, idx: number) => (
                            <div key={idx} className="text-xs text-gray-600 ml-5">
                              • {device.name} ({device.model})
                            </div>
                          ))}
                        </div>
                      )}
                      {selectedEmployee.slackData && (
                        <div className="bg-purple-50 rounded-lg p-3">
                          <div className="flex items-center space-x-2 mb-1">
                            <Zap size={14} className="text-purple-600" />
                            <span className="text-sm font-medium text-purple-900">Slack</span>
                          </div>
                          <div className="text-xs text-gray-600 ml-5">
                            Status: {selectedEmployee.slackData.status || 'Active'}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-4 border-t space-y-2">
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setShowAddEmployee(true);
                    }}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Edit size={16} />
                    <span>Edit Employee</span>
                  </button>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button className="flex items-center justify-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <Copy size={14} />
                      <span className="text-sm">Copy ID</span>
                    </button>
                    
                    <button className="flex items-center justify-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <ExternalLink size={14} />
                      <span className="text-sm">View Profile</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showConnectorModal && <ConnectorModal />}
      {showFieldMapping && <FieldMappingModal />}
      {(showAddEmployee || isEditing) && (
        <EmployeeModal
          employee={isEditing ? selectedEmployee : null}
          onSave={handleSaveEmployee}
          onClose={() => {
            setShowAddEmployee(false);
            setIsEditing(false);
          }}
        />
      )}
      
      {/* Manager Selection Modal */}
      {showManagerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Select New Manager</h2>
              <button
                onClick={() => setShowManagerModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search for manager..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                onChange={(e) => {
                  // Filter managers
                }}
              />
            </div>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {employees
                .filter(emp => !selectedEmployees.has(emp.id))
                .map(emp => (
                  <button
                    key={emp.id}
                    onClick={() => {
                      // Update selected employees with new manager
                      const updatedEmployees = employees.map(e => {
                        if (selectedEmployees.has(e.id)) {
                          return { ...e, managerId: emp.email };
                        }
                        return e;
                      });
                      setEmployees(updatedEmployees);
                      setSelectedEmployees(new Set());
                      setShowManagerModal(false);
                      setEditMode(false);
                      addNotification(`Manager updated for ${selectedEmployees.size} employee(s)`, 'success');
                    }}
                    className="w-full text-left p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      {emp.profilePhoto ? (
                        <img
                          src={emp.profilePhoto}
                          alt={`${emp.firstName} ${emp.lastName}`}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <User size={16} className="text-gray-500" />
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{emp.firstName} {emp.lastName}</div>
                        <div className="text-sm text-gray-500">{emp.role} • {emp.department}</div>
                      </div>
                    </div>
                  </button>
                ))}
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowManagerModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrgChartEditor;