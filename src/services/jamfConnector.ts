import axios from 'axios';

// Use the jamf-inspector backend running on port 3001
const JAMF_INSPECTOR_API = 'http://localhost:3001';

interface JamfDevice {
  id: number;
  name: string;
  serial_number: string;
  udid: string;
  model: string;
  model_identifier: string;
  username: string;
  real_name: string;
  email_address: string;
  position: string;
  phone: string;
  department: string;
  building: string;
  room: string;
}

interface JamfUser {
  id: number;
  username: string;
  full_name: string;
  email: string;
  phone_number: string;
  position: string;
  ldap_server: {
    id: number;
    name: string;
  };
  sites: any[];
}

class JamfConnectorService {
  private apiUrl: string = JAMF_INSPECTOR_API;
  private config: any = null;
  
  async testConnection(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.apiUrl}/health`);
      if (response.status === 200) {
        // Load config on successful connection
        await this.loadConfig();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to connect to Jamf Inspector:', error);
      return false;
    }
  }

  async getConfig(): Promise<any> {
    try {
      const response = await axios.get(`${this.apiUrl}/api/config`);
      return response.data;
    } catch (error) {
      console.error('Failed to get Jamf config:', error);
      throw error;
    }
  }

  private async loadConfig(): Promise<void> {
    try {
      const response = await axios.get(`${this.apiUrl}/api/config`);
      this.config = response.data?.config?.jamf;
    } catch (error) {
      console.error('Failed to load Jamf config:', error);
    }
  }

  private async proxyRequest(endpoint: string, method: string = 'GET', body?: any): Promise<any> {
    if (!this.config) {
      await this.loadConfig();
    }
    
    if (!this.config) {
      throw new Error('Jamf configuration not available');
    }

    const response = await axios.post(`${this.apiUrl}/api/proxy`, {
      baseUrl: this.config.apiUrl,
      username: this.config.username,
      password: this.config.password,
      endpoint,
      method,
      body
    });

    return response.data;
  }

  async getComputers(): Promise<JamfDevice[]> {
    try {
      // Use the jamf-inspector proxy to get computers
      const data = await this.proxyRequest('/JSSResource/computers');
      
      if (data && data.computers) {
        // Get detailed info for each computer (limit to 10 for testing)
        const computerDetails = await Promise.all(
          data.computers.slice(0, 10).map(async (comp: any) => {
            try {
              const detailData = await this.proxyRequest(`/JSSResource/computers/id/${comp.id}`);
              return detailData.computer;
            } catch (err) {
              console.error(`Failed to get details for computer ${comp.id}:`, err);
              return null;
            }
          })
        );
        
        return computerDetails.filter(Boolean).map(this.transformComputer);
      }
      
      return [];
    } catch (error) {
      console.error('Failed to fetch computers from Jamf:', error);
      return [];
    }
  }

  async getUsers(): Promise<JamfUser[]> {
    try {
      // Use the jamf-inspector proxy to get users
      const data = await this.proxyRequest('/JSSResource/users');
      
      if (data && data.users) {
        // Get detailed info for each user (limit to 10 for testing)
        const userDetails = await Promise.all(
          data.users.slice(0, 10).map(async (user: any) => {
            try {
              const detailData = await this.proxyRequest(`/JSSResource/users/id/${user.id}`);
              return detailData.user;
            } catch (err) {
              console.error(`Failed to get details for user ${user.id}:`, err);
              return null;
            }
          })
        );
        
        return userDetails.filter(Boolean).map(this.transformUser);
      }
      
      return [];
    } catch (error) {
      console.error('Failed to fetch users from Jamf:', error);
      return [];
    }
  }

  async getMobileDevices(): Promise<any[]> {
    try {
      const data = await this.proxyRequest('/JSSResource/mobiledevices');
      
      if (data && data.mobile_devices) {
        return data.mobile_devices;
      }
      
      return [];
    } catch (error) {
      console.error('Failed to fetch mobile devices from Jamf:', error);
      return [];
    }
  }

  async syncWithDirectory(employees: any[]): Promise<any[]> {
    try {
      const computers = await this.getComputers();
      const users = await this.getUsers();
      
      // Create a map of employees by email
      const employeeMap = new Map(
        employees.map(emp => [emp.email.toLowerCase(), emp])
      );
      
      // Enrich employees with Jamf data
      const enrichedEmployees = employees.map(emp => {
        const employee = { ...emp };
        
        // Find matching computer by username/email
        const userComputers = computers.filter(
          comp => comp.email_address?.toLowerCase() === emp.email.toLowerCase() ||
                  comp.username?.toLowerCase() === emp.email.toLowerCase().split('@')[0]
        );
        
        // Find matching Jamf user
        const jamfUser = users.find(
          user => user.email?.toLowerCase() === emp.email.toLowerCase()
        );
        
        // Add Jamf data to employee
        if (userComputers.length > 0 || jamfUser) {
          employee.jamfData = {
            devices: userComputers.map(comp => ({
              id: comp.id,
              name: comp.name,
              serialNumber: comp.serial_number,
              model: comp.model,
              department: comp.department,
              building: comp.building,
              room: comp.room
            })),
            jamfUserId: jamfUser?.id,
            jamfUsername: jamfUser?.username,
            phoneFromJamf: jamfUser?.phone_number || userComputers[0]?.phone,
            positionFromJamf: jamfUser?.position || userComputers[0]?.position,
            departmentFromJamf: userComputers[0]?.department
          };
          
          // Update employee fields if they're empty
          if (!employee.phone && employee.jamfData.phoneFromJamf) {
            employee.phone = employee.jamfData.phoneFromJamf;
          }
          if (!employee.location && userComputers[0]?.building) {
            employee.location = `${userComputers[0].building}${userComputers[0].room ? ' - ' + userComputers[0].room : ''}`;
          }
        }
        
        return employee;
      });
      
      return enrichedEmployees;
    } catch (error) {
      console.error('Failed to sync with Jamf:', error);
      return employees;
    }
  }

  private transformComputer(computer: any): JamfDevice {
    const general = computer.general || {};
    const location = computer.location || {};
    const userAndLocation = computer.user_and_location || location;
    
    return {
      id: computer.id,
      name: general.name || computer.name,
      serial_number: general.serial_number || computer.serial_number,
      udid: general.udid || computer.udid,
      model: computer.hardware?.model || general.model || '',
      model_identifier: computer.hardware?.model_identifier || general.model_identifier || '',
      username: userAndLocation.username || location.username || '',
      real_name: userAndLocation.real_name || location.real_name || '',
      email_address: userAndLocation.email_address || location.email_address || '',
      position: userAndLocation.position || location.position || '',
      phone: userAndLocation.phone_number || userAndLocation.phone || location.phone || '',
      department: userAndLocation.department || location.department || '',
      building: userAndLocation.building || location.building || '',
      room: userAndLocation.room || location.room || ''
    };
  }

  private transformUser(user: any): JamfUser {
    return {
      id: user.id,
      username: user.name || user.username,
      full_name: user.full_name || user.real_name || '',
      email: user.email || user.email_address || '',
      phone_number: user.phone_number || user.phone || '',
      position: user.position || '',
      ldap_server: user.ldap_server || { id: 0, name: '' },
      sites: user.sites || []
    };
  }
}

export default new JamfConnectorService();