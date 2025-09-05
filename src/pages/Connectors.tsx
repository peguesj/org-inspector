import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import syncService from '../services/syncService';
import jamfConnector from '../services/jamfConnector';
import { 
  ArrowLeft, 
  RefreshCw, 
  Settings, 
  Globe, 
  Zap, 
  Monitor,
  Database,
  AlertCircle,
  Check,
  X,
  Play,
  Pause,
  Clock,
  Users,
  ExternalLink
} from 'lucide-react';

interface ConnectorStatus {
  id: string;
  name: string;
  icon: any;
  color: string;
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  lastSync?: Date;
  recordCount: number;
  errorMessage?: string;
  config?: any;
}

const Connectors: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [connectors, setConnectors] = useState<ConnectorStatus[]>([
    {
      id: 'google',
      name: 'Google Workspace',
      icon: Globe,
      color: 'blue',
      status: 'connected',
      lastSync: new Date(),
      recordCount: 0,
      config: {
        domain: user?.email?.split('@')[1],
        scopes: ['directory.user', 'directory.orgunit']
      }
    },
    {
      id: 'slack',
      name: 'Slack',
      icon: Zap,
      color: 'purple',
      status: 'disconnected',
      recordCount: 0,
      config: {}
    },
    {
      id: 'jamf',
      name: 'Jamf Pro',
      icon: Monitor,
      color: 'green',
      status: 'disconnected',
      recordCount: 0,
      config: {}
    },
    {
      id: 'workday',
      name: 'Workday',
      icon: Database,
      color: 'orange',
      status: 'disconnected',
      recordCount: 0,
      config: {}
    }
  ]);
  
  const [syncInProgress, setSyncInProgress] = useState<string | null>(null);
  const [syncResults, setSyncResults] = useState<any>(null);

  useEffect(() => {
    // Load connector settings from localStorage
    const savedSettings = localStorage.getItem('connectorSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      
      // Update connector statuses based on saved settings
      setConnectors(prev => prev.map(connector => {
        const setting = settings[connector.id];
        if (setting?.enabled && setting?.apiToken) {
          return { ...connector, status: 'connected' as const };
        }
        return connector;
      }));
    }

    // Load last sync results
    const lastSync = localStorage.getItem('lastSyncResults');
    if (lastSync) {
      setSyncResults(JSON.parse(lastSync));
    }

    // Test Jamf connection on load
    testJamfConnection();
  }, []);

  const testJamfConnection = async () => {
    try {
      const isConnected = await jamfConnector.testConnection();
      if (isConnected) {
        const config = await jamfConnector.getConfig();
        
        setConnectors(prev => prev.map(c => 
          c.id === 'jamf' ? { 
            ...c, 
            status: 'connected',
            config: {
              serverUrl: config?.config?.jamf?.apiUrl || '',
              username: config?.config?.jamf?.username || '',
              version: config?.config?.jamf?.version || 'Unknown'
            }
          } : c
        ));

        // Fetch some initial stats
        const computers = await jamfConnector.getComputers();
        const users = await jamfConnector.getUsers();
        
        setConnectors(prev => prev.map(c => 
          c.id === 'jamf' ? { 
            ...c, 
            recordCount: computers.length + users.length,
            lastSync: new Date(config?.config?.jamf?.lastUpdated || new Date())
          } : c
        ));
        
        console.log(`Jamf connected: ${computers.length} computers, ${users.length} users`);
      }
    } catch (error) {
      console.error('Jamf connection test failed:', error);
    }
  };

  const handleSync = async (connectorId: string) => {
    setSyncInProgress(connectorId);
    
    // Update status to syncing
    setConnectors(prev => prev.map(c => 
      c.id === connectorId ? { ...c, status: 'syncing' as const } : c
    ));

    try {
      let results = {
        totalRecords: 0,
        synced: 0,
        errors: 0,
        timestamp: new Date()
      };

      if (connectorId === 'jamf') {
        // Real Jamf sync
        const [computers, users] = await Promise.all([
          jamfConnector.getComputers(),
          jamfConnector.getUsers()
        ]);
        
        results = {
          totalRecords: computers.length + users.length,
          synced: computers.length + users.length,
          errors: 0,
          timestamp: new Date()
        };

        // If we have employees, sync with Jamf data
        const employees = await syncService.syncWithGoogleWorkspace();
        if (employees.length > 0) {
          const enrichedEmployees = await jamfConnector.syncWithDirectory(employees);
          console.log(`Synced ${enrichedEmployees.length} employees with Jamf data`);
        }
      } else {
        // Simulate sync for other connectors
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        results = {
          totalRecords: Math.floor(Math.random() * 1000) + 100,
          synced: Math.floor(Math.random() * 50) + 10,
          errors: Math.floor(Math.random() * 5),
          timestamp: new Date()
        };
      }
      
      setSyncResults(results);
      localStorage.setItem('lastSyncResults', JSON.stringify(results));
      
      setConnectors(prev => prev.map(c => 
        c.id === connectorId 
          ? { ...c, status: 'connected' as const, lastSync: new Date(), recordCount: results.totalRecords }
          : c
      ));
    } catch (error) {
      setConnectors(prev => prev.map(c => 
        c.id === connectorId 
          ? { ...c, status: 'error' as const, errorMessage: error instanceof Error ? error.message : 'Sync failed' }
          : c
      ));
    } finally {
      setSyncInProgress(null);
    }
  };

  const handleSyncAll = async () => {
    for (const connector of connectors.filter(c => c.status === 'connected')) {
      await handleSync(connector.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800 border-green-200';
      case 'syncing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft size={20} />
              <span>Back to Dashboard</span>
            </button>
            <div className="h-6 w-px bg-gray-300" />
            <h1 className="text-2xl font-bold text-gray-900">Data Connectors</h1>
          </div>
          
          <button
            onClick={handleSyncAll}
            disabled={syncInProgress !== null}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={18} className={syncInProgress ? 'animate-spin' : ''} />
            <span>Sync All Connected</span>
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white border-b px-6 py-4">
        <div className="grid grid-cols-4 gap-6">
          <div>
            <div className="text-sm text-gray-500">Total Connectors</div>
            <div className="text-2xl font-semibold">{connectors.length}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Connected</div>
            <div className="text-2xl font-semibold text-green-600">
              {connectors.filter(c => c.status === 'connected').length}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Total Records</div>
            <div className="text-2xl font-semibold">
              {connectors.reduce((sum, c) => sum + c.recordCount, 0).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Last Sync</div>
            <div className="text-sm font-medium">
              {syncResults?.timestamp 
                ? new Date(syncResults.timestamp).toLocaleTimeString()
                : 'Never'}
            </div>
          </div>
        </div>
      </div>

      {/* Connectors Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {connectors.map(connector => {
            const Icon = connector.icon;
            return (
              <div key={connector.id} className="bg-white rounded-lg shadow-sm border">
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 bg-${connector.color}-100 rounded-lg flex-shrink-0`}>
                      <Icon size={24} className={`text-${connector.color}-600`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold">{connector.name}</h3>
                        <span className={`px-3 py-1 text-xs rounded-full border ${getStatusColor(connector.status)}`}>
                          {connector.status === 'syncing' ? 'Syncing...' : connector.status}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4">
                        {connector.id === 'google' && 'Primary directory source with user and organization data'}
                        {connector.id === 'slack' && 'Communication platform with status and profile information'}
                        {connector.id === 'jamf' && 'Device management with hardware and assignment data'}
                        {connector.id === 'workday' && 'HR system with employee and compensation data'}
                      </p>
                      
                      {/* Configuration Info */}
                      {connector.status === 'connected' && (
                        <div className="bg-gray-50 rounded-lg p-3 mb-4 space-y-2 text-sm">
                          {connector.config?.domain && (
                            <div className="flex justify-between">
                              <span className="text-gray-500">Domain:</span>
                              <span className="font-medium">{connector.config.domain}</span>
                            </div>
                          )}
                          {connector.config?.serverUrl && (
                            <div className="flex justify-between">
                              <span className="text-gray-500">Server:</span>
                              <span className="font-medium text-xs truncate max-w-[200px]">{connector.config.serverUrl}</span>
                            </div>
                          )}
                          {connector.config?.username && (
                            <div className="flex justify-between">
                              <span className="text-gray-500">User:</span>
                              <span className="font-medium">{connector.config.username}</span>
                            </div>
                          )}
                          {connector.lastSync && (
                            <div className="flex justify-between">
                              <span className="text-gray-500">Last Sync:</span>
                              <span className="font-medium">
                                {connector.lastSync.toLocaleTimeString()}
                              </span>
                            </div>
                          )}
                          {connector.recordCount > 0 && (
                            <div className="flex justify-between">
                              <span className="text-gray-500">Records:</span>
                              <span className="font-medium">{connector.recordCount.toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Error Message */}
                      {connector.errorMessage && (
                        <div className="bg-red-50 text-red-700 rounded-lg p-3 mb-4 text-sm flex items-start space-x-2">
                          <AlertCircle size={16} className="mt-0.5" />
                          <span>{connector.errorMessage}</span>
                        </div>
                      )}
                      
                      {/* Actions */}
                      <div className="flex space-x-2">
                        {connector.status === 'connected' ? (
                          <>
                            <button
                              onClick={() => handleSync(connector.id)}
                              disabled={syncInProgress !== null}
                              className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 disabled:opacity-50"
                            >
                              <RefreshCw size={14} className={syncInProgress === connector.id ? 'animate-spin inline mr-1' : 'inline mr-1'} />
                              Sync Now
                            </button>
                            <button
                              onClick={() => navigate(`/settings?tab=connectors&connector=${connector.id}`)}
                              className="px-3 py-2 text-sm bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100"
                            >
                              <Settings size={14} className="inline" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => navigate(`/settings?tab=connectors&connector=${connector.id}`)}
                            className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            Configure
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Sync Progress */}
                {syncInProgress === connector.id && (
                  <div className="border-t px-6 py-3 bg-blue-50">
                    <div className="flex items-center space-x-2 text-sm text-blue-700">
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Syncing data...</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sync Results */}
        {syncResults && (
          <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4">Last Sync Results</h3>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-sm text-gray-500">Records Processed</div>
                <div className="text-2xl font-semibold">{syncResults.totalRecords?.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Updated</div>
                <div className="text-2xl font-semibold text-green-600">{syncResults.synced}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Errors</div>
                <div className="text-2xl font-semibold text-red-600">{syncResults.errors}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Connectors;