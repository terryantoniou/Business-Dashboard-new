import React, { useState, useEffect, useRef } from 'react';
import { User, Calendar, DollarSign, TrendingUp, Settings, Plus, Edit2, Trash2, ArrowLeft, AlertCircle, Search, Upload, Download } from 'lucide-react';

const storage = {
  save: function(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error:', error);
      return false;
    }
  },
  load: function(key, defaultValue) {
    if (defaultValue === undefined) defaultValue = null;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }
};

function generateId() {
  return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

function generateEmployeeId(existingEmployees) {
  const maxNum = existingEmployees.reduce(function(max, emp) {
    const match = emp.employeeId && emp.employeeId.match(/EMP-(\d+)/);
    return match ? Math.max(max, parseInt(match[1])) : max;
  }, 0);
  return 'EMP-' + String(maxNum + 1).padStart(3, '0');
}

function calculateTimeInRole(hireDate) {
  const hire = new Date(hireDate);
  const now = new Date();
  const diffTime = Math.abs(now - hire);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const days = diffDays % 30;
  
  const parts = [];
  if (years > 0) parts.push(years + ' year' + (years > 1 ? 's' : ''));
  if (months > 0) parts.push(months + ' month' + (months > 1 ? 's' : ''));
  if (days > 0 || parts.length === 0) parts.push(days + ' day' + (days !== 1 ? 's' : ''));
  
  return parts.join(', ');
}

function exportAllData() {
  const exportData = {
    employees: storage.load('employees', []),
    timesheets: storage.load('timesheets', []),
    financialData: storage.load('financialData', {}),
    exportDate: new Date().toISOString(),
    version: '3.2.0'
  };
  
  const dataStr = JSON.stringify(exportData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'business-dashboard-backup-' + new Date().toISOString().split('T')[0] + '.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  alert('Data exported!\n\nEmployees: ' + exportData.employees.length + '\nTimesheets: ' + exportData.timesheets.length);
}

function importAllData(file) {
  const reader = new FileReader();
  
  reader.onload = function(e) {
    try {
      const importData = JSON.parse(e.target.result);
      
      if (!importData.employees || !importData.timesheets) {
        throw new Error('Invalid data format');
      }
      
      storage.save('employees', importData.employees);
      storage.save('timesheets', importData.timesheets);
      storage.save('financialData', importData.financialData || {});
      
      alert('Import successful!\n\nEmployees: ' + importData.employees.length + '\nTimesheets: ' + importData.timesheets.length + '\n\nReloading...');
      
      setTimeout(function() { window.location.reload(); }, 500);
    } catch (error) {
      alert('Import failed: ' + error.message);
    }
  };
  
  reader.readAsText(file);
}

function EmployeeModule({ onBack }) {
  const [employees, setEmployees] = useState(function() { return storage.load('employees', []); });
  const [view, setView] = useState('list');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(function() {
    storage.save('employees', employees);
  }, [employees]);

  const handleAdd = function(data) {
    const newEmp = {
      id: generateId(),
      employeeId: generateEmployeeId(employees),
      firstName: data.firstName,
      surname: data.surname,
      roleCategory: data.roleCategory,
      role: data.role,
      hireDate: data.hireDate,
      contactInfo: data.contactInfo,
      currentWeekdayRate: data.currentWeekdayRate,
      currentWeekendRate: data.currentWeekendRate,
      isActive: data.isActive,
      createdAt: new Date().toISOString()
    };
    setEmployees(function(prev) { return [newEmp].concat(prev); });
    setView('list');
    setSelectedEmployee(null);
  };

  const handleEdit = function(data) {
    setEmployees(function(prev) {
      return prev.map(function(emp) {
        if (emp.id === selectedEmployee.id) {
          return {
            id: emp.id,
            employeeId: emp.employeeId,
            firstName: data.firstName,
            surname: data.surname,
            roleCategory: data.roleCategory,
            role: data.role,
            hireDate: data.hireDate,
            contactInfo: data.contactInfo,
            currentWeekdayRate: data.currentWeekdayRate,
            currentWeekendRate: data.currentWeekendRate,
            isActive: data.isActive,
            createdAt: emp.createdAt,
            updatedAt: new Date().toISOString()
          };
        }
        return emp;
      });
    });
    setView('list');
    setSelectedEmployee(null);
  };

  const handleDelete = function(id) {
    if (confirm('Delete this employee?')) {
      setEmployees(function(prev) { return prev.filter(function(emp) { return emp.id !== id; }); });
    }
  };

  const filtered = employees.filter(function(emp) {
    const search = searchTerm.toLowerCase();
    const name = (emp.firstName + ' ' + emp.surname).toLowerCase();
    const empId = (emp.employeeId || '').toLowerCase();
    return name.indexOf(search) !== -1 || empId.indexOf(search) !== -1 || emp.role.toLowerCase().indexOf(search) !== -1;
  });

  if (view === 'detail' && selectedEmployee) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-6">
            <button onClick={function() { setView('list'); setSelectedEmployee(null); }} className="mr-4 flex items-center text-blue-600">
              <ArrowLeft className="w-5 h-5 mr-2" />Back
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Employee Details</h1>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="mb-6 pb-6 border-b">
              <h2 className="text-2xl font-bold mb-2">{selectedEmployee.firstName} {selectedEmployee.surname}</h2>
              <p className="text-gray-600">{selectedEmployee.employeeId}</p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <label className="text-sm text-gray-600">Team</label>
                <p className="text-lg font-medium">{selectedEmployee.roleCategory}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Role</label>
                <p className="text-lg font-medium">{selectedEmployee.role}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Hire Date</label>
                <p className="text-lg font-medium">{selectedEmployee.hireDate}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Time in Role</label>
                <p className="text-lg font-medium">{calculateTimeInRole(selectedEmployee.hireDate)}</p>
              </div>
            </div>

            <div className="mb-6 pb-6 border-b">
              <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-gray-600">Phone</label>
                  <p className="text-lg">{selectedEmployee.contactInfo && selectedEmployee.contactInfo.phone || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Email</label>
                  <p className="text-lg">{selectedEmployee.contactInfo && selectedEmployee.contactInfo.email || 'Not provided'}</p>
                </div>
              </div>
            </div>

            <div className="mb-6 pb-6 border-b">
              <h3 className="text-lg font-semibold mb-4">Pay Rates</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-gray-600">Weekday Rate</label>
                  <p className="text-2xl font-bold text-blue-600">${selectedEmployee.currentWeekdayRate ? selectedEmployee.currentWeekdayRate.toFixed(2) : '0.00'}/hr</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Weekend Rate</label>
                  <p className="text-2xl font-bold text-green-600">${selectedEmployee.currentWeekendRate ? selectedEmployee.currentWeekendRate.toFixed(2) : '0.00'}/hr</p>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600">Status</label>
              <p className="text-lg">
                <span className={selectedEmployee.isActive ? 'px-3 py-1 rounded-full text-sm bg-green-100 text-green-800' : 'px-3 py-1 rounded-full text-sm bg-red-100 text-red-800'}>
                  {selectedEmployee.isActive ? 'Active' : 'Inactive'}
                </span>
              </p>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={function() { setView('form'); }} className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center">
                <Edit2 className="w-5 h-5 mr-2" />Edit
              </button>
              <button onClick={function() { handleDelete(selectedEmployee.id); setView('list'); setSelectedEmployee(null); }} className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center justify-center">
                <Trash2 className="w-5 h-5 mr-2" />Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'form') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-6">
            <button onClick={function() { setView('list'); setSelectedEmployee(null); }} className="mr-4 flex items-center text-blue-600">
              <ArrowLeft className="w-5 h-5 mr-2" />Back
            </button>
            <h1 className="text-3xl font-bold text-gray-800">
              {selectedEmployee ? 'Edit Employee' : 'Add Employee'}
            </h1>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name *</label>
                  <input type="text" id="firstName" defaultValue={selectedEmployee && selectedEmployee.firstName} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Surname *</label>
                  <input type="text" id="surname" defaultValue={selectedEmployee && selectedEmployee.surname} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Team/Department *</label>
                  <select id="roleCategory" defaultValue={selectedEmployee && selectedEmployee.roleCategory} required className="w-full px-3 py-2 border rounded-lg">
                    <option value="">Select team</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Front of House">Front of House</option>
                    <option value="Management">Management</option>
                    <option value="Bar">Bar</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Role/Position *</label>
                  <input type="text" id="role" defaultValue={selectedEmployee && selectedEmployee.role} required className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. Chef, Server" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Hire Date *</label>
                <input type="date" id="hireDate" defaultValue={selectedEmployee && selectedEmployee.hireDate} required className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input type="tel" id="phone" defaultValue={selectedEmployee && selectedEmployee.contactInfo && selectedEmployee.contactInfo.phone} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input type="email" id="email" defaultValue={selectedEmployee && selectedEmployee.contactInfo && selectedEmployee.contactInfo.email} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Weekday Rate ($/hr) *</label>
                  <input type="number" step="0.01" id="weekdayRate" defaultValue={selectedEmployee && selectedEmployee.currentWeekdayRate} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Weekend Rate ($/hr) *</label>
                  <input type="number" step="0.01" id="weekendRate" defaultValue={selectedEmployee && selectedEmployee.currentWeekendRate} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <div className="flex gap-4">
                  <label><input type="radio" name="status" value="active" defaultChecked={!selectedEmployee || selectedEmployee.isActive !== false} className="mr-2" />Active</label>
                  <label><input type="radio" name="status" value="inactive" defaultChecked={selectedEmployee && selectedEmployee.isActive === false} className="mr-2" />Inactive</label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={function() { setView('list'); setSelectedEmployee(null); }} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={function() {
                  const data = {
                    firstName: document.getElementById('firstName').value,
                    surname: document.getElementById('surname').value,
                    roleCategory: document.getElementById('roleCategory').value,
                    role: document.getElementById('role').value,
                    hireDate: document.getElementById('hireDate').value,
                    contactInfo: {
                      phone: document.getElementById('phone').value || '',
                      email: document.getElementById('email').value || ''
                    },
                    currentWeekdayRate: parseFloat(document.getElementById('weekdayRate').value),
                    currentWeekendRate: parseFloat(document.getElementById('weekendRate').value),
                    isActive: document.querySelector('input[name="status"]:checked').value === 'active'
                  };
                  
                  if (!data.firstName || !data.surname || !data.hireDate) {
                    alert('Please fill required fields');
                    return;
                  }
                  
                  if (!data.currentWeekdayRate || data.currentWeekdayRate <= 0) {
                    alert('Enter valid weekday rate');
                    return;
                  }
                  
                  if (!data.currentWeekendRate || data.currentWeekendRate <= 0) {
                    alert('Enter valid weekend rate');
                    return;
                  }
                  
                  selectedEmployee ? handleEdit(data) : handleAdd(data);
                }} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button onClick={onBack} className="mr-4 flex items-center text-blue-600">
              <ArrowLeft className="w-5 h-5 mr-2" />Dashboard
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Employee Records</h1>
          </div>
          <button onClick={function() { setView('form'); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center">
            <Plus className="w-5 h-5 mr-2" />Add Employee
          </button>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={function(e) { setSearchTerm(e.target.value); }}
              className="w-full pl-10 pr-4 py-2 border rounded-lg"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <User className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h2 className="text-xl font-semibold mb-2">No Employees</h2>
              <p className="text-gray-600">Add your first employee</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Weekday</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Weekend</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map(function(emp) {
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50 cursor-pointer" onClick={function() { setSelectedEmployee(emp); setView('detail'); }}>
                      <td className="px-6 py-4 text-sm">{emp.employeeId}</td>
                      <td className="px-6 py-4 text-sm">{emp.firstName} {emp.surname}</td>
                      <td className="px-6 py-4 text-sm">{emp.roleCategory}</td>
                      <td className="px-6 py-4 text-sm">{emp.role}</td>
                      <td className="px-6 py-4 text-sm text-right">${emp.currentWeekdayRate ? emp.currentWeekdayRate.toFixed(2) : '0.00'}</td>
                      <td className="px-6 py-4 text-sm text-right">${emp.currentWeekendRate ? emp.currentWeekendRate.toFixed(2) : '0.00'}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={emp.isActive ? 'px-2 py-1 rounded-full text-xs bg-green-100 text-green-800' : 'px-2 py-1 rounded-full text-xs bg-red-100 text-red-800'}>
                          {emp.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center" onClick={function(e) { e.stopPropagation(); }}>
                        <div className="flex justify-center gap-2">
                          <button onClick={function() { setSelectedEmployee(emp); setView('form'); }} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={function() { handleDelete(emp.id); }} className="p-1 text-red-600 hover:bg-red-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function TimesheetModule({ onBack }) {
  const [timesheets, setTimesheets] = useState(function() { return storage.load('timesheets', []); });
  const [employees, setEmployees] = useState(function() { return storage.load('employees', []); });
  const [view, setView] = useState('list');
  const [selectedSheet, setSelectedSheet] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterDate, setFilterDate] = useState('');

  useEffect(function() {
    storage.save('timesheets', timesheets);
  }, [timesheets]);

  const activeEmployees = employees.filter(function(emp) { return emp.isActive !== false; });

  const calculateHours = function(startTime, endTime) {
    if (!startTime || !endTime) return 0;
    const start = new Date('2000-01-01T' + startTime);
    const end = new Date('2000-01-01T' + endTime);
    if (end < start) end.setDate(end.getDate() + 1);
    const hours = (end - start) / (1000 * 60 * 60);
    return Math.max(0, hours);
  };

  const isWeekend = function(dateStr) {
    const date = new Date(dateStr);
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const calculatePay = function(employeeId, date, hours) {
    const emp = employees.find(function(e) { return e.id === employeeId; });
    if (!emp) return 0;
    const rate = isWeekend(date) ? emp.currentWeekendRate : emp.currentWeekdayRate;
    return hours * rate;
  };

  const handleAdd = function(data) {
    const hours = calculateHours(data.startTime, data.endTime);
    const pay = calculatePay(data.employeeId, data.date, hours);
    const newSheet = {
      id: generateId(),
      employeeId: data.employeeId,
      date: data.date,
      startTime: data.startTime,
      endTime: data.endTime,
      hours: hours,
      pay: pay,
      notes: data.notes || '',
      createdAt: new Date().toISOString()
    };
    setTimesheets(function(prev) { return [newSheet].concat(prev); });
    setView('list');
    setSelectedSheet(null);
  };

  const handleEdit = function(data) {
    const hours = calculateHours(data.startTime, data.endTime);
    const pay = calculatePay(data.employeeId, data.date, hours);
    setTimesheets(function(prev) {
      return prev.map(function(sheet) {
        if (sheet.id === selectedSheet.id) {
          return {
            id: sheet.id,
            employeeId: data.employeeId,
            date: data.date,
            startTime: data.startTime,
            endTime: data.endTime,
            hours: hours,
            pay: pay,
            notes: data.notes || '',
            createdAt: sheet.createdAt,
            updatedAt: new Date().toISOString()
          };
        }
        return sheet;
      });
    });
    setView('list');
    setSelectedSheet(null);
  };

  const handleDelete = function(id) {
    if (confirm('Delete this timesheet entry?')) {
      setTimesheets(function(prev) { return prev.filter(function(sheet) { return sheet.id !== id; }); });
    }
  };

  const filtered = timesheets.filter(function(sheet) {
    const emp = employees.find(function(e) { return e.id === sheet.employeeId; });
    const empName = emp ? (emp.firstName + ' ' + emp.surname).toLowerCase() : '';
    const matchesSearch = empName.indexOf(searchTerm.toLowerCase()) !== -1;
    const matchesEmployee = filterEmployee === 'all' || sheet.employeeId === filterEmployee;
    const matchesDate = !filterDate || sheet.date === filterDate;
    return matchesSearch && matchesEmployee && matchesDate;
  });

  const totalHours = filtered.reduce(function(sum, sheet) { 
    return sum + (sheet.hours || 0); 
  }, 0);
  
  const totalPay = filtered.reduce(function(sum, sheet) { 
    return sum + (sheet.pay || 0); 
  }, 0);

  if (view === 'form') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center mb-6">
            <button onClick={function() { setView('list'); setSelectedSheet(null); }} className="mr-4 flex items-center text-blue-600">
              <ArrowLeft className="w-5 h-5 mr-2" />Back
            </button>
            <h1 className="text-3xl font-bold text-gray-800">
              {selectedSheet ? 'Edit Timesheet' : 'Add Timesheet'}
            </h1>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Employee *</label>
                <select id="employeeId" defaultValue={selectedSheet && selectedSheet.employeeId} required className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select employee</option>
                  {activeEmployees.map(function(emp) {
                    return React.createElement('option', { key: emp.id, value: emp.id }, emp.firstName + ' ' + emp.surname + ' - ' + emp.role);
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Date *</label>
                <input type="date" id="date" defaultValue={selectedSheet && selectedSheet.date} required className="w-full px-3 py-2 border rounded-lg" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time *</label>
                  <input type="time" id="startTime" defaultValue={selectedSheet && selectedSheet.startTime} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time *</label>
                  <input type="time" id="endTime" defaultValue={selectedSheet && selectedSheet.endTime} required className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea id="notes" defaultValue={selectedSheet && selectedSheet.notes} rows="3" className="w-full px-3 py-2 border rounded-lg" placeholder="Optional notes"></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={function() { setView('list'); setSelectedSheet(null); }} className="px-6 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={function() {
                  const data = {
                    employeeId: document.getElementById('employeeId').value,
                    date: document.getElementById('date').value,
                    startTime: document.getElementById('startTime').value,
                    endTime: document.getElementById('endTime').value,
                    notes: document.getElementById('notes').value
                  };

                  if (!data.employeeId || !data.date || !data.startTime || !data.endTime) {
                    alert('Please fill all required fields');
                    return;
                  }

                  const hours = calculateHours(data.startTime, data.endTime);
                  if (hours <= 0) {
                    alert('End time must be after start time');
                    return;
                  }

                  selectedSheet ? handleEdit(data) : handleAdd(data);
                }} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button onClick={onBack} className="mr-4 flex items-center text-blue-600">
              <ArrowLeft className="w-5 h-5 mr-2" />Dashboard
            </button>
            <h1 className="text-3xl font-bold text-gray-800">Timesheets</h1>
          </div>
          <button onClick={function() { setView('form'); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center">
            <Plus className="w-5 h-5 mr-2" />Add Shift
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="text-sm text-gray-600 mb-1">Total Shifts</div>
            <div className="text-2xl font-bold text-gray-800">{filtered.length}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="text-sm text-gray-600 mb-1">Total Hours</div>
            <div className="text-2xl font-bold text-blue-600">{totalHours.toFixed(2)}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="text-sm text-gray-600 mb-1">Total Pay</div>
            <div className="text-2xl font-bold text-green-600">${totalPay.toFixed(2)}</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search employee..."
                value={searchTerm}
                onChange={function(e) { setSearchTerm(e.target.value); }}
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
            </div>
            <select value={filterEmployee} onChange={function(e) { setFilterEmployee(e.target.value); }} className="px-3 py-2 border rounded-lg">
              <option value="all">All Employees</option>
              {activeEmployees.map(function(emp) {
                return React.createElement('option', { key: emp.id, value: emp.id }, emp.firstName + ' ' + emp.surname);
              })}
            </select>
            <input
              type="date"
              value={filterDate}
              onChange={function(e) { setFilterDate(e.target.value); }}
              className="px-3 py-2 border rounded-lg"
              placeholder="Filter by date"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h2 className="text-xl font-semibold mb-2">No Timesheets</h2>
              <p className="text-gray-600">Add your first shift</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shift</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Hours</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Pay</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map(function(sheet) {
                  const emp = employees.find(function(e) { return e.id === sheet.employeeId; });
                  const empName = emp ? emp.firstName + ' ' + emp.surname : 'Unknown';
                  const weekend = isWeekend(sheet.date);
                  const hours = sheet.hours || 0;
                  const pay = sheet.pay || 0;
                  
                  return (
                    <tr key={sheet.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm">{sheet.date}</td>
                      <td className="px-6 py-4 text-sm">{empName}</td>
                      <td className="px-6 py-4 text-sm">{sheet.startTime} - {sheet.endTime}</td>
                      <td className="px-6 py-4 text-sm text-right">{hours.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-right font-medium">${pay.toFixed(2)}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={weekend ? 'px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800' : 'px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800'}>
                          {weekend ? 'Weekend' : 'Weekday'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button onClick={function() { setSelectedSheet(sheet); setView('form'); }} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={function() { handleDelete(sheet.id); }} className="p-1 text-red-600 hover:bg-red-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BusinessDashboard() {
  const [activeModule, setActiveModule] = useState(null);
  const fileInputRef = useRef(null);
  
  const handleBack = function() { setActiveModule(null); };
  
  if (activeModule === 'employees') return React.createElement(EmployeeModule, { onBack: handleBack });
  if (activeModule === 'timesheets') return React.createElement(TimesheetModule, { onBack: handleBack });
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Business Dashboard</h1>
            <p className="text-gray-600">Manage your business operations efficiently</p>
          </div>
          
          <div className="flex space-x-2">
            <button onClick={exportAllData} className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
              <Download className="w-4 h-4 mr-2" />Export
            </button>
            <button onClick={function() { fileInputRef.current && fileInputRef.current.click(); }} className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
              <Upload className="w-4 h-4 mr-2" />Import
            </button>
            <button onClick={function() {
              const emp = storage.load('employees', []);
              const ts = storage.load('timesheets', []);
              alert('Data:\nEmployees: ' + emp.length + '\nTimesheets: ' + ts.length);
            }} className="flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm">
              <AlertCircle className="w-4 h-4 mr-2" />Check
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={function(e) {
              const file = e.target.files && e.target.files[0];
              if (file) importAllData(file);
            }} className="hidden" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-400" onClick={function() { setActiveModule('employees'); }}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-100 rounded-lg"><User className="w-6 h-6 text-blue-600" /></div>
              <h2 className="text-xl font-semibold ml-3">Employee Records</h2>
            </div>
            <p className="text-gray-600 text-sm">Manage staff, pay rates, and contact information</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-green-400" onClick={function() { setActiveModule('timesheets'); }}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-green-100 rounded-lg"><Calendar className="w-6 h-6 text-green-600" /></div>
              <h2 className="text-xl font-semibold ml-3">Timesheets</h2>
            </div>
            <p className="text-gray-600 text-sm">Track employee schedules and calculate payroll</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-gray-400" onClick={function() { alert('Coming soon!'); }}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 rounded-lg"><DollarSign className="w-6 h-6 text-purple-600" /></div>
              <h2 className="text-xl font-semibold ml-3">Financials</h2>
            </div>
            <p className="text-gray-600 text-sm">View revenue, expenses, and profit analysis</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-yellow-400" onClick={function() { alert('Coming soon!'); }}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg"><TrendingUp className="w-6 h-6 text-yellow-600" /></div>
              <h2 className="text-xl font-semibold ml-3">Analytics</h2>
            </div>
            <p className="text-gray-600 text-sm">Business insights and performance metrics</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-gray-400" onClick={function() { alert('Coming soon!'); }}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-gray-100 rounded-lg"><Settings className="w-6 h-6 text-gray-600" /></div>
              <h2 className="text-xl font-semibold ml-3">Settings</h2>
            </div>
            <p className="text-gray-600 text-sm">Configure system preferences</p>
          </div>
        </div>
      </div>
    </div>
  );
}