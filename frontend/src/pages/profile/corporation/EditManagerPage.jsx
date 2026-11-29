import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@ui/Select';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@ui/Table';
import SidbarForCompany from '../../layout/SidbarForCompany';

const mockManagers = [
  {
    id: 'M001',
    name: 'John Doe',
    employees: [
      { id: 'E001', name: 'Alice' },
      { id: 'E002', name: 'Bob' },
    ],
  },
  {
    id: 'M002',
    name: 'Jane Smith',
    employees: [
      { id: 'E003', name: 'Charlie' },
      { id: 'E004', name: 'Diana' },
    ],
  },
  {
    id: 'M003',
    name: 'Alice Johnson',
    employees: [
      { id: 'E005', name: 'Eve' },
      { id: 'E006', name: 'Frank' },
    ],
  },
];

export default function EditManagerPage() {
  const [managers, setManagers] = useState(mockManagers);
  const [currentManagerId, setCurrentManagerId] = useState('M001');
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [selectedSourceManagerId, setSelectedSourceManagerId] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

  const currentManager = managers.find((m) => m.id === currentManagerId);
  const otherManagers = managers.filter((m) => m.id !== currentManagerId);

  const handleReassign = (employeeId, newManagerId) => {
    setManagers((prevManagers) => {
      const updatedManagers = prevManagers.map((manager) => {
        if (manager.id === currentManagerId) {
          return {
            ...manager,
            employees: manager.employees.filter((emp) => emp.id !== employeeId),
          };
        }
        if (manager.id === newManagerId) {
          const employeeToAdd = currentManager.employees.find((emp) => emp.id === employeeId);
          return {
            ...manager,
            employees: [...manager.employees, employeeToAdd],
          };
        }
        return manager;
      });
      return updatedManagers;
    });
  };

  const handleAddEmployee = () => {
    if (!selectedSourceManagerId || !selectedEmployeeId) return;

    setManagers((prevManagers) => {
      const sourceManager = prevManagers.find((m) => m.id === selectedSourceManagerId);
      const employeeToAdd = sourceManager.employees.find((emp) => emp.id === selectedEmployeeId);

      const updatedManagers = prevManagers.map((manager) => {
        if (manager.id === selectedSourceManagerId) {
          return {
            ...manager,
            employees: manager.employees.filter((emp) => emp.id !== selectedEmployeeId),
          };
        }
        if (manager.id === currentManagerId) {
          return {
            ...manager,
            employees: [...manager.employees, employeeToAdd],
          };
        }
        return manager;
      });

      return updatedManagers;
    });

    // Reset selections
    setSelectedSourceManagerId('');
    setSelectedEmployeeId('');
    setShowAddEmployee(false);
  };

  return (
    <SidbarForCompany>
    <div className="p-6 bg-[#1f1f1f] text-white h-full rounded-lg shadow-sm shadow-amber-50">
      <h2 className="text-2xl font-bold mb-4">Edit Manager: {currentManager.name}</h2>

      <Table className="mb-6">
        <TableHeader>
          <TableRow>
            <TableHead>Employee ID</TableHead>
            <TableHead>Employee Name</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {currentManager.employees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell>{employee.id}</TableCell>
              <TableCell>{employee.name}</TableCell>
              <TableCell>
                <Select
                  onValueChange={(newManagerId) => handleReassign(employee.id, newManagerId)}
                >
                  <SelectTrigger className="w-[180px]">
                    <span>Reassign</span>
                  </SelectTrigger>
                  <SelectContent>
                    {otherManagers.map((manager) => (
                      <SelectItem key={manager.id} value={manager.id}>
                        {manager.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Button onClick={() => setShowAddEmployee(!showAddEmployee)} className="mb-4 bg-blue-600 font-bold p-2 rounded-md">
        {showAddEmployee ? 'Cancel' : 'Add Employee from Other Manager'}
      </Button>

      {showAddEmployee && (
        <div className="space-y-4">
          <Select
            onValueChange={(managerId) => setSelectedSourceManagerId(managerId)}
            value={selectedSourceManagerId}
          >
            <SelectTrigger className="w-[180px]">
              <span>Select Manager</span>
            </SelectTrigger>
            <SelectContent>
              {otherManagers.map((manager) => (
                <SelectItem key={manager.id} value={manager.id}>
                  {manager.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedSourceManagerId && (
            <Select
              onValueChange={(employeeId) => setSelectedEmployeeId(employeeId)}
              value={selectedEmployeeId}
            >
              <SelectTrigger className="w-[180px]">
                <span>Select Employee</span>
              </SelectTrigger>
              <SelectContent>
                {managers
                  .find((m) => m.id === selectedSourceManagerId)
                  .employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          )}

          <Button onClick={handleAddEmployee}>Add Employee</Button>
        </div>
      )}
    </div>
    </SidbarForCompany>
  );
}
