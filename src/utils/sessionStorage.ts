// Session storage utilities for persisting user preferences and state

interface SessionState {
  viewMode: 'list' | 'grid' | 'hierarchy';
  expandedNodes: string[];
  selectedEmployeeId: string | null;
  zoomLevel: number;
  panPosition: { x: number; y: number };
  filters: {
    department: string;
    source: string;
    searchTerm: string;
    showInactive: boolean;
    groupBy: string;
  };
  treeSettings: {
    showButtonLabels: boolean;
    autoExpand: boolean;
    editMode: boolean;
  };
  lastUpdated: string;
}

const STORAGE_KEY = 'org-inspector-session';
const COOKIE_NAME = 'org_inspector_prefs';

// Cookie utilities
export const setCookie = (name: string, value: string, days: number = 30) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
};

export const getCookie = (name: string): string | null => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

export const deleteCookie = (name: string) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};

// Session state management
export const saveSessionState = (state: Partial<SessionState>) => {
  try {
    // Get existing state
    const existingState = getSessionState();
    
    // Merge with new state
    const newState: SessionState = {
      ...existingState,
      ...state,
      lastUpdated: new Date().toISOString()
    };
    
    // Save to localStorage for detailed state
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    
    // Save critical preferences to cookie for cross-session persistence
    const cookieData = {
      viewMode: newState.viewMode,
      showInactive: newState.showInactive,
      showButtonLabels: newState.treeSettings?.showButtonLabels,
      autoExpand: newState.treeSettings?.autoExpand,
      department: newState.filters?.department,
      groupBy: newState.filters?.groupBy
    };
    
    setCookie(COOKIE_NAME, JSON.stringify(cookieData), 30);
    
    console.log('Session state saved:', newState);
    return newState;
  } catch (error) {
    console.error('Failed to save session state:', error);
    return null;
  }
};

export const getSessionState = (): SessionState => {
  try {
    // First try to get from localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Check if data is not too old (24 hours)
      const lastUpdated = new Date(parsed.lastUpdated);
      const now = new Date();
      const hoursDiff = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60);
      
      if (hoursDiff < 24) {
        return parsed;
      }
    }
    
    // Fallback to cookie data for basic preferences
    const cookieData = getCookie(COOKIE_NAME);
    if (cookieData) {
      try {
        const parsed = JSON.parse(cookieData);
        return {
          viewMode: parsed.viewMode || 'list',
          expandedNodes: [],
          selectedEmployeeId: null,
          zoomLevel: 1,
          panPosition: { x: 0, y: 0 },
          filters: {
            department: parsed.department || '',
            source: '',
            searchTerm: '',
            showInactive: parsed.showInactive || false,
            groupBy: parsed.groupBy || 'none'
          },
          treeSettings: {
            showButtonLabels: parsed.showButtonLabels !== false,
            autoExpand: parsed.autoExpand !== false,
            editMode: false
          },
          lastUpdated: new Date().toISOString()
        };
      } catch {
        // Invalid cookie data
      }
    }
    
    // Return defaults
    return getDefaultState();
  } catch (error) {
    console.error('Failed to get session state:', error);
    return getDefaultState();
  }
};

export const getDefaultState = (): SessionState => ({
  viewMode: 'hierarchy',
  expandedNodes: [],
  selectedEmployeeId: null,
  zoomLevel: 1,
  panPosition: { x: 0, y: 0 },
  filters: {
    department: '',
    source: '',
    searchTerm: '',
    showInactive: false,
    groupBy: 'none'
  },
  treeSettings: {
    showButtonLabels: true,
    autoExpand: true,
    editMode: false
  },
  lastUpdated: new Date().toISOString()
});

export const clearSessionState = () => {
  localStorage.removeItem(STORAGE_KEY);
  deleteCookie(COOKIE_NAME);
};

// Specific state updates
export const updateExpandedNodes = (nodes: string[]) => {
  saveSessionState({ expandedNodes: nodes });
};

export const updateSelectedEmployee = (employeeId: string | null) => {
  saveSessionState({ selectedEmployeeId: employeeId });
};

export const updateViewMode = (mode: 'list' | 'grid' | 'hierarchy') => {
  saveSessionState({ viewMode: mode });
};

export const updateFilters = (filters: Partial<SessionState['filters']>) => {
  const currentState = getSessionState();
  saveSessionState({
    filters: {
      ...currentState.filters,
      ...filters
    }
  });
};

export const updateTreeSettings = (settings: Partial<SessionState['treeSettings']>) => {
  const currentState = getSessionState();
  saveSessionState({
    treeSettings: {
      ...currentState.treeSettings,
      ...settings
    }
  });
};

export const updateZoomAndPan = (zoomLevel: number, panPosition: { x: number; y: number }) => {
  saveSessionState({ zoomLevel, panPosition });
};