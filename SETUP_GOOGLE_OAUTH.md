# Google OAuth Setup Guide

To use real Google Workspace data, you need to configure OAuth properly with admin permissions.

## Prerequisites

1. **Google Workspace Admin Account** - You need admin access to your Google Workspace domain
2. **Google Cloud Project** - Create or use an existing project in Google Cloud Console

## Setup Steps

### 1. Enable Required APIs

Go to [Google Cloud Console](https://console.cloud.google.com/) and enable:
- **Admin SDK API** (required for reading organization data)

### 2. Configure OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**
2. Choose **Internal** (for Google Workspace organizations only)
3. Fill in the required information:
   - App name: Organization Inspector
   - User support email: Your email
   - Developer contact: Your email

### 3. Add Required Scopes

In the OAuth consent screen, add these scopes:
- `https://www.googleapis.com/auth/admin.directory.user.readonly`
- `https://www.googleapis.com/auth/admin.directory.orgunit.readonly`
- `email`
- `profile`
- `openid`

### 4. Create OAuth 2.0 Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Choose **Web application**
4. Configure:
   - Name: Organization Inspector
   - Authorized JavaScript origins: 
     - `http://localhost:5173`
     - `http://localhost:3000`
     - Your production domain
   - Authorized redirect URIs: (not required for implicit flow)

### 5. Update Environment Variables

Copy the Client ID and add to your `.env` file:
```
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

### 6. Grant Admin Consent (Important!)

As a Google Workspace admin:
1. Go to [Google Admin Console](https://admin.google.com/)
2. Navigate to **Security** > **API controls** > **Domain-wide delegation**
3. Add your OAuth client ID with the required scopes

OR

1. When you first sign in with the app, you'll be prompted to grant permissions
2. As an admin, you can grant permissions for your entire organization

## Troubleshooting

### "403 Forbidden" Error
- Ensure Admin SDK API is enabled in your Google Cloud project
- Verify you have Google Workspace admin permissions
- Check that your domain allows third-party app access

### "Invalid Scope" Error
- Ensure all required scopes are added to your OAuth consent screen
- The consent screen must be published (or set to "Internal" for Workspace domains)

### "Access Blocked" Error
- Your organization may have restrictions on third-party apps
- Contact your Google Workspace super admin to allow the app

## Testing with Mock Data

While setting up OAuth, the app will automatically use mock data so you can test all features. Once OAuth is properly configured, it will seamlessly switch to real Google Workspace data.

## Security Notes

- The app only requests **read-only** access to directory data
- No data is stored permanently - only cached in browser memory
- All API calls are made directly from the browser to Google's APIs
- Tokens expire after 1 hour for security