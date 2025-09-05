import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { printHierarchyDebug } from '../utils/hierarchyDebugger';
import { 
  getSessionState, 
  updateExpandedNodes,
  updateZoomAndPan,
  updateTreeSettings 
} from '../utils/sessionStorage';
import { getDepartmentTheme, getNodeColorByHierarchy } from '../utils/departmentColors';
import ArrangeMenu, { ArrangeOptions } from './ArrangeMenu';
import ManagerFixerModal from './ManagerFixerModal';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Minimize2, 
  Download,
  Home,
  ChevronDown,
  ChevronRight,
  User,
  Maximize,
  Move,
  Edit,
  Building2,
  GitBranch,
  LayoutGrid,
  Wand2
} from 'lucide-react';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  email: string;
  department: string;
  profilePhoto?: string;
  managerId: string | null;
  children?: Employee[];
  isActive?: boolean;
  source?: string;
  orgUnitPath?: string;
  isAdmin?: boolean;
  isDelegatedAdmin?: boolean;
}

interface HierarchyViewProps {
  employees: Employee[];
  currentUserEmail?: string;
  searchTerm?: string;
  onEmployeeClick?: (employee: Employee) => void;
}

const HierarchyView: React.FC<HierarchyViewProps> = ({ 
  employees, 
  currentUserEmail,
  searchTerm = '',
  onEmployeeClick 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<any>(null);
  const zoomRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [transform, setTransform] = useState({ k: 1, x: 0, y: 0 });
  // Load saved state
  const savedState = getSessionState();
  
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(savedState.expandedNodes));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragSource, setDragSource] = useState<any>(null);
  const [nodePositions, setNodePositions] = useState<Map<string, {x: number, y: number}>>(new Map());
  const [showButtonLabels, setShowButtonLabels] = useState(savedState.treeSettings.showButtonLabels);
  const [showArrangeMenu, setShowArrangeMenu] = useState(false);
  const [showManagerFixer, setShowManagerFixer] = useState(false);
  const [arrangeOptions, setArrangeOptions] = useState<ArrangeOptions>({
    spacing: 'comfortable',
    sortBy: 'hierarchy',
    alignment: 'center',
    viewMode: 'full',
    showLabels: true,
    groupBy: 'none'
  });

  // Build hierarchy from flat employee list with OU support
  const buildHierarchy = useCallback(() => {
    console.log('🏗️ Building hierarchy from', employees.length, 'employees');
    
    // Debug the input data
    if (employees.length > 0) {
      printHierarchyDebug(employees);
    }
    
    // Create a map of employees with children arrays
    const employeeMap = new Map<string, Employee & { children: Employee[] }>();
    const emailToIdMap = new Map<string, string>();
    const roots: Employee[] = [];
    const ouStructure = new Map<string, Set<string>>();
    
    // First pass: create employee nodes with children arrays
    employees.forEach(emp => {
      const empWithChildren = { ...emp, children: [] };
      // Store by ID only to avoid duplicate references
      employeeMap.set(emp.id, empWithChildren);
      // Create email to ID mapping for manager lookups
      if (emp.email) {
        emailToIdMap.set(emp.email, emp.id);
      }
      
      // Build OU structure
      if (emp.orgUnitPath && emp.orgUnitPath !== '/') {
        const parts = emp.orgUnitPath.split('/').filter(p => p);
        let currentPath = '';
        parts.forEach((part, index) => {
          const parentPath = currentPath;
          currentPath = currentPath + '/' + part;
          if (!ouStructure.has(currentPath)) {
            ouStructure.set(currentPath, new Set());
          }
          if (parentPath) {
            if (!ouStructure.has(parentPath)) {
              ouStructure.set(parentPath, new Set());
            }
            ouStructure.get(parentPath)!.add(currentPath);
          }
        });
      }
    });
    
    console.log('Org units structure:', Array.from(ouStructure.keys()));
    
    // Second pass: build hierarchy based on manager relationships
    employees.forEach(emp => {
      const currentEmployee = employeeMap.get(emp.id)!;
      
      if (emp.managerId) {
        let managerId: string | undefined;
        
        // Check if managerId is an email address
        if (emp.managerId.includes('@')) {
          // It's an email, convert to ID
          managerId = emailToIdMap.get(emp.managerId);
          console.log(`  Manager email ${emp.managerId} → ID ${managerId}`);
        } else {
          // It's already an ID
          managerId = emp.managerId;
        }
        
        // Find the manager in our map
        const manager = managerId ? employeeMap.get(managerId) : null;
        
        if (manager && manager.id !== emp.id) {
          // Avoid self-references and add as child to manager
          if (!manager.children.find(c => c.id === emp.id)) {
            manager.children.push(currentEmployee);
            console.log(`  ✓ ${emp.firstName} ${emp.lastName} → child of ${manager.firstName} ${manager.lastName}`);
          }
        } else {
          // If no manager found or self-reference, this is a root
          roots.push(currentEmployee);
          console.log(`  ⚠️ No manager found for ${emp.firstName} ${emp.lastName} (managerId: ${emp.managerId}), adding as root`);
        }
      } else {
        // No manager ID means this is a root
        roots.push(currentEmployee);
        console.log(`  ℹ️ ${emp.firstName} ${emp.lastName} has no manager, adding as root`);
      }
    });
    
    // Remove any duplicates from roots
    const uniqueRoots = Array.from(new Map(roots.map(r => [r.id, r])).values());
    
    console.log(`📊 Hierarchy Summary:`);
    console.log(`  - Total employees: ${employees.length}`);
    console.log(`  - Root nodes found: ${uniqueRoots.length}`);
    console.log(`  - Employees with managers: ${employees.length - uniqueRoots.length}`);
    
    // If everyone ended up as a root (no hierarchy found), there's a problem
    if (uniqueRoots.length === employees.length && employees.length > 1) {
      console.error('❌ PROBLEM: All employees are roots! No hierarchy detected.');
      console.log('Checking for common issues:');
      
      // Sample check of manager IDs
      const sampleEmps = employees.slice(0, 5);
      sampleEmps.forEach(emp => {
        console.log(`  ${emp.firstName} ${emp.lastName}:`);
        console.log(`    - ID: ${emp.id}`);
        console.log(`    - Email: ${emp.email}`);
        console.log(`    - ManagerId: ${emp.managerId}`);
        if (emp.managerId) {
          const managerExists = employees.find(e => e.id === emp.managerId || e.email === emp.managerId);
          console.log(`    - Manager found: ${managerExists ? 'Yes' : 'No'}`);
        }
      });
      
      // Reset and try to find actual top-level people
      const actualRoots: Employee[] = [];
      const childIds = new Set<string>();
      
      // Find all employees who are children of someone
      employeeMap.forEach(emp => {
        emp.children.forEach(child => childIds.add(child.id));
      });
      
      // Only keep as roots those who are not children of anyone
      uniqueRoots.forEach(emp => {
        if (!childIds.has(emp.id)) {
          actualRoots.push(emp);
        }
      });
      
      if (actualRoots.length > 0) {
        return actualRoots.length === 1 ? actualRoots[0] : {
          id: 'root',
          firstName: getOrgName(),
          lastName: '',
          role: 'Company Structure',
          email: '',
          department: 'All Departments',
          orgUnitPath: '/',
          children: actualRoots,
          managerId: null
        } as Employee;
      }
    }
    
    // Helper function to get org name
    const getOrgName = () => {
      if (currentUserEmail) {
        const domain = currentUserEmail.split('@')[1]?.split('.')[0];
        return domain ? domain.charAt(0).toUpperCase() + domain.slice(1) : 'Organization';
      }
      return 'Organization';
    };
    
    console.log('Hierarchy built with', uniqueRoots.length, 'root nodes');
    
    // Return the hierarchy
    if (uniqueRoots.length === 0) {
      console.log('No root nodes found');
      return null;
    } else if (uniqueRoots.length === 1) {
      console.log('✅ Single root found:', uniqueRoots[0].firstName, uniqueRoots[0].lastName);
      return uniqueRoots[0];
    } else {
      console.log('🌳 Multiple roots found, creating virtual company root');
      // Create virtual root for multiple roots with actual org name
      return {
        id: 'root',
        firstName: getOrgName(),
        lastName: '',
        role: 'Company Structure',
        email: '',
        department: 'All Departments',
        orgUnitPath: '/',
        children: uniqueRoots,
        managerId: null
      } as Employee;
    }
  }, [employees, currentUserEmail]);

  // Auto-expand to current user
  const autoExpandToUser = useCallback((root: any, userEmail: string) => {
    const expanded = new Set<string>();
    
    const findPath = (node: any): boolean => {
      if (node.email === userEmail) {
        return true;
      }
      
      if (node.children) {
        for (const child of node.children) {
          if (findPath(child)) {
            expanded.add(node.id);
            return true;
          }
        }
      }
      
      return false;
    };
    
    findPath(root);
    setExpandedNodes(expanded);
  }, []);

  // Initialize expanded nodes and auto-expand to current user
  useEffect(() => {
    if (employees.length === 0) return;
    
    const root = buildHierarchy();
    if (!root) return;
    
    // Auto-expand to current user if provided
    if (currentUserEmail) {
      const expanded = new Set<string>();
      
      const findUserPath = (node: any): boolean => {
        if (node.email === currentUserEmail) {
          return true;
        }
        
        if (node.children) {
          for (const child of node.children) {
            if (findUserPath(child)) {
              expanded.add(node.id || node.email);
              return true;
            }
          }
        }
        
        return false;
      };
      
      findUserPath(root);
      
      // Also expand first level for context
      if (root.children) {
        root.children.forEach((child: any) => {
          expanded.add(child.id || child.email);
        });
      }
      
      setExpandedNodes(expanded);
    } else {
      // Expand first two levels by default
      const defaultExpanded = new Set<string>();
      const addNodes = (node: any, depth: number) => {
        if (depth < 2) {
          defaultExpanded.add(node.id || node.email);
          if (node.children) {
            node.children.forEach((child: any) => addNodes(child, depth + 1));
          }
        }
      };
      
      addNodes(root, 0);
      setExpandedNodes(defaultExpanded);
    }
  }, [employees, currentUserEmail]); // Run when employees or currentUserEmail changes

  // Render the D3 tree
  useEffect(() => {
    console.log('HierarchyView render - employees:', employees.length, 'expanded nodes:', expandedNodes.size);
    if (!svgRef.current || employees.length === 0) {
      console.log('Skipping render - no svg or employees');
      return;
    }

    const root = buildHierarchy();
    if (!root) return;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    // Get dimensions
    const containerWidth = svgRef.current.clientWidth || 1200;
    const containerHeight = svgRef.current.clientHeight || 800;
    setDimensions({ width: containerWidth, height: containerHeight });

    // Create hierarchy
    const hierarchyRoot = d3.hierarchy(root);

    // Apply spacing multiplier based on arrange options
    const spacingMultiplier = {
      tight: 0.8,
      comfortable: 1,
      spacious: 1.5
    }[arrangeOptions.spacing];

    // Create tree layout with arrange options
    const treeLayout = d3.tree<Employee>()
      .size([containerWidth * 2 * spacingMultiplier, containerHeight - 200])
      .separation((a, b) => {
        // Apply separation based on grouping
        if (arrangeOptions.groupBy === 'department') {
          const sameDept = (a.data as any).department === (b.data as any).department;
          return sameDept ? 1 * spacingMultiplier : 2 * spacingMultiplier;
        } else if (arrangeOptions.groupBy === 'level') {
          return a.depth === b.depth ? 1 * spacingMultiplier : 1.5 * spacingMultiplier;
        }
        return (a.parent === b.parent ? 1 : 1.5) * spacingMultiplier;
      });

    // Apply layout
    treeLayout(hierarchyRoot as any);

    // Create SVG groups
    const svg = d3.select(svgRef.current);
    
    const g = svg.append('g')
      .attr('transform', `translate(${containerWidth / 2},100)`);
    
    // Store references
    gRef.current = g;

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
        setTransform(event.transform);
      });

    zoomRef.current = zoom;
    svg.call(zoom);

    // Filter nodes based on expanded state
    const visibleNodes: any[] = [];
    const visibleLinks: any[] = [];
    
    const isNodeVisible = (node: any): boolean => {
      if (!node.parent) return true; // Root is always visible
      if (!expandedNodes.has(node.parent.data.id)) return false;
      return isNodeVisible(node.parent);
    };
    
    hierarchyRoot.each((node: any) => {
      if (isNodeVisible(node)) {
        visibleNodes.push(node);
        if (node.parent) {
          visibleLinks.push({ source: node.parent, target: node });
        }
      }
    });

    // Draw links
    g.selectAll('.link')
      .data(visibleLinks)
      .join('path')
      .attr('class', 'link')
      .attr('fill', 'none')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 2)
      .attr('d', (d: any) => {
        return `M${d.source.x},${d.source.y}
                C${d.source.x},${(d.source.y + d.target.y) / 2}
                 ${d.target.x},${(d.source.y + d.target.y) / 2}
                 ${d.target.x},${d.target.y}`;
      });

    // Draw nodes - use visibleNodes which are already filtered
    const nodeGroups = g.selectAll('.node')
      .data(visibleNodes)
      .join('g')
      .attr('class', 'node')
      .attr('transform', (d: any) => {
        // Use stored position if available (for dragged nodes)
        const pos = nodePositions.get(d.data.id || d.data.email);
        if (pos && editMode) {
          return `translate(${pos.x},${pos.y})`;
        }
        return `translate(${d.x},${d.y})`;
      })
      .call(
        editMode
          ? d3.drag<any, any>()
              .on('start', function(event, d) {
                setIsDragging(true);
                setDragSource(d);
                d3.select(this).raise().classed('dragging', true);
              })
              .on('drag', function(event, d) {
                const newX = event.x;
                const newY = event.y;
                d3.select(this).attr('transform', `translate(${newX},${newY})`);
                
                // Update stored position
                const newPos = new Map(nodePositions);
                newPos.set(d.data.id || d.data.email, { x: newX, y: newY });
                setNodePositions(newPos);
              })
              .on('end', function(event, d) {
                setIsDragging(false);
                d3.select(this).classed('dragging', false);
                
                // Check if dropped on another node for manager assignment
                const dropTarget = d3.selectAll('.node').filter(function(targetD: any) {
                  if (targetD === d) return false;
                  const targetNode = d3.select(this);
                  const bbox = (targetNode.node() as any).getBBox();
                  const transform = targetNode.attr('transform');
                  const match = transform.match(/translate\(([^,]+),([^)]+)\)/);
                  if (!match) return false;
                  
                  const targetX = parseFloat(match[1]);
                  const targetY = parseFloat(match[2]);
                  
                  return Math.abs(event.x - targetX) < 50 && Math.abs(event.y - targetY) < 50;
                });
                
                if (!dropTarget.empty()) {
                  const targetData = dropTarget.datum() as any;
                  // Update manager relationship
                  if (onEmployeeClick) {
                    onEmployeeClick({
                      ...d.data,
                      action: 'updateManager',
                      newManagerId: targetData.data.email
                    });
                  }
                }
                
                setDragSource(null);
              }) as any
          : () => {}
      );

    // Add node backgrounds with department color coding
    const nodeWidth = arrangeOptions.viewMode === 'photo' ? 60 : arrangeOptions.viewMode === 'compact' ? 120 : 160;
    const nodeHeight = arrangeOptions.viewMode === 'photo' ? 60 : arrangeOptions.viewMode === 'compact' ? 40 : 60;
    
    nodeGroups.append('rect')
      .attr('x', -nodeWidth / 2)
      .attr('y', -nodeHeight / 2)
      .attr('width', nodeWidth)
      .attr('height', nodeHeight)
      .attr('rx', arrangeOptions.viewMode === 'photo' ? nodeHeight / 2 : 8)
      .attr('fill', (d: any) => {
        // Priority: search > current user > admin > department theme
        if (searchTerm && d.data.email.toLowerCase().includes(searchTerm.toLowerCase())) {
          return '#fef3c7'; // Yellow highlight for search
        }
        if (d.data.email === currentUserEmail) {
          return '#dbeafe'; // Blue highlight for current user
        }
        if (d.data.isAdmin) {
          return '#fce7f3'; // Pink highlight for admins
        }
        // Use department color theme
        const theme = getDepartmentTheme(d.data.department || 'Unknown');
        return theme.secondary;
      })
      .attr('stroke', (d: any) => {
        if (searchTerm && d.data.email.toLowerCase().includes(searchTerm.toLowerCase())) {
          return '#f59e0b';
        }
        if (d.data.email === currentUserEmail) {
          return '#3b82f6';
        }
        if (d.data.isAdmin) {
          return '#ec4899';
        }
        // Use department color theme
        const theme = getDepartmentTheme(d.data.department || 'Unknown');
        return theme.primary;
      })
      .attr('stroke-width', 2)
      .attr('cursor', editMode ? 'move' : 'pointer')
      .style('opacity', (d: any) => {
        // Make potential drop targets more visible when dragging
        if (isDragging && dragSource && d !== dragSource) {
          return 0.8;
        }
        return 1;
      })
      .on('click', (event, d: any) => {
        event.stopPropagation();
        if (!editMode && onEmployeeClick) {
          onEmployeeClick(d.data);
        }
      })
      .on('mouseover', function(event, d: any) {
        if (isDragging && dragSource && d !== dragSource) {
          d3.select(this)
            .attr('stroke-width', 4)
            .attr('stroke', '#10b981');
        }
      })
      .on('mouseout', function(event, d: any) {
        if (isDragging) {
          d3.select(this)
            .attr('stroke-width', 2)
            .attr('stroke', (d: any) => {
              if (searchTerm && d.data.email.toLowerCase().includes(searchTerm.toLowerCase())) {
                return '#f59e0b';
              }
              if (d.data.email === currentUserEmail) {
                return '#3b82f6';
              }
              if (d.data.isAdmin) {
                return '#ec4899';
              }
              return '#e2e8f0';
            });
        }
      });

    // Add expand/collapse button for nodes with children
    nodeGroups.filter((d: any) => d.children && d.children.length > 0)
      .append('circle')
      .attr('cx', 0)
      .attr('cy', 35)
      .attr('r', 8)
      .attr('fill', 'white')
      .attr('stroke', '#94a3b8')
      .attr('stroke-width', 2)
      .attr('cursor', 'pointer')
      .on('click', (event, d: any) => {
        event.stopPropagation();
        const nodeId = d.data.id;
        setExpandedNodes(prev => {
          const newExpanded = new Set(prev);
          if (newExpanded.has(nodeId)) {
            newExpanded.delete(nodeId);
          } else {
            newExpanded.add(nodeId);
          }
          return newExpanded;
        });
      });

    // Add expand/collapse icon
    nodeGroups.filter((d: any) => d.children && d.children.length > 0)
      .append('text')
      .attr('x', 0)
      .attr('y', 39)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#64748b')
      .attr('pointer-events', 'none')
      .text((d: any) => expandedNodes.has(d.data.id) ? '−' : '+');

    // Add profile photos or default icon based on view mode
    if (arrangeOptions.viewMode === 'photo' || arrangeOptions.viewMode === 'full') {
      nodeGroups.each(function(d: any) {
        const group = d3.select(this);
        const photoSize = arrangeOptions.viewMode === 'photo' ? 40 : 30;
        const photoX = arrangeOptions.viewMode === 'photo' ? 0 : -45;
        const photoY = arrangeOptions.viewMode === 'photo' ? 0 : 0;
        
        if (d.data.profilePhoto) {
          // Add clipping path for circular image
          const defs = group.append('defs');
          const clipId = `clip-${d.data.id}`;
          defs.append('clipPath')
            .attr('id', clipId)
            .append('circle')
            .attr('cx', photoX)
            .attr('cy', photoY)
            .attr('r', photoSize / 2);
          
          group.append('image')
            .attr('x', photoX - photoSize / 2)
            .attr('y', photoY - photoSize / 2)
            .attr('width', photoSize)
            .attr('height', photoSize)
            .attr('href', d.data.profilePhoto)
            .attr('clip-path', `url(#${clipId})`);
        } else {
          group.append('circle')
            .attr('cx', photoX)
            .attr('cy', photoY)
            .attr('r', photoSize / 2)
            .attr('fill', (d: any) => {
              const theme = getDepartmentTheme(d.data.department || 'Unknown');
              return theme.accent;
            })
            .attr('opacity', 0.2);
          
          group.append('text')
            .attr('x', photoX)
            .attr('y', photoY + 5)
            .attr('text-anchor', 'middle')
            .attr('font-size', arrangeOptions.viewMode === 'photo' ? '20px' : '18px')
            .attr('fill', (d: any) => {
              const theme = getDepartmentTheme(d.data.department || 'Unknown');
              return theme.accent;
            })
            .text('👤');
        }
      });
    }

    // Add text labels based on view mode
    if (arrangeOptions.showLabels && arrangeOptions.viewMode !== 'photo') {
      // Add employee name
      nodeGroups.append('text')
        .attr('x', arrangeOptions.viewMode === 'compact' ? 0 : 5)
        .attr('y', arrangeOptions.viewMode === 'compact' ? 0 : -5)
        .attr('text-anchor', 'middle')
        .attr('font-weight', 'bold')
        .attr('font-size', arrangeOptions.viewMode === 'compact' ? '11px' : '14px')
        .attr('fill', '#1e293b')
        .text((d: any) => {
          const name = `${d.data.firstName} ${d.data.lastName}`;
          const maxLength = arrangeOptions.viewMode === 'compact' ? 15 : 25;
          return name.length > maxLength ? name.substring(0, maxLength) + '...' : name;
        });

      // Add role and department for non-compact views
      if (arrangeOptions.viewMode === 'full') {
        nodeGroups.append('text')
          .attr('x', 5)
          .attr('y', 10)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('fill', '#64748b')
          .text((d: any) => {
            const role = d.data.role;
            return role.length > 20 ? role.substring(0, 20) + '...' : role;
          });

        // Add department with color coding
        nodeGroups.append('text')
          .attr('x', 5)
          .attr('y', 23)
          .attr('text-anchor', 'middle')
          .attr('font-size', '10px')
          .attr('fill', (d: any) => {
            const theme = getDepartmentTheme(d.data.department || 'Unknown');
            return theme.accent;
          })
          .attr('font-weight', '500')
          .text((d: any) => {
            if (d.data.orgUnitPath && d.data.orgUnitPath !== '/') {
              const parts = d.data.orgUnitPath.split('/').filter(Boolean);
              return parts.length > 0 ? parts[parts.length - 1] : d.data.department;
            }
            return d.data.department;
          });
      }
    } else if (arrangeOptions.viewMode === 'photo' && arrangeOptions.showLabels) {
      // Add name below photo for photo mode
      nodeGroups.append('text')
        .attr('x', 0)
        .attr('y', 40)
        .attr('text-anchor', 'middle')
        .attr('font-size', '10px')
        .attr('fill', '#1e293b')
        .text((d: any) => `${d.data.firstName} ${d.data.lastName}`);
    }

    // Add direct reports count
    nodeGroups.filter((d: any) => d.children)
      .append('text')
      .attr('x', 55)
      .attr('y', -15)
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text((d: any) => d.children.length);

    nodeGroups.filter((d: any) => d.children)
      .append('rect')
      .attr('x', 45)
      .attr('y', -25)
      .attr('width', 20)
      .attr('height', 16)
      .attr('rx', 8)
      .attr('fill', '#3b82f6')
      .lower();

    // Add admin badge
    nodeGroups.filter((d: any) => d.data.isAdmin)
      .append('text')
      .attr('x', -60)
      .attr('y', -15)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text('ADMIN');

    nodeGroups.filter((d: any) => d.data.isAdmin)
      .append('rect')
      .attr('x', -75)
      .attr('y', -25)
      .attr('width', 30)
      .attr('height', 14)
      .attr('rx', 7)
      .attr('fill', '#ec4899')
      .lower();

  }, [employees, expandedNodes, searchTerm, onEmployeeClick, arrangeOptions, editMode, nodePositions, currentUserEmail]);

  // Zoom controls
  const handleZoomIn = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(
      d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 1.3
    );
  };

  const handleZoomOut = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(
      d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 0.7
    );
  };

  const handleResetZoom = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(
      d3.zoom<SVGSVGElement, unknown>().transform as any,
      d3.zoomIdentity.translate(dimensions.width / 2, 100)
    );
  };

  // Auto-fit zoom to show all nodes
  const handleAutoFit = useCallback(() => {
    if (!svgRef.current || !gRef.current) return;
    
    const svg = d3.select(svgRef.current);
    const g = gRef.current;
    
    // Get the bounding box of all content
    const bounds = g.node().getBBox();
    const fullWidth = dimensions.width;
    const fullHeight = dimensions.height;
    const width = bounds.width;
    const height = bounds.height;
    const midX = bounds.x + width / 2;
    const midY = bounds.y + height / 2;
    
    // Calculate scale to fit
    const scale = 0.9 / Math.max(width / fullWidth, height / fullHeight);
    const translate = [fullWidth / 2 - scale * midX, fullHeight / 2 - scale * midY];
    
    // Apply transform
    svg.transition().duration(750).call(
      zoomRef.current.transform as any,
      d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
    );
  }, [dimensions]);

  // Arrange nodes to fit in current view
  const handleArrangeNodes = useCallback(() => {
    if (!svgRef.current || !gRef.current) return;
    
    const root = buildHierarchy();
    if (!root) return;
    
    // Create D3 hierarchy
    const hierarchyRoot = d3.hierarchy(root);
    
    // Calculate optimal size based on node count
    const nodeCount = hierarchyRoot.descendants().length;
    const optimalWidth = Math.max(dimensions.width, nodeCount * 200);
    const optimalHeight = Math.max(dimensions.height, hierarchyRoot.height * 150);
    
    // Create tree layout with dynamic sizing
    const treeLayout = d3.tree<Employee>()
      .size([optimalWidth, optimalHeight])
      .separation((a, b) => {
        // More space between nodes that aren't siblings
        return a.parent === b.parent ? 1 : 2;
      });
    
    // Apply the layout
    treeLayout(hierarchyRoot as any);
    
    // Clear and rebuild the visualization
    const g = d3.select(gRef.current);
    g.selectAll('*').remove();
    
    // Draw links
    const links = g.append('g')
      .attr('class', 'links')
      .selectAll('path')
      .data(hierarchyRoot.links())
      .enter().append('path')
      .attr('class', 'link')
      .attr('d', (d: any) => {
        return `M${d.source.x},${d.source.y}
                C${d.source.x},${(d.source.y + d.target.y) / 2}
                 ${d.target.x},${(d.source.y + d.target.y) / 2}
                 ${d.target.x},${d.target.y}`;
      })
      .attr('fill', 'none')
      .attr('stroke', '#cbd5e0')
      .attr('stroke-width', 2);
    
    // Draw nodes
    const nodes = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(hierarchyRoot.descendants())
      .enter().append('g')
      .attr('class', 'node')
      .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    
    // Add circles for nodes
    nodes.append('circle')
      .attr('r', 30)
      .attr('fill', (d: any) => {
        if (d.data.email === currentUserEmail) return '#dbeafe';
        if (d.data.isAdmin) return '#fee2e2';
        return '#f3f4f6';
      })
      .attr('stroke', (d: any) => {
        if (d.data.email === currentUserEmail) return '#3b82f6';
        if (d.data.isAdmin) return '#ef4444';
        return '#9ca3af';
      })
      .attr('stroke-width', 2);
    
    // Add text labels
    nodes.append('text')
      .attr('dy', '.35em')
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#374151')
      .text((d: any) => `${d.data.firstName} ${d.data.lastName}`.trim() || 'Unknown');
    
    // Add role text below name
    nodes.append('text')
      .attr('dy', '1.5em')
      .attr('text-anchor', 'middle')
      .attr('font-size', '10px')
      .attr('fill', '#6b7280')
      .text((d: any) => d.data.role || '');
    
    // Make nodes interactive
    nodes
      .style('cursor', 'pointer')
      .on('click', (event, d: any) => {
        if (onEmployeeClick) {
          onEmployeeClick(d.data);
        }
      });
    
    // Auto-fit after arranging
    setTimeout(handleAutoFit, 100);
  }, [dimensions, buildHierarchy, handleAutoFit, currentUserEmail, onEmployeeClick]);

  const handleExpandAll = useCallback(() => {
    const root = buildHierarchy();
    if (!root) return;
    
    const getAllNodeIds = (node: any): string[] => {
      const ids = [node.id || node.email];
      if (node.children) {
        node.children.forEach((child: any) => {
          ids.push(...getAllNodeIds(child));
        });
      }
      return ids;
    };
    
    const allIds = getAllNodeIds(root);
    console.log('Expanding all nodes:', allIds.length);
    setExpandedNodes(new Set(allIds));
  }, [buildHierarchy]);

  const handleCollapseAll = useCallback(() => {
    setExpandedNodes(new Set());
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleExportSVG = () => {
    if (!svgRef.current) return;
    
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'org-chart.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full h-full bg-gray-50 rounded-lg overflow-hidden">
      {/* OU Path Breadcrumb for current user */}
      {currentUserEmail && employees.find(e => e.email === currentUserEmail)?.orgUnitPath && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 bg-white rounded-lg shadow-lg px-4 py-2">
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-gray-500">Your Position:</span>
            <span className="font-medium text-blue-600">
              {employees.find(e => e.email === currentUserEmail)?.orgUnitPath}
            </span>
          </div>
        </div>
      )}
      
      {/* Control Panel */}
      <div className={`absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg p-2 transition-all duration-300 ${showButtonLabels ? 'w-48' : 'w-14'}`}>
        {/* Label Toggle Button */}
        <button
          onClick={() => setShowButtonLabels(!showButtonLabels)}
          className="w-full p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-colors mb-2"
          aria-label="Toggle button labels"
        >
          {showButtonLabels ? '◀ Collapse' : '▶'}
        </button>
        
        <div className="flex flex-col space-y-1">
          <button
            onClick={handleZoomIn}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Zoom In"
          >
            <ZoomIn size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Zoom In</span>}
          </button>
          <button
            onClick={handleZoomOut}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Zoom Out"
          >
            <ZoomOut size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Zoom Out</span>}
          </button>
          <button
            onClick={handleResetZoom}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Reset View"
          >
            <Home size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Reset View</span>}
          </button>
          <button
            onClick={handleAutoFit}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Auto Fit"
          >
            <Maximize size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Auto Fit</span>}
          </button>
          <div className="h-px bg-gray-200" />
          <button
            onClick={handleExpandAll}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Expand All"
          >
            <ChevronDown size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Expand All</span>}
          </button>
          <button
            onClick={handleCollapseAll}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Collapse All"
          >
            <ChevronRight size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Collapse All</span>}
          </button>
          <div className="relative">
            <button
              onClick={() => setShowArrangeMenu(!showArrangeMenu)}
              className={`flex items-center space-x-2 p-2 rounded transition-all duration-200 transform active:scale-95 ${
                showArrangeMenu ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' : 'hover:bg-gray-100 active:bg-gray-200'
              }`}
              aria-label="Arrange Options"
            >
              <LayoutGrid size={20} className="flex-shrink-0" />
              {showButtonLabels && <span className="text-sm">Arrange</span>}
            </button>
            <ArrangeMenu
              options={arrangeOptions}
              onOptionsChange={setArrangeOptions}
              isOpen={showArrangeMenu}
              onClose={() => setShowArrangeMenu(false)}
            />
          </div>
          <div className="h-px bg-gray-200" />
          <button
            onClick={() => {
              setEditMode(!editMode);
              setNodePositions(new Map());
            }}
            className={`flex items-center space-x-2 p-2 rounded transition-all duration-200 transform active:scale-95 ${
              editMode ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' : 'hover:bg-gray-100 active:bg-gray-200'
            }`}
            aria-label={editMode ? "Exit Edit Mode" : "Edit Mode"}
          >
            <Edit size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">{editMode ? 'Exit Edit' : 'Edit Mode'}</span>}
          </button>
          <button
            onClick={() => {
              if (onEmployeeClick) {
                onEmployeeClick({ action: 'setDepartmentHead' });
              }
            }}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Set Department Head"
          >
            <Building2 size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Dept Head</span>}
          </button>
          <button
            onClick={() => setShowManagerFixer(true)}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Fix Managers"
          >
            <Wand2 size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Fix Managers</span>}
          </button>
          <div className="h-px bg-gray-200" />
          <button
            onClick={toggleFullscreen}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={20} className="flex-shrink-0" /> : <Maximize2 size={20} className="flex-shrink-0" />}
            {showButtonLabels && <span className="text-sm">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>}
          </button>
          <button
            onClick={handleExportSVG}
            className="flex items-center space-x-2 p-2 hover:bg-gray-100 active:bg-gray-200 rounded transition-all duration-200 transform active:scale-95"
            aria-label="Export as SVG"
          >
            <Download size={20} className="flex-shrink-0" />
            {showButtonLabels && <span className="text-sm">Export</span>}
          </button>
        </div>
      </div>

      {/* Edit Mode Indicator */}
      {editMode && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 bg-yellow-100 border border-yellow-400 rounded-lg shadow-lg px-4 py-2">
          <div className="flex items-center space-x-2 text-sm">
            <Edit size={16} className="text-yellow-700" />
            <span className="font-medium text-yellow-800">Edit Mode Active</span>
            <span className="text-yellow-700">• Drag employees to assign new manager</span>
          </div>
        </div>
      )}

      {/* Zoom indicator and Legend */}
      <div className="absolute top-4 right-4 z-10 space-y-2">
        <div className="bg-white rounded-lg shadow-lg px-3 py-1">
          <span className="text-sm font-medium text-gray-700">
            {Math.round(transform.k * 100)}%
          </span>
        </div>
        
        {/* Legend */}
        <div className="bg-white rounded-lg shadow-lg px-3 py-2">
          <p className="text-xs font-semibold text-gray-700 mb-1">Legend</p>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-100 border border-blue-400 rounded"></div>
              <span className="text-xs text-gray-600">You</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-pink-100 border border-pink-400 rounded"></div>
              <span className="text-xs text-gray-600">Admin</span>
            </div>
            {searchTerm && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-100 border border-yellow-400 rounded"></div>
                <span className="text-xs text-gray-600">Search</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SVG Container */}
      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ cursor: 'move' }}
      />
      
      {/* Manager Fixer Modal */}
      <ManagerFixerModal
        isOpen={showManagerFixer}
        onClose={() => setShowManagerFixer(false)}
        employees={employees}
        onApplyFixes={(updatedEmployees) => {
          // This would typically update the employees in the parent component
          if (onEmployeeClick) {
            onEmployeeClick({ action: 'updateEmployees', employees: updatedEmployees });
          }
        }}
      />
    </div>
  );
};

export default HierarchyView;