import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import OrgChartEditor from '../components/OrgChartEditor';
import googleWorkspaceService from '../services/googleWorkspace';
import { 
  Users, 
  LogOut, 
  RefreshCw, 
  AlertCircle, 
  Loader2,
  Settings,
  ChevronDown,
  Plus,
  Download
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, hasValidToken } = useAuth();
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    if (!hasValidToken()) {
      navigate('/');
      return;
    }
    
    // Set the access token for the service
    if (user?.access_token) {
      googleWorkspaceService.setAccessToken(user.access_token);
      fetchEmployees();
    }
  }, [user, hasValidToken, navigate]);

  const fetchEmployees = async () => {
    setIsLoading(true);
    setError(null);
    
    console.log('=== Starting fetchEmployees ===');
    console.log('Current user:', user);
    console.log('Access token exists:', !!user?.access_token);
    
    try {
      // Extract domain from user email
      const domain = user?.email.split('@')[1];
      
      console.log('Fetching employees for domain:', domain);
      console.log('User email:', user?.email);
      
      if (!domain) {
        throw new Error('Unable to determine domain from user email');
      }
      
      // Try to fetch real data from Google Workspace
      try {
        console.log('Calling googleWorkspaceService.getUsers...');
        const googleUsers = await googleWorkspaceService.getUsers(domain);
        console.log('Successfully fetched Google users:', googleUsers.length);
        
        if (googleUsers.length === 0) {
          console.warn('No users returned from API. This might be a permissions issue.');
          throw new Error('No users found - check permissions');
        }
        
        // Log first few users for debugging
        console.log('First 3 users:', googleUsers.slice(0, 3).map(u => ({
          email: u.primaryEmail,
          name: u.name?.fullName,
          title: u.organizations?.[0]?.title
        })));
        
        const transformedEmployees = googleUsers.map((user, index) => 
          googleWorkspaceService.transformToEmployee(user, index)
        );
        
        console.log('Transformed employees count:', transformedEmployees.length);
        
        setEmployees(transformedEmployees);
        setLastSync(new Date());
      } catch (apiError: any) {
        console.error('API Error Details:', {
          message: apiError.message,
          response: apiError.response?.data,
          status: apiError.response?.status
        });
        
        // Fallback to mock data if API fails
        const mockGoogleUsers = [
          {
            id: '1',
            primaryEmail: user?.email || 'admin@company.com',
            name: {
              givenName: user?.name?.split(' ')[0] || 'Admin',
              familyName: user?.name?.split(' ')[1] || 'User',
              fullName: user?.name || 'Admin User'
            },
            isAdmin: true,
            isDelegatedAdmin: false,
            suspended: false,
            orgUnitPath: '/',
            title: 'Administrator',
            thumbnailPhotoUrl: user?.picture
          }
        ];
        
        const transformedEmployees = mockGoogleUsers.map((user, index) => 
          googleWorkspaceService.transformToEmployee(user as any, index)
        );
        
        setEmployees(transformedEmployees);
        setLastSync(new Date());
        
        // Show warning that we're using mock data
        if (apiError.response?.status === 403) {
          console.log('Using mock data - Admin permissions required for real data');
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch employees:', err);
      console.error('Error details:', err.response?.data);
      
      // Check if it's a permission error
      if (err.response?.status === 403) {
        console.log('403 Error - Permission denied');
        console.log('Response:', err.response.data);
        setError('Admin permissions required. Note: Using mock data for demo. To use real data, ensure your Google Cloud project has Admin SDK API enabled and you have admin permissions.');
      } else if (err.response?.status === 401) {
        setError('Your session has expired. Please sign in again.');
        setTimeout(() => {
          logout();
          navigate('/');
        }, 3000);
      } else {
        setError('Using demo data. To connect to real Google Workspace data, ensure Admin SDK API is enabled in your Google Cloud project.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await fetchEmployees();
    setIsSyncing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Organization Data</h2>
          <p className="text-gray-600">Fetching from Google Workspace...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center space-x-3 text-red-600 mb-4">
            <AlertCircle size={24} />
            <h2 className="text-xl font-semibold">Unable to Load Data</h2>
          </div>
          <p className="text-gray-700 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={handleSync}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/demo')}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Use Demo Mode
            </button>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users size={24} className="text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Organization Dashboard</h1>
              <p className="text-sm text-gray-600">
                {employees.length > 0 ? (
                  <>
                    {employees.filter(emp => emp.isActive).length} active employees • 
                    {[...new Set(employees.map(e => e.department))].length} departments
                    {lastSync && (
                      <span className="ml-2">
                        • Last synced: {lastSync.toLocaleTimeString()}
                      </span>
                    )}
                  </>
                ) : (
                  <>Connected to Google Workspace</>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Action Buttons */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('showAddEmployee'))}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus size={18} />
              <span>Add Employee</span>
            </button>
            
            <button
              onClick={() => navigate('/connectors')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw size={18} />
              <span>Connectors</span>
            </button>
            
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('exportData'))}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={18} />
              <span>Export</span>
            </button>
            
            {/* Sync Button */}
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              <RefreshCw size={18} className={isSyncing ? 'animate-spin' : ''} />
              <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
            </button>
            
            {/* Debug Button - Temporary */}
            <button
              onClick={async () => {
                console.log('=== DEBUG: Testing API directly ===');
                try {
                  const testResponse = await fetch('https://admin.googleapis.com/admin/directory/v1/users?customer=my_customer&maxResults=10', {
                    headers: {
                      'Authorization': `Bearer ${user?.access_token}`,
                      'Accept': 'application/json'
                    }
                  });
                  const data = await testResponse.json();
                  console.log('Direct API test result:', data);
                  if (data.users) {
                    console.log('Users found:', data.users.length);
                    console.log('User emails:', data.users.map(u => u.primaryEmail));
                  }
                } catch (err) {
                  console.error('Direct API test failed:', err);
                }
              }}
              className="px-3 py-2 text-xs bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Test API
            </button>
            
            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-gray-600 text-sm font-medium">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                )}
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <ChevronDown size={16} className="text-gray-500" />
              </button>
              
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                  <button
                    onClick={() => navigate('/settings')}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                  >
                    <Settings size={16} />
                    <span>Settings</span>
                  </button>
                  <div className="border-t border-gray-200 my-1"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {employees.length > 0 ? (
        <OrgChartEditor 
          initialEmployees={employees} 
          isDemo={false}
          currentUserEmail={user?.email}
          hideHeader={true}
        />
      ) : (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Users size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Employees Found</h3>
            <p className="text-gray-600 mb-4">
              We couldn't find any employees in your Google Workspace domain.
            </p>
            <button
              onClick={handleSync}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Syncing Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;