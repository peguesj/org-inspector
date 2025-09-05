// Smart hierarchy fixing utilities to automatically assign managers

interface DepartmentInfo {
  name: string;
  employees: any[];
  seniorMost: any;
  levels: Map<string, any[]>;
}

// Common role hierarchies
const roleHierarchy = [
  // C-Suite
  ['CEO', 'Chief Executive Officer', 'President'],
  ['CTO', 'Chief Technology Officer', 'Chief Technical Officer'],
  ['CFO', 'Chief Financial Officer'],
  ['COO', 'Chief Operating Officer'],
  ['CMO', 'Chief Marketing Officer'],
  ['CPO', 'Chief Product Officer'],
  ['CHRO', 'Chief Human Resources Officer'],
  
  // VPs
  ['EVP', 'Executive Vice President'],
  ['SVP', 'Senior Vice President'],
  ['VP', 'Vice President'],
  ['AVP', 'Associate Vice President', 'Assistant Vice President'],
  
  // Directors
  ['Senior Director', 'Sr Director'],
  ['Director'],
  ['Associate Director', 'Assistant Director'],
  
  // Managers
  ['Senior Manager', 'Sr Manager'],
  ['Manager', 'Engineering Manager', 'Product Manager', 'Project Manager'],
  ['Associate Manager', 'Assistant Manager'],
  ['Team Lead', 'Lead', 'Technical Lead', 'Tech Lead'],
  
  // Individual Contributors
  ['Principal', 'Principal Engineer', 'Principal Designer'],
  ['Staff', 'Staff Engineer', 'Staff Designer'],
  ['Senior', 'Senior Engineer', 'Senior Designer', 'Sr Engineer'],
  ['Mid', 'Engineer', 'Designer', 'Developer', 'Analyst'],
  ['Junior', 'Jr', 'Associate', 'Entry Level']
];

export const getRoleLevel = (role: string): number => {
  const normalizedRole = role.toLowerCase();
  
  for (let level = 0; level < roleHierarchy.length; level++) {
    for (const title of roleHierarchy[level]) {
      if (normalizedRole.includes(title.toLowerCase())) {
        return level;
      }
    }
  }
  
  // Default to lowest level if not found
  return roleHierarchy.length;
};

export const findDepartmentHead = (employees: any[], department: string): any | null => {
  const deptEmployees = employees.filter(e => 
    e.department?.toLowerCase() === department.toLowerCase() && 
    e.isActive !== false
  );
  
  if (deptEmployees.length === 0) return null;
  
  // Sort by role hierarchy
  deptEmployees.sort((a, b) => {
    const levelA = getRoleLevel(a.role || '');
    const levelB = getRoleLevel(b.role || '');
    return levelA - levelB;
  });
  
  // Return the highest ranking person
  return deptEmployees[0];
};

export const analyzeDepartments = (employees: any[]): Map<string, DepartmentInfo> => {
  const departments = new Map<string, DepartmentInfo>();
  
  employees.forEach(emp => {
    const dept = emp.department || 'Unknown';
    
    if (!departments.has(dept)) {
      departments.set(dept, {
        name: dept,
        employees: [],
        seniorMost: null,
        levels: new Map()
      });
    }
    
    const deptInfo = departments.get(dept)!;
    deptInfo.employees.push(emp);
    
    // Group by role level
    const level = getRoleLevel(emp.role || '');
    const levelKey = `level_${level}`;
    
    if (!deptInfo.levels.has(levelKey)) {
      deptInfo.levels.set(levelKey, []);
    }
    deptInfo.levels.get(levelKey)!.push(emp);
  });
  
  // Find senior-most person in each department
  departments.forEach(deptInfo => {
    deptInfo.seniorMost = findDepartmentHead(deptInfo.employees, deptInfo.name);
  });
  
  return departments;
};

export const suggestManagers = (employees: any[]): Map<string, string> => {
  const suggestions = new Map<string, string>();
  const departments = analyzeDepartments(employees);
  
  console.log('🔧 Analyzing hierarchy to suggest managers...');
  
  employees.forEach(emp => {
    // Skip if already has a manager
    if (emp.managerId) return;
    
    const dept = emp.department || 'Unknown';
    const deptInfo = departments.get(dept);
    
    if (!deptInfo) return;
    
    const empLevel = getRoleLevel(emp.role || '');
    
    // Find potential manager (someone one level up in same department)
    let potentialManager = null;
    
    // Look for someone in the level above
    for (let level = empLevel - 1; level >= 0; level--) {
      const levelKey = `level_${level}`;
      const candidates = deptInfo.levels.get(levelKey) || [];
      
      // Filter out self and find the best candidate
      const validCandidates = candidates.filter(c => c.id !== emp.id);
      
      if (validCandidates.length > 0) {
        // Prefer someone with direct reports already
        potentialManager = validCandidates.find(c => 
          employees.some(e => e.managerId === c.id || e.managerId === c.email)
        ) || validCandidates[0];
        break;
      }
    }
    
    // If no one found in department, try to find cross-department manager for executives
    if (!potentialManager && empLevel <= 3) {
      // Look for C-suite or higher level across all departments
      const allHighLevel = employees.filter(e => 
        getRoleLevel(e.role || '') < empLevel && 
        e.id !== emp.id
      );
      
      if (allHighLevel.length > 0) {
        potentialManager = allHighLevel[0];
      }
    }
    
    if (potentialManager) {
      suggestions.set(emp.id, potentialManager.id);
      console.log(`  Suggested: ${emp.firstName} ${emp.lastName} (${emp.role}) → ${potentialManager.firstName} ${potentialManager.lastName} (${potentialManager.role})`);
    }
  });
  
  console.log(`  Total suggestions: ${suggestions.size}`);
  
  return suggestions;
};

export const applyManagerSuggestions = (
  employees: any[], 
  autoApply: boolean = false
): { suggestions: Map<string, string>, applied: number } => {
  const suggestions = suggestManagers(employees);
  let applied = 0;
  
  if (autoApply) {
    employees.forEach(emp => {
      const suggestedManagerId = suggestions.get(emp.id);
      if (suggestedManagerId && !emp.managerId) {
        emp.managerId = suggestedManagerId;
        applied++;
      }
    });
    
    console.log(`✅ Applied ${applied} manager suggestions`);
  }
  
  return { suggestions, applied };
};

export const identifyOrphanedTeams = (employees: any[]): any[][] => {
  const orphanedTeams: any[][] = [];
  const visited = new Set<string>();
  
  employees.forEach(emp => {
    if (visited.has(emp.id) || emp.managerId) return;
    
    // Find all employees in the same department without managers
    const team = employees.filter(e => 
      !e.managerId && 
      e.department === emp.department &&
      !visited.has(e.id)
    );
    
    if (team.length > 1) {
      team.forEach(t => visited.add(t.id));
      orphanedTeams.push(team);
    }
  });
  
  return orphanedTeams;
};

// Fix circular references
export const detectAndFixCircularReferences = (employees: any[]): number => {
  let fixed = 0;
  
  const findChain = (empId: string, visited: Set<string>): boolean => {
    if (visited.has(empId)) return true;
    visited.add(empId);
    
    const emp = employees.find(e => e.id === empId);
    if (!emp || !emp.managerId) return false;
    
    const managerId = emp.managerId.includes('@') 
      ? employees.find(m => m.email === emp.managerId)?.id 
      : emp.managerId;
    
    if (!managerId) return false;
    
    return findChain(managerId, visited);
  };
  
  employees.forEach(emp => {
    if (emp.managerId && findChain(emp.id, new Set())) {
      console.warn(`Circular reference detected for ${emp.firstName} ${emp.lastName}, removing manager`);
      emp.managerId = null;
      fixed++;
    }
  });
  
  return fixed;
};