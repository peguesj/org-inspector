import axios from 'axios';

const GOOGLE_API_BASE = 'https://admin.googleapis.com/admin/directory/v1';

export interface GoogleUser {
  id: string;
  primaryEmail: string;
  name: {
    givenName: string;
    familyName: string;
    fullName: string;
  };
  isAdmin: boolean;
  isDelegatedAdmin: boolean;
  suspended: boolean;
  orgUnitPath: string;
  department?: string;
  title?: string;
  phones?: Array<{
    value: string;
    type: string;
  }>;
  locations?: Array<{
    type: string;
    area: string;
    buildingId: string;
    floorName: string;
    floorSection: string;
  }>;
  thumbnailPhotoUrl?: string;
  customSchemas?: any;
  relations?: Array<{
    value: string;
    type: string;
  }>;
  externalIds?: Array<{
    value: string;
    type: string;
  }>;
  organizations?: Array<{
    title: string;
    primary: boolean;
    department: string;
    costCenter: string;
  }>;
}

export interface OrgUnit {
  orgUnitPath: string;
  name: string;
  orgUnitId: string;
  parentOrgUnitPath: string;
  parentOrgUnitId: string;
  description: string;
}

class GoogleWorkspaceService {
  private accessToken: string | null = null;

  setAccessToken(token: string) {
    this.accessToken = token;
  }

  private getHeaders() {
    if (!this.accessToken) {
      throw new Error('No access token available');
    }
    return {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    };
  }

  async getUsers(domain: string, maxResults: number = 500): Promise<GoogleUser[]> {
    console.log('Fetching users from Google Workspace API...');
    console.log('Domain:', domain);
    console.log('Access token available:', !!this.accessToken);
    
    try {
      // First, try with domain parameter
      let response;
      try {
        console.log('Attempting to fetch with domain parameter...');
        response = await axios.get(`${GOOGLE_API_BASE}/users`, {
          headers: this.getHeaders(),
          params: {
            domain,
            maxResults,
            orderBy: 'email',
            projection: 'full'
          }
        });
      } catch (domainError: any) {
        console.log('Domain fetch failed, trying with customer ID...');
        
        // If domain fails, try with customer ID 'my_customer'
        response = await axios.get(`${GOOGLE_API_BASE}/users`, {
          headers: this.getHeaders(),
          params: {
            customer: 'my_customer',
            maxResults,
            orderBy: 'email',
            projection: 'full',
            viewType: 'admin_view' // Use admin view to see all users
          }
        });
      }

      console.log('API Response status:', response.status);
      console.log('Number of users found:', response.data.users?.length || 0);
      
      if (response.data.users) {
        console.log('Sample user data:', response.data.users[0]);
      }

      return response.data.users || [];
    } catch (error: any) {
      console.error('Failed to fetch users:', error.response?.status, error.response?.data);
      
      // Log detailed error information
      if (error.response) {
        console.error('Error response:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          headers: error.response.headers
        });
      }
      
      throw error;
    }
  }

  async getUser(userKey: string): Promise<GoogleUser> {
    console.log('Fetching single user:', userKey);
    
    try {
      const response = await axios.get(`${GOOGLE_API_BASE}/users/${userKey}`, {
        headers: this.getHeaders(),
        params: {
          projection: 'full',
          viewType: 'admin_view'
        }
      });

      console.log('User fetched successfully:', response.data.primaryEmail);
      return response.data;
    } catch (error: any) {
      console.error('Failed to fetch user:', userKey, error.response?.status);
      throw error;
    }
  }

  async getOrgUnits(customerId: string = 'my_customer'): Promise<OrgUnit[]> {
    console.log('Fetching org units...');
    
    try {
      const response = await axios.get(`${GOOGLE_API_BASE}/customer/${customerId}/orgunits`, {
        headers: this.getHeaders(),
        params: {
          type: 'all'
        }
      });

      console.log('Org units fetched:', response.data.organizationUnits?.length || 0);
      return response.data.organizationUnits || [];
    } catch (error: any) {
      console.error('Failed to fetch org units:', error.response?.status);
      throw error;
    }
  }

  // Transform Google users to our app's employee format
  transformToEmployee(user: GoogleUser, index: number): any {
    console.log(`Transforming user ${index}:`, user.primaryEmail);
    
    // Find manager relation
    const manager = user.relations?.find(r => r.type === 'manager');
    const organization = user.organizations?.[0];
    
    // Log manager info for debugging
    if (manager) {
      console.log(`  - Manager found: ${manager.value}`);
    }
    
    const transformed = {
      id: user.id,
      firstName: user.name?.givenName || user.name?.fullName?.split(' ')[0] || 'Unknown',
      lastName: user.name?.familyName || user.name?.fullName?.split(' ')[1] || 'User',
      role: organization?.title || user.title || 'Employee',
      email: user.primaryEmail,
      phone: user.phones?.[0]?.value || '',
      department: organization?.department || user.department || this.extractDepartmentFromOrgUnit(user.orgUnitPath),
      location: user.locations?.[0]?.buildingId || user.locations?.[0]?.area || 'Remote',
      managerId: manager?.value || null, // This should be the manager's email
      profilePhoto: user.thumbnailPhotoUrl || null,
      startDate: new Date().toISOString().split('T')[0],
      isActive: !user.suspended,
      source: 'google',
      employeeId: user.externalIds?.find(e => e.type === 'employee')?.value || `EMP${String(index + 1).padStart(3, '0')}`,
      costCenter: organization?.costCenter || '',
      office: user.locations?.[0]?.buildingId || '',
      lastUpdated: new Date().toISOString(),
      orgUnitPath: user.orgUnitPath,
      isAdmin: user.isAdmin || false,
      isDelegatedAdmin: user.isDelegatedAdmin || false
    };
    
    console.log(`  - Transformed to: ${transformed.firstName} ${transformed.lastName} (${transformed.role})`);
    
    return transformed;
  }

  private extractDepartmentFromOrgUnit(orgUnitPath: string): string {
    // Extract department from org unit path like "/Engineering/Frontend"
    const parts = orgUnitPath.split('/').filter(p => p);
    return parts[0] || 'Unknown';
  }

  async updateUser(userKey: string, updateData: any): Promise<GoogleUser> {
    try {
      const response = await axios.patch(
        `${GOOGLE_API_BASE}/users/${userKey}`,
        updateData,
        {
          headers: this.getHeaders()
        }
      );

      return response.data;
    } catch (error) {
      console.error('Failed to update user:', error);
      throw error;
    }
  }

  async updateUserWithConnectorData(userEmail: string, connectorData: any): Promise<void> {
    try {
      // Prepare update payload with custom schema
      const updatePayload: any = {};

      // Add custom schema data
      if (connectorData.customSchemas) {
        updatePayload.customSchemas = connectorData.customSchemas;
      }

      // Update phones if provided
      if (connectorData.phones) {
        updatePayload.phones = connectorData.phones;
      }

      // Update other fields as needed
      if (connectorData.title) {
        updatePayload.organizations = [{
          title: connectorData.title,
          primary: true
        }];
      }

      await this.updateUser(userEmail, updatePayload);
      console.log(`Successfully updated user ${userEmail} with connector data`);
    } catch (error) {
      console.error(`Failed to update user ${userEmail}:`, error);
      throw error;
    }
  }

  // Build hierarchy from flat list of employees
  buildHierarchy(employees: any[]): any[] {
    const employeeMap = new Map();
    const roots: any[] = [];
    
    // First pass: create map of all employees
    employees.forEach(emp => {
      employeeMap.set(emp.email, { ...emp, children: [] });
    });
    
    // Second pass: build hierarchy
    employeeMap.forEach(emp => {
      if (emp.managerId) {
        const manager = employeeMap.get(emp.managerId);
        if (manager) {
          manager.children.push(emp);
        } else {
          roots.push(emp);
        }
      } else {
        roots.push(emp);
      }
    });
    
    return roots;
  }
}

export default new GoogleWorkspaceService();