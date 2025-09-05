import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  Save, 
  Key, 
  Globe, 
  Zap, 
  Monitor,
  Database,
  Bell,
  Shield,
  Info,
  Check
} from 'lucide-react';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);
  
  // Get tab and connector from URL params
  useEffect(() => {
    const tab = searchParams.get('tab');
    const connector = searchParams.get('connector');
    
    if (tab) {
      setActiveTab(tab);
    }
    
    // If a specific connector is specified, switch to connectors tab and highlight it
    if (connector && tab === 'connectors') {
      // Scroll to connector section after render
      setTimeout(() => {
        const element = document.getElementById(`connector-${connector}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('ring-2', 'ring-blue-500');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-blue-500');
          }, 2000);
        }
      }, 100);
    }
  }, [searchParams]);
  
  // Load saved settings from localStorage
  const [settings, setSettings] = useState({
    general: {
      defaultView: localStorage.getItem('defaultView') || 'list',
      autoExpand: localStorage.getItem('autoExpand') === 'true',
      showInactive: localStorage.getItem('showInactive') === 'true',
      cardSize: localStorage.getItem('cardSize') || 'default'
    },
    connectors: {
      google: {
        enabled: true,
        syncFrequency: 'hourly'
      },
      slack: {
        enabled: false,
        apiToken: '',
        syncFrequency: 'daily'
      },
      jamf: {
        enabled: false,
        apiUrl: '',
        apiToken: '',
        syncFrequency: 'daily'
      }
    },
    notifications: {
      syncComplete: true,
      syncErrors: true,
      newEmployees: true,
      dataUpdates: false
    }
  });

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('defaultView', settings.general.defaultView);
    localStorage.setItem('autoExpand', String(settings.general.autoExpand));
    localStorage.setItem('showInactive', String(settings.general.showInactive));
    localStorage.setItem('cardSize', settings.general.cardSize);
    
    // Save connector settings
    localStorage.setItem('connectorSettings', JSON.stringify(settings.connectors));
    localStorage.setItem('notificationSettings', JSON.stringify(settings.notifications));
    
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Info },
    { id: 'connectors', label: 'Connectors', icon: Zap },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield }
  ];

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
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          </div>
          
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {saved ? (
              <>
                <Check size={18} />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save size={18} />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r">
          <nav className="p-4 space-y-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-8">
          {activeTab === 'general' && (
            <div>
              <h2 className="text-xl font-semibold mb-6">General Settings</h2>
              
              <div className="bg-white rounded-lg p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default View Mode
                  </label>
                  <select
                    value={settings.general.defaultView}
                    onChange={(e) => setSettings({
                      ...settings,
                      general: { ...settings.general, defaultView: e.target.value }
                    })}
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="list">List View</option>
                    <option value="hierarchy">Tree View</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Choose which view to show by default when opening the org chart
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Default Card Size
                  </label>
                  <select
                    value={settings.general.cardSize}
                    onChange={(e) => setSettings({
                      ...settings,
                      general: { ...settings.general, cardSize: e.target.value }
                    })}
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="compact">Compact</option>
                    <option value="default">Default</option>
                    <option value="expanded">Expanded</option>
                  </select>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="autoExpand"
                    checked={settings.general.autoExpand}
                    onChange={(e) => setSettings({
                      ...settings,
                      general: { ...settings.general, autoExpand: e.target.checked }
                    })}
                    className="rounded text-blue-600"
                  />
                  <label htmlFor="autoExpand" className="text-sm font-medium text-gray-700">
                    Auto-expand to my position in hierarchy
                  </label>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="showInactive"
                    checked={settings.general.showInactive}
                    onChange={(e) => setSettings({
                      ...settings,
                      general: { ...settings.general, showInactive: e.target.checked }
                    })}
                    className="rounded text-blue-600"
                  />
                  <label htmlFor="showInactive" className="text-sm font-medium text-gray-700">
                    Show inactive employees by default
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'connectors' && (
            <div>
              <h2 className="text-xl font-semibold mb-6">Connector Settings</h2>
              
              <div className="space-y-6">
                {/* Google Workspace */}
                <div id="connector-google" className="bg-white rounded-lg p-6 transition-all duration-300">
                  <div className="flex items-start space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Globe size={24} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">Google Workspace</h3>
                      <p className="text-gray-600 text-sm mb-4">Primary data source (Always enabled)</p>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Sync Frequency
                          </label>
                          <select
                            value={settings.connectors.google.syncFrequency}
                            onChange={(e) => setSettings({
                              ...settings,
                              connectors: {
                                ...settings.connectors,
                                google: { ...settings.connectors.google, syncFrequency: e.target.value }
                              }
                            })}
                            className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg"
                          >
                            <option value="realtime">Real-time</option>
                            <option value="hourly">Hourly</option>
                            <option value="daily">Daily</option>
                            <option value="manual">Manual Only</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slack */}
                <div id="connector-slack" className="bg-white rounded-lg p-6 transition-all duration-300">
                  <div className="flex items-start space-x-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Zap size={24} className="text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-lg">Slack</h3>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={settings.connectors.slack.enabled}
                            onChange={(e) => setSettings({
                              ...settings,
                              connectors: {
                                ...settings.connectors,
                                slack: { ...settings.connectors.slack, enabled: e.target.checked }
                              }
                            })}
                            className="rounded text-purple-600"
                          />
                          <span className="text-sm font-medium">Enabled</span>
                        </label>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">Sync status and profile data from Slack</p>
                      
                      {settings.connectors.slack.enabled && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Bot Token
                            </label>
                            <input
                              type="password"
                              value={settings.connectors.slack.apiToken}
                              onChange={(e) => setSettings({
                                ...settings,
                                connectors: {
                                  ...settings.connectors,
                                  slack: { ...settings.connectors.slack, apiToken: e.target.value }
                                }
                              })}
                              placeholder="xoxb-..."
                              className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Jamf */}
                <div id="connector-jamf" className="bg-white rounded-lg p-6 transition-all duration-300">
                  <div className="flex items-start space-x-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Monitor size={24} className="text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-lg">Jamf Pro</h3>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={settings.connectors.jamf.enabled}
                            onChange={(e) => setSettings({
                              ...settings,
                              connectors: {
                                ...settings.connectors,
                                jamf: { ...settings.connectors.jamf, enabled: e.target.checked }
                              }
                            })}
                            className="rounded text-green-600"
                          />
                          <span className="text-sm font-medium">Enabled</span>
                        </label>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">Sync device information from Jamf</p>
                      
                      {settings.connectors.jamf.enabled && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Jamf URL
                            </label>
                            <input
                              type="url"
                              value={settings.connectors.jamf.apiUrl}
                              onChange={(e) => setSettings({
                                ...settings,
                                connectors: {
                                  ...settings.connectors,
                                  jamf: { ...settings.connectors.jamf, apiUrl: e.target.value }
                                }
                              })}
                              placeholder="https://your-org.jamfcloud.com"
                              className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              API Token
                            </label>
                            <input
                              type="password"
                              value={settings.connectors.jamf.apiToken}
                              onChange={(e) => setSettings({
                                ...settings,
                                connectors: {
                                  ...settings.connectors,
                                  jamf: { ...settings.connectors.jamf, apiToken: e.target.value }
                                }
                              })}
                              className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h2 className="text-xl font-semibold mb-6">Notification Preferences</h2>
              
              <div className="bg-white rounded-lg p-6 space-y-4">
                {Object.entries({
                  syncComplete: 'Sync completed successfully',
                  syncErrors: 'Sync errors and failures',
                  newEmployees: 'New employees added',
                  dataUpdates: 'Employee data updates'
                }).map(([key, label]) => (
                  <div key={key} className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id={key}
                      checked={settings.notifications[key as keyof typeof settings.notifications]}
                      onChange={(e) => setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          [key]: e.target.checked
                        }
                      })}
                      className="rounded text-blue-600"
                    />
                    <label htmlFor={key} className="text-sm font-medium text-gray-700">
                      {label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h2 className="text-xl font-semibold mb-6">Security & Privacy</h2>
              
              <div className="bg-white rounded-lg p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Current Session</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Signed in as: {user?.email}</p>
                      <p>Session started: {new Date().toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-gray-900 mb-2">Permissions</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>✓ Read organization data</p>
                      <p>✓ Update user profiles</p>
                      <p>✓ Access directory information</p>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to revoke all connector tokens?')) {
                          localStorage.removeItem('connectorSettings');
                          window.location.reload();
                        }
                      }}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Revoke All Connector Tokens
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;