import React, { useState, useEffect } from 'react';
import { User, Calendar, DollarSign, TrendingUp, Settings, Plus, Edit2, Trash2, X, Save, ArrowLeft, Phone, Mail, AlertCircle } from 'lucide-react';

// ============================================================================
// UTILITY FUNCTIONS - localStorage Management
// ============================================================================

const storage = {
  save: (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  },
  
  load: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return defaultValue;
    }
  },
  
  clear: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error clearing from localStorage:', error);
      return false;
    }
  }
};

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const generateEmployeeId = (existingEmployees) => {
  const maxNum = existingEmployees.reduce((max, emp) => {
    const match = emp.employeeId.match(/EMP-(\d+)/);
    return match ? Math.max(max, parseInt(match[1])) : max;
  }, 0);
  return `EMP-${String(maxNum + 1).padStart(3, '0')}`;
};

const calculateTimeInRole = (hireDate) => {
  const hire = new Date(hireDate);
  const now = new Date();
  const diffTime = Math.abs(now - hire);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const days = diffDays % 30;
  
  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? 's' : ''}`);
  if (days > 0 || parts.length === 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
  
  return parts.join(', ');
};

// ============================================================================
// MAIN DASHBOARD COMPONENT
// ============================================================================

function BusinessDashboard() {
  const [activeModule, setActiveModule] = useState(null);
  
  const handleBack = () => {
    setActiveModule(null);
  };
  
  if (activeModule === 'employees') {
    return <EmployeeModule onBack={handleBack} />;
  }
  
  if (activeModule === 'timesheets') {
    return <TimesheetModule onBack={handleBack} />;
  }
  
  if (activeModule === 'financials') {
    return <FinancialModule onBack={handleBack} />;
  }
  
  if (activeModule === 'reports') {
    return <ReportsModule onBack={handleBack} />;
  }
  
  if (activeModule === 'settings') {
    return <SettingsModule onBack={handleBack} />;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Business Dashboard</h1>
          <p className="text-gray-600">Manage your business operations efficiently</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-400"
            onClick={() => setActiveModule('employees')}
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Employee Records</h2>
            </div>
            <p className="text-gray-600 text-sm">Manage staff, pay rates, and contact information</p>
          </div>
          
          <div 
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-green-400"
            onClick={() => setActiveModule('timesheets')}
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Timesheets & Wages</h2>
            </div>
            <p className="text-gray-600 text-sm">Track employee schedules and calculate payroll</p>
          </div>
          
          <div 
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-purple-400"
            onClick={() => setActiveModule('financials')}
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Financial Summary</h2>
            </div>
            <p className="text-gray-600 text-sm">Track revenue, expenses and daily operations</p>
          </div>
          
          <div 
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-400"
            onClick={() => setActiveModule('reports')}
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Business Performance</h2>
            </div>
            <p className="text-gray-600 text-sm">Generate reports and analyze trends</p>
          </div>
          
          <div 
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-gray-400"
            onClick={() => setActiveModule('settings')}
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <Settings className="w-6 h-6 text-gray-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Business Settings</h2>
            </div>
            <p className="text-gray-600 text-sm">Configure preferences and categories</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EMPLOYEE MODULE - Complete Implementation
// ============================================================================

function EmployeeModule({ onBack }) {
  const [view, setView] = useState('list');
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  useEffect(() => {
    const saved = storage.load('employees', []);
    setEmployees(saved);
  }, []);
  
  useEffect(() => {
    storage.save('employees', employees);
  }, [employees]);
  
  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    setView('form');
  };
  
  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setView('form');
  };
  
  const handleViewEmployee = (employee) => {
    setSelectedEmployee(employee);
    setView('detail');
  };
  
  const handleDeleteEmployee = (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      setEmployees(employees.filter(emp => emp.id !== employeeId));
    }
  };
  
  const handleSaveEmployee = (employeeData) => {
    if (selectedEmployee) {
      setEmployees(employees.map(emp => 
        emp.id === selectedEmployee.id ? { ...employeeData, id: selectedEmployee.id } : emp
      ));
    } else {
      const newEmployee = {
        ...employeeData,
        id: generateId(),
        employeeId: generateEmployeeId(employees),
        payRateHistory: [{
          weekdayRate: employeeData.currentWeekdayRate,
          weekendRate: employeeData.currentWeekendRate,
          effectiveDate: employeeData.hireDate,
          changedBy: 'System',
          notes: 'Initial hire'
        }]
      };
      setEmployees([...employees, newEmployee]);
    }
    setView('list');
  };
  
  const handleAddRateChange = (employeeId, rateChange) => {
    setEmployees(employees.map(emp => {
      if (emp.id === employeeId) {
        return {
          ...emp,
          currentWeekdayRate: rateChange.weekdayRate,
          currentWeekendRate: rateChange.weekendRate,
          payRateHistory: [rateChange, ...emp.payRateHistory]
        };
      }
      return emp;
    }));
  };
  
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || emp.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && emp.isActive) ||
                         (statusFilter === 'inactive' && !emp.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });
  
  if (view === 'form') {
    return <EmployeeForm 
      employee={selectedEmployee}
      onSave={handleSaveEmployee}
      onCancel={() => setView('list')}
    />;
  }
  
  if (view === 'detail') {
    return <EmployeeDetail 
      employee={selectedEmployee}
      onBack={() => setView('list')}
      onEdit={handleEditEmployee}
      onAddRateChange={handleAddRateChange}
    />;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Employee Records</h1>
              <p className="text-gray-600 text-sm">{employees.length} total employees</p>
            </div>
          </div>
          
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" onClick={handleAddEmployee}>
            <Plus className="w-5 h-5 mr-2" />
            Add Employee
          </button>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Name or Employee ID..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="all">All Roles</option>
                <option value="Kitchen">Kitchen</option>
                <option value="FOH">FOH</option>
                <option value="Driver">Driver</option>
                <option value="Manager">Manager</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time in Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Weekday Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Weekend Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      {employees.length === 0 ? (
                        <div>
                          <User className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                          <p className="font-medium">No employees yet</p>
                          <p className="text-sm">Click "Add Employee" to get started</p>
                        </div>
                      ) : (
                        <p>No employees match your filters</p>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map(employee => (
                    <tr key={employee.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleViewEmployee(employee)}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{employee.employeeId}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{employee.fullName}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{employee.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{calculateTimeInRole(employee.hireDate)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">${employee.currentWeekdayRate.toFixed(2)}/hr</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">${employee.currentWeekendRate.toFixed(2)}/hr</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${employee.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {employee.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button onClick={(e) => { e.stopPropagation(); handleEditEmployee(employee); }} className="text-blue-600 hover:text-blue-900 mr-3">
                          <Edit2 className="w-4 h-4 inline" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteEmployee(employee.id); }} className="text-red-600 hover:text-red-900">
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmployeeForm({ employee, onSave, onCancel }) {
  const [formData, setFormData] = useState(employee || {
    fullName: '',
    role: 'Kitchen',
    hireDate: new Date().toISOString().split('T')[0],
    contactInfo: { phone: '', email: '', emergencyContactName: '', emergencyContactPhone: '' },
    currentWeekdayRate: '',
    currentWeekendRate: '',
    isActive: true
  });
  
  const [errors, setErrors] = useState({});
  
  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.hireDate) newErrors.hireDate = 'Hire date is required';
    if (!formData.currentWeekdayRate || parseFloat(formData.currentWeekdayRate) <= 0) newErrors.currentWeekdayRate = 'Valid rate required';
    if (!formData.currentWeekendRate || parseFloat(formData.currentWeekendRate) <= 0) newErrors.currentWeekendRate = 'Valid rate required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validate()) {
      onSave({
        ...formData,
        currentWeekdayRate: parseFloat(formData.currentWeekdayRate),
        currentWeekendRate: parseFloat(formData.currentWeekendRate)
      });
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onCancel}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">{employee ? 'Edit Employee' : 'Add New Employee'}</h1>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name *</label>
                <input type="text" className={`w-full px-3 py-2 border rounded-lg ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
                {errors.fullName && <p className="mt-1 text-sm text-red-600">{errors.fullName}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Role *</label>
                <select className="w-full px-3 py-2 border rounded-lg" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                  <option value="Kitchen">Kitchen</option>
                  <option value="FOH">FOH</option>
                  <option value="Driver">Driver</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Hire Date *</label>
                <input type="date" className={`w-full px-3 py-2 border rounded-lg ${errors.hireDate ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.hireDate} onChange={(e) => setFormData({...formData, hireDate: e.target.value})} />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <div className="flex items-center space-x-4 mt-3">
                  <label className="flex items-center cursor-pointer">
                    <input type="radio" checked={formData.isActive} onChange={() => setFormData({...formData, isActive: true})} className="mr-2" />
                    <span className="text-sm">Active</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input type="radio" checked={!formData.isActive} onChange={() => setFormData({...formData, isActive: false})} className="mr-2" />
                    <span className="text-sm">Inactive</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mb-6 border-t pt-6">
            <h2 className="text-lg font-semibold mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <input type="tel" className="w-full px-3 py-2 border rounded-lg"
                  value={formData.contactInfo.phone} onChange={(e) => setFormData({...formData, contactInfo: {...formData.contactInfo, phone: e.target.value}})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input type="email" className="w-full px-3 py-2 border rounded-lg"
                  value={formData.contactInfo.email} onChange={(e) => setFormData({...formData, contactInfo: {...formData.contactInfo, email: e.target.value}})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Emergency Contact Name</label>
                <input type="text" className="w-full px-3 py-2 border rounded-lg"
                  value={formData.contactInfo.emergencyContactName} onChange={(e) => setFormData({...formData, contactInfo: {...formData.contactInfo, emergencyContactName: e.target.value}})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Emergency Contact Phone</label>
                <input type="tel" className="w-full px-3 py-2 border rounded-lg"
                  value={formData.contactInfo.emergencyContactPhone} onChange={(e) => setFormData({...formData, contactInfo: {...formData.contactInfo, emergencyContactPhone: e.target.value}})} />
              </div>
            </div>
          </div>
          
          <div className="mb-6 border-t pt-6">
            <h2 className="text-lg font-semibold mb-4">Pay Rates</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Weekday Rate ($/hour) *</label>
                <input type="number" step="0.01" className={`w-full px-3 py-2 border rounded-lg ${errors.currentWeekdayRate ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.currentWeekdayRate} onChange={(e) => setFormData({...formData, currentWeekdayRate: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Weekend Rate ($/hour) *</label>
                <input type="number" step="0.01" className={`w-full px-3 py-2 border rounded-lg ${errors.currentWeekendRate ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.currentWeekendRate} onChange={(e) => setFormData({...formData, currentWeekendRate: e.target.value})} />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button onClick={onCancel} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
            <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
              <Save className="w-4 h-4 mr-2" />
              {employee ? 'Update' : 'Add'} Employee
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmployeeDetail({ employee, onBack, onEdit, onAddRateChange }) {
  const [showRateModal, setShowRateModal] = useState(false);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold">{employee.fullName}</h1>
              <p className="text-gray-600 text-sm">{employee.employeeId}</p>
            </div>
          </div>
          <button onClick={() => onEdit(employee)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Edit2 className="w-4 h-4 mr-2" />
            Edit Employee
          </button>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Employee Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Role</p>
              <p className="font-medium">{employee.role}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Hire Date</p>
              <p className="font-medium">{new Date(employee.hireDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Time in Role</p>
              <p className="font-medium">{calculateTimeInRole(employee.hireDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${employee.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                {employee.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-600">Weekday Rate</p>
              <p className="font-medium text-lg">${employee.currentWeekdayRate.toFixed(2)}/hr</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Weekend Rate</p>
              <p className="font-medium text-lg">${employee.currentWeekendRate.toFixed(2)}/hr</p>
            </div>
          </div>
          
          {(employee.contactInfo.phone || employee.contactInfo.email || employee.contactInfo.emergencyContactName) && (
            <div className="mt-6 pt-6 border-t">
              <h3 className="font-semibold mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {employee.contactInfo.phone && (
                  <div className="flex items-start">
                    <Phone className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium">{employee.contactInfo.phone}</p>
                    </div>
                  </div>
                )}
                {employee.contactInfo.email && (
                  <div className="flex items-start">
                    <Mail className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium">{employee.contactInfo.email}</p>
                    </div>
                  </div>
                )}
                {employee.contactInfo.emergencyContactName && (
                  <div>
                    <p className="text-sm text-gray-600">Emergency Contact</p>
                    <p className="font-medium">{employee.contactInfo.emergencyContactName}</p>
                    {employee.contactInfo.emergencyContactPhone && <p className="text-sm text-gray-600">{employee.contactInfo.emergencyContactPhone}</p>}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Pay Rate History</h2>
            <button onClick={() => setShowRateModal(true)} className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Rate Change
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Effective Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Weekday Rate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Weekend Rate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Changed By</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {employee.payRateHistory.map((history, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{new Date(history.effectiveDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm font-medium">${history.weekdayRate.toFixed(2)}/hr</td>
                    <td className="px-4 py-3 text-sm font-medium">${history.weekendRate.toFixed(2)}/hr</td>
                    <td className="px-4 py-3 text-sm">{history.changedBy}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{history.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {showRateModal && (
        <PayRateModal
          currentRates={{weekday: employee.currentWeekdayRate, weekend: employee.currentWeekendRate}}
          onSave={(rateChange) => {
            onAddRateChange(employee.id, rateChange);
            setShowRateModal(false);
          }}
          onClose={() => setShowRateModal(false)}
        />
      )}
    </div>
  );
}

function PayRateModal({ currentRates, onSave, onClose }) {
  const [formData, setFormData] = useState({
    weekdayRate: currentRates.weekday,
    weekendRate: currentRates.weekend,
    effectiveDate: new Date().toISOString().split('T')[0],
    notes: ''
  });
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Add Pay Rate Change</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">New Weekday Rate ($/hour) *</label>
            <input type="number" step="0.01" className="w-full px-3 py-2 border rounded-lg"
              value={formData.weekdayRate} onChange={(e) => setFormData({...formData, weekdayRate: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">New Weekend Rate ($/hour) *</label>
            <input type="number" step="0.01" className="w-full px-3 py-2 border rounded-lg"
              value={formData.weekendRate} onChange={(e) => setFormData({...formData, weekendRate: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Effective Date *</label>
            <input type="date" className="w-full px-3 py-2 border rounded-lg"
              value={formData.effectiveDate} onChange={(e) => setFormData({...formData, effectiveDate: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Notes</label>
            <textarea rows="3" className="w-full px-3 py-2 border rounded-lg"
              value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} placeholder="Reason for rate change" />
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
          <button onClick={() => onSave({...formData, weekdayRate: parseFloat(formData.weekdayRate), weekendRate: parseFloat(formData.weekendRate), changedBy: 'Admin'})}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center">
            <Save className="w-4 h-4 mr-2" />
            Save Rate Change
          </button>
        </div>
      </div>
    </div>
  );
}

// Placeholder modules
function TimesheetModule({ onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Timesheets</h1>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-green-500" />
          <h2 className="text-xl font-semibold mb-2">Timesheets Module</h2>
          <p className="text-gray-600">Enhanced timesheet functionality coming in Day 4</p>
        </div>
      </div>
    </div>
  );
}

function FinancialModule({ onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Financial Summary</h1>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <DollarSign className="w-16 h-16 mx-auto mb-4 text-purple-500" />
          <h2 className="text-xl font-semibold mb-2">Financial Module</h2>
          <p className="text-gray-600">Full 4-level hierarchy will be added next</p>
        </div>
      </div>
    </div>
  );
}

function ReportsModule({ onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Business Performance</h1>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 text-orange-500" />
          <h2 className="text-xl font-semibold mb-2">Reports Coming Soon</h2>
          <p className="text-gray-600">Day 7 implementation</p>
        </div>
      </div>
    </div>
  );
}

function SettingsModule({ onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Business Settings</h1>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <Settings className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <h2 className="text-xl font-semibold mb-2">Settings Module</h2>
          <p className="text-gray-600">Category management coming in Day 6</p>
        </div>
      </div>
    </div>
  );
}

export default BusinessDashboard;