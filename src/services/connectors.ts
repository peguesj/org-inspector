import axios from 'axios';

// Connector base interface
export interface ConnectorConfig {
  name: string;
  apiUrl: string;
  apiKey?: string;
  clientId?: string;
  clientSecret?: string;
  accessToken?: string;
}

export interface DeviceInfo {
  serialNumber: string;
  model: string;
  osVersion: string;
  lastSeen: Date;
  userEmail?: string;
  deviceName?: string;
}

export interface SlackUser {
  id: string;
  email: string;
  name: string;
  displayName: string;
  title?: string;
  phone?: string;
  statusText?: string;
  statusEmoji?: string;
  profileImage?: string;
  timezone?: string;
  isActive: boolean;
}

// Jamf Pro Service
export class JamfService {
  private config: ConnectorConfig;

  constructor(config: ConnectorConfig) {
    this.config = config;
  }

  async getDevicesByUser(email: string): Promise<DeviceInfo[]> {
    try {
      const response = await axios.get(
        `${this.config.apiUrl}/api/v1/computers-inventory`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Accept': 'application/json'
          },
          params: {
            'filter': `userAndLocation.email=="${email}"`
          }
        }
      );

      return response.data.results.map((device: any) => ({
        serialNumber: device.hardware.serialNumber,
        model: device.hardware.model,
        osVersion: device.operatingSystem.version,
        lastSeen: new Date(device.lastContactTime),
        userEmail: email,
        deviceName: device.general.name
      }));
    } catch (error) {
      console.error('Jamf API error:', error);
      return [];
    }
  }

  async getAllDevices(): Promise<DeviceInfo[]> {
    try {
      const response = await axios.get(
        `${this.config.apiUrl}/api/v1/computers-inventory`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.accessToken}`,
            'Accept': 'application/json'
          }
        }
      );

      return response.data.results.map((device: any) => ({
        serialNumber: device.hardware.serialNumber,
        model: device.hardware.model,
        osVersion: device.operatingSystem.version,
        lastSeen: new Date(device.lastContactTime),
        userEmail: device.userAndLocation?.email,
        deviceName: device.general.name
      }));
    } catch (error) {
      console.error('Jamf API error:', error);
      return [];
    }
  }
}

// Slack Service
export class SlackService {
  private config: ConnectorConfig;

  constructor(config: ConnectorConfig) {
    this.config = config;
  }

  async getUsers(): Promise<SlackUser[]> {
    try {
      const response = await axios.get('https://slack.com/api/users.list', {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.data.ok) {
        throw new Error(response.data.error);
      }

      return response.data.members
        .filter((member: any) => !member.is_bot && !member.deleted)
        .map((member: any) => ({
          id: member.id,
          email: member.profile.email,
          name: member.real_name,
          displayName: member.profile.display_name || member.real_name,
          title: member.profile.title,
          phone: member.profile.phone,
          statusText: member.profile.status_text,
          statusEmoji: member.profile.status_emoji,
          profileImage: member.profile.image_192,
          timezone: member.tz,
          isActive: !member.deleted
        }));
    } catch (error) {
      console.error('Slack API error:', error);
      return [];
    }
  }

  async getUserByEmail(email: string): Promise<SlackUser | null> {
    try {
      const response = await axios.get('https://slack.com/api/users.lookupByEmail', {
        headers: {
          'Authorization': `Bearer ${this.config.accessToken}`,
          'Content-Type': 'application/json'
        },
        params: { email }
      });

      if (!response.data.ok) {
        return null;
      }

      const user = response.data.user;
      return {
        id: user.id,
        email: user.profile.email,
        name: user.real_name,
        displayName: user.profile.display_name || user.real_name,
        title: user.profile.title,
        phone: user.profile.phone,
        statusText: user.profile.status_text,
        statusEmoji: user.profile.status_emoji,
        profileImage: user.profile.image_192,
        timezone: user.tz,
        isActive: !user.deleted
      };
    } catch (error) {
      console.error('Slack API error:', error);
      return null;
    }
  }
}

// Connector Manager
export class ConnectorManager {
  private connectors: Map<string, any> = new Map();

  registerConnector(name: string, service: any) {
    this.connectors.set(name, service);
  }

  getConnector(name: string) {
    return this.connectors.get(name);
  }

  async syncDataForUser(email: string) {
    const syncResults: any = {
      email,
      jamf: null,
      slack: null,
      timestamp: new Date()
    };

    // Get Jamf data
    const jamfService = this.connectors.get('jamf');
    if (jamfService) {
      const devices = await jamfService.getDevicesByUser(email);
      syncResults.jamf = {
        devices,
        primaryDevice: devices[0] // Assuming first device is primary
      };
    }

    // Get Slack data
    const slackService = this.connectors.get('slack');
    if (slackService) {
      const slackUser = await slackService.getUserByEmail(email);
      syncResults.slack = slackUser;
    }

    return syncResults;
  }

  // Map external data to Google Workspace custom schema
  mapToGoogleSchema(syncData: any) {
    const customSchema: any = {
      customSchemas: {
        EmployeeData: {}
      }
    };

    // Map Jamf device data
    if (syncData.jamf?.primaryDevice) {
      customSchema.customSchemas.EmployeeData.deviceSerialNumber = syncData.jamf.primaryDevice.serialNumber;
      customSchema.customSchemas.EmployeeData.deviceModel = syncData.jamf.primaryDevice.model;
      customSchema.customSchemas.EmployeeData.deviceLastSeen = syncData.jamf.primaryDevice.lastSeen.toISOString();
    }

    // Map Slack data
    if (syncData.slack) {
      customSchema.customSchemas.EmployeeData.slackId = syncData.slack.id;
      customSchema.customSchemas.EmployeeData.slackStatus = syncData.slack.statusText;
      customSchema.customSchemas.EmployeeData.slackTimezone = syncData.slack.timezone;
      
      // Update phone if available in Slack but not in Google
      if (syncData.slack.phone) {
        customSchema.phones = [{
          value: syncData.slack.phone,
          type: 'work'
        }];
      }
    }

    return customSchema;
  }
}

export default new ConnectorManager();