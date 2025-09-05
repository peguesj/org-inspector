# Organization Inspector

A modern web application for visualizing and managing organization structure with Google Workspace integration.

## ✨ Features

### Core Functionality
- **Google Workspace OAuth Integration**: Secure authentication with Google OAuth 2.0
- **Real-time Organization Data**: Fetch and display employee hierarchy from Google Workspace with Admin SDK API
- **Multiple View Modes**: 
  - **List View**: Traditional expandable card-based hierarchy
  - **Grid View**: Card-based grid layout with customizable sizes
  - **Tree View**: D3.js-powered interactive organization chart
- **Demo Mode**: Try the application with sample data without authentication

### Visualization Features
- **Interactive D3.js Hierarchy View**: 
  - Zoom and pan controls (scroll to zoom, drag to pan)
  - Auto-expand to current user's position with OU path display
  - Expand/collapse all nodes
  - Fullscreen mode
  - Export as SVG
  - Admin user highlighting
  - Organizational Unit (OU) hierarchy support
- **Grid View Features**:
  - Responsive card grid layout
  - Three card sizes: Compact, Default, and Expanded
  - Group by Department, Organizational Unit, or Location
  - Visual grouping with folder indicators
- **Search Highlighting**: Visual highlighting of search results across all views
- **Department & Source Filtering**: Filter by department and data source
- **Bulk Operations**: Edit mode with checkbox selection for batch updates

### Data Management
- **Employee Management**: Add, edit, and view detailed employee information
- **Bulk Manager Updates**: Select multiple employees and change their manager at once
- **Export Functionality**: Export organization data as JSON
- **Multi-source Integration**: Support for Google Workspace, Slack, Jamf, and Workday
- **Field Mapping**: Configure how external data sources map to your schema
- **Connector Management**: Dedicated pages for managing data connectors

### User Experience
- **Auto-expand Navigation**: Automatically expands org chart to show your position
- **Sticky Headers**: Keep controls visible while scrolling
- **Pagination**: Efficient browsing of large employee lists
- **Responsive Design**: Built with React, TypeScript, and Tailwind CSS
- **Real-time Notifications**: Toast notifications for all actions
- **Inactive Employee Toggle**: Show/hide inactive employees
- **Settings Page**: Customize default views, sync frequency, and notifications

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Google OAuth (Optional for Demo Mode)

To use real Google Workspace data:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Admin SDK API**
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:5173`
   - Authorized redirect URIs: `http://localhost:5173`
5. Copy `.env.example` to `.env` and add your Client ID:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

### 3. Start Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## 📖 Usage

### Demo Mode
Click "Try Demo Mode" on the login page to explore the application with sample data. No authentication required.

### Google Workspace Mode
1. Sign in with your Google Workspace account
2. Grant necessary permissions (read/write access to organization data)
3. View and manage your organization structure

**Note**: You need Google Workspace admin permissions to access organization data.

### View Modes

#### List View
- Traditional card-based hierarchy display
- Expandable/collapsible nodes
- Three card sizes: Compact, Default, Expanded
- Click on cards to view employee details
- Edit mode for bulk operations

#### Grid View
- Card-based grid layout
- **Grouping Options**:
  - No Grouping (flat display)
  - Group by Department
  - Group by Organizational Unit
  - Group by Location
- **Card Sizes**:
  - Compact: 6 columns (minimal info)
  - Default: 5 columns (balanced info)
  - Expanded: 4 columns (detailed info)
- Checkbox selection in edit mode

#### Tree View (D3.js Hierarchy)
- Interactive organization chart
- **Controls**:
  - 🔍 Zoom In/Out buttons or mouse scroll
  - 🏠 Reset view to center
  - ⬇️ Expand all nodes
  - ➡️ Collapse all nodes
  - 🖥️ Toggle fullscreen mode
  - 💾 Export as SVG
- **Visual Indicators**:
  - Blue highlight: Current user
  - Pink highlight: Admin users
  - Yellow highlight: Search results
  - OU path breadcrumb at top
- **Features**:
  - Auto-expands to show current user's position
  - Displays organizational unit hierarchy
  - Direct reports count badges
  - Manager relationships visualization
  - Click nodes to view details

### Bulk Operations
1. Enable Edit Mode (available in List and Grid views)
2. Select employees using checkboxes
3. Choose bulk action (e.g., Change Manager)
4. Apply changes to all selected employees

### Data Connectors
Navigate to the Connectors page to:
- View status of all data sources
- Configure sync frequencies
- Map external fields to directory schema
- Trigger manual syncs
- View sync statistics and errors

## 🏗️ Project Structure

```
src/
├── components/
│   ├── OrgChartEditor.tsx    # Main org chart component with all views
│   ├── HierarchyView.tsx     # D3.js tree visualization
│   ├── Login.tsx              # Login page with OAuth
│   └── ProtectedRoute.tsx    # Route protection wrapper
├── contexts/
│   └── AuthContext.tsx       # Authentication state management
├── data/
│   └── mockData.ts          # Sample data for demo mode
├── pages/
│   ├── Dashboard.tsx         # Main dashboard for authenticated users
│   ├── Demo.tsx              # Demo mode page
│   ├── Settings.tsx          # User preferences and configuration
│   └── Connectors.tsx        # Data source management
├── services/
│   ├── googleWorkspace.ts   # Google Workspace API integration
│   ├── connectors.ts        # External data source connectors
│   └── syncService.ts       # Data synchronization orchestration
└── App.tsx                   # Main application with routing
```

## 🛠️ Technologies

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **D3.js** for tree visualization
- **React Router** for navigation
- **Google OAuth 2.0** for authentication
- **Lucide React** for icons
- **Axios** for API requests
- **Google Admin SDK** for directory management

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## 🔒 Security Considerations

- OAuth tokens are stored in localStorage with expiration
- Support for read/write operations with Admin SDK
- No sensitive data is cached permanently
- Demo mode uses only mock data
- All API calls use HTTPS
- Scoped permissions for Google Workspace access

## 🌐 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🔑 Required Google Workspace Permissions

For full functionality, ensure your Google Cloud project has:
- Admin SDK API enabled
- Proper OAuth 2.0 scopes:
  - `https://www.googleapis.com/auth/admin.directory.user` (read/write users)
  - `https://www.googleapis.com/auth/admin.directory.orgunit` (read org units)
  - `email` and `profile` (basic user info)

## 📄 License

MIT