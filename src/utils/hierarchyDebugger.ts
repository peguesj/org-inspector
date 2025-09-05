// Hierarchy debugging utilities to help diagnose org chart issues

export interface HierarchyDebugInfo {
  totalEmployees: number;
  rootNodes: number;
  orphanedNodes: number;
  maxDepth: number;
  averageChildren: number;
  managerlessEmployees: string[];
  selfReferences: string[];
  circularReferences: string[];
  duplicateIds: string[];
  missingManagers: string[];
}

export const analyzeHierarchy = (employees: any[]): HierarchyDebugInfo => {
  const info: HierarchyDebugInfo = {
    totalEmployees: employees.length,
    rootNodes: 0,
    orphanedNodes: 0,
    maxDepth: 0,
    averageChildren: 0,
    managerlessEmployees: [],
    selfReferences: [],
    circularReferences: [],
    duplicateIds: [],
    missingManagers: []
  };
  
  // Check for duplicate IDs
  const idCounts = new Map<string, number>();
  employees.forEach(emp => {
    const count = idCounts.get(emp.id) || 0;
    idCounts.set(emp.id, count + 1);
  });
  idCounts.forEach((count, id) => {
    if (count > 1) {
      info.duplicateIds.push(id);
    }
  });
  
  // Build lookup maps
  const employeeMap = new Map<string, any>();
  const emailToIdMap = new Map<string, string>();
  
  employees.forEach(emp => {
    employeeMap.set(emp.id, emp);
    if (emp.email) {
      emailToIdMap.set(emp.email, emp.id);
    }
  });
  
  // Analyze manager relationships
  employees.forEach(emp => {
    if (!emp.managerId) {
      info.rootNodes++;
      info.managerlessEmployees.push(`${emp.firstName} ${emp.lastName} (${emp.email})`);
    } else {
      // Check for self-reference
      if (emp.managerId === emp.id || emp.managerId === emp.email) {
        info.selfReferences.push(`${emp.firstName} ${emp.lastName} reports to self`);
      }
      
      // Check if manager exists
      let managerId = emp.managerId;
      if (managerId.includes('@')) {
        managerId = emailToIdMap.get(managerId) || managerId;
      }
      
      if (!employeeMap.has(managerId)) {
        info.missingManagers.push(`${emp.firstName} ${emp.lastName} has unknown manager: ${emp.managerId}`);
        info.orphanedNodes++;
      }
    }
  });
  
  // Check for circular references
  const checkCircular = (empId: string, visited: Set<string>): boolean => {
    if (visited.has(empId)) {
      return true;
    }
    visited.add(empId);
    
    const emp = employeeMap.get(empId);
    if (!emp || !emp.managerId) {
      return false;
    }
    
    let managerId = emp.managerId;
    if (managerId.includes('@')) {
      managerId = emailToIdMap.get(managerId) || managerId;
    }
    
    return checkCircular(managerId, visited);
  };
  
  employees.forEach(emp => {
    if (checkCircular(emp.id, new Set())) {
      info.circularReferences.push(`${emp.firstName} ${emp.lastName} is in a circular reporting chain`);
    }
  });
  
  // Calculate max depth
  const calculateDepth = (empId: string, depth: number = 0): number => {
    const emp = employeeMap.get(empId);
    if (!emp || !emp.managerId) {
      return depth;
    }
    
    let managerId = emp.managerId;
    if (managerId.includes('@')) {
      managerId = emailToIdMap.get(managerId) || managerId;
    }
    
    if (!employeeMap.has(managerId)) {
      return depth;
    }
    
    return calculateDepth(managerId, depth + 1);
  };
  
  employees.forEach(emp => {
    const depth = calculateDepth(emp.id);
    if (depth > info.maxDepth) {
      info.maxDepth = depth;
    }
  });
  
  // Calculate average children
  const childCounts: number[] = [];
  employees.forEach(emp => {
    const children = employees.filter(e => {
      const managerId = e.managerId?.includes('@') 
        ? emailToIdMap.get(e.managerId) 
        : e.managerId;
      return managerId === emp.id || e.managerId === emp.email;
    });
    if (children.length > 0) {
      childCounts.push(children.length);
    }
  });
  
  if (childCounts.length > 0) {
    info.averageChildren = childCounts.reduce((a, b) => a + b, 0) / childCounts.length;
  }
  
  return info;
};

export const printHierarchyDebug = (employees: any[]) => {
  const info = analyzeHierarchy(employees);
  
  console.group('🔍 Hierarchy Analysis');
  console.log('📊 Overview:');
  console.log(`  Total Employees: ${info.totalEmployees}`);
  console.log(`  Root Nodes: ${info.rootNodes}`);
  console.log(`  Orphaned Nodes: ${info.orphanedNodes}`);
  console.log(`  Max Depth: ${info.maxDepth}`);
  console.log(`  Average Children: ${info.averageChildren.toFixed(2)}`);
  
  if (info.duplicateIds.length > 0) {
    console.warn('⚠️ Duplicate IDs found:', info.duplicateIds);
  }
  
  if (info.selfReferences.length > 0) {
    console.warn('⚠️ Self-references found:', info.selfReferences);
  }
  
  if (info.circularReferences.length > 0) {
    console.error('❌ Circular references found:', info.circularReferences);
  }
  
  if (info.missingManagers.length > 0) {
    console.warn('⚠️ Missing managers:', info.missingManagers);
  }
  
  console.log('\n📋 Employees without managers (potential roots):');
  info.managerlessEmployees.forEach(emp => console.log(`  - ${emp}`));
  
  // Print a sample of the hierarchy
  console.log('\n🌳 Sample Hierarchy Structure:');
  const printTree = (empId: string, depth: number = 0, visited: Set<string> = new Set()) => {
    if (visited.has(empId) || depth > 5) return;
    visited.add(empId);
    
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    
    const indent = '  '.repeat(depth);
    console.log(`${indent}${depth > 0 ? '└─ ' : ''}${emp.firstName} ${emp.lastName} (${emp.role})`);
    
    const children = employees.filter(e => {
      const managerId = e.managerId?.includes('@') 
        ? employees.find(m => m.email === e.managerId)?.id
        : e.managerId;
      return managerId === empId;
    });
    
    children.forEach(child => printTree(child.id, depth + 1, visited));
  };
  
  // Print trees for root nodes
  const roots = employees.filter(e => !e.managerId);
  roots.slice(0, 3).forEach(root => {
    printTree(root.id);
  });
  
  console.groupEnd();
  
  return info;
};

export const validateEmployeeData = (employees: any[]): string[] => {
  const errors: string[] = [];
  
  employees.forEach((emp, index) => {
    if (!emp.id) {
      errors.push(`Employee at index ${index} has no ID`);
    }
    if (!emp.email) {
      errors.push(`Employee ${emp.firstName} ${emp.lastName} has no email`);
    }
    if (!emp.firstName && !emp.lastName) {
      errors.push(`Employee ${emp.id} has no name`);
    }
  });
  
  return errors;
};