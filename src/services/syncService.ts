import googleWorkspaceService from './googleWorkspace';
import connectorManager, { JamfService, SlackService } from './connectors';

export interface SyncConfig {
  jamf?: {
    enabled: boolean;
    apiUrl: string;
    accessToken: string;
  };
  slack?: {
    enabled: boolean;
    accessToken: string;
  };
}

export class SyncService {
  private config: SyncConfig = {};
  
  configure(config: SyncConfig) {
    this.config = config;
    
    // Initialize Jamf connector if configured
    if (config.jamf?.enabled && config.jamf.accessToken) {
      const jamfService = new JamfService({
        name: 'Jamf Pro',
        apiUrl: config.jamf.apiUrl,
        accessToken: config.jamf.accessToken
      });
      connectorManager.registerConnector('jamf', jamfService);
    }
    
    // Initialize Slack connector if configured
    if (config.slack?.enabled && config.slack.accessToken) {
      const slackService = new SlackService({
        name: 'Slack',
        apiUrl: 'https://slack.com/api',
        accessToken: config.slack.accessToken
      });
      connectorManager.registerConnector('slack', slackService);
    }
  }
  
  async syncAllUsers(domain: string) {
    console.log('Starting full sync for domain:', domain);
    
    try {
      // Get all users from Google Workspace
      const googleUsers = await googleWorkspaceService.getUsers(domain);
      console.log(`Found ${googleUsers.length} users in Google Workspace`);
      
      const syncResults = [];
      
      for (const user of googleUsers) {
        try {
          // Get data from all connectors
          const connectorData = await connectorManager.syncDataForUser(user.primaryEmail);
          
          // Map to Google schema
          const updateData = connectorManager.mapToGoogleSchema(connectorData);
          
          // Update user in Google Workspace
          if (Object.keys(updateData.customSchemas?.EmployeeData || {}).length > 0) {
            await googleWorkspaceService.updateUserWithConnectorData(
              user.primaryEmail,
              updateData
            );
            
            syncResults.push({
              email: user.primaryEmail,
              status: 'success',
              updatedFields: Object.keys(updateData.customSchemas?.EmployeeData || {})
            });
          } else {
            syncResults.push({
              email: user.primaryEmail,
              status: 'skipped',
              reason: 'No updates needed'
            });
          }
        } catch (error) {
          console.error(`Error syncing user ${user.primaryEmail}:`, error);
          syncResults.push({
            email: user.primaryEmail,
            status: 'error',
            error: error.message
          });
        }
      }
      
      return {
        success: true,
        totalUsers: googleUsers.length,
        synced: syncResults.filter(r => r.status === 'success').length,
        skipped: syncResults.filter(r => r.status === 'skipped').length,
        errors: syncResults.filter(r => r.status === 'error').length,
        results: syncResults
      };
    } catch (error) {
      console.error('Sync failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  async syncSingleUser(email: string) {
    console.log('Syncing single user:', email);
    
    try {
      // Get data from all connectors
      const connectorData = await connectorManager.syncDataForUser(email);
      
      // Map to Google schema
      const updateData = connectorManager.mapToGoogleSchema(connectorData);
      
      // Update user in Google Workspace
      await googleWorkspaceService.updateUserWithConnectorData(email, updateData);
      
      return {
        success: true,
        email,
        updatedData: updateData
      };
    } catch (error) {
      console.error(`Error syncing user ${email}:`, error);
      return {
        success: false,
        email,
        error: error.message
      };
    }
  }
  
  // Get enriched user data from all sources
  async getEnrichedUserData(email: string) {
    try {
      // Get Google Workspace data
      const googleUser = await googleWorkspaceService.getUser(email);
      
      // Get connector data
      const connectorData = await connectorManager.syncDataForUser(email);
      
      // Combine all data
      return {
        google: googleUser,
        jamf: connectorData.jamf,
        slack: connectorData.slack,
        lastUpdated: new Date()
      };
    } catch (error) {
      console.error(`Error getting enriched data for ${email}:`, error);
      throw error;
    }
  }
}

export default new SyncService();