import React, { useState, useEffect } from 'react';
import { User, Calendar, DollarSign, TrendingUp, Settings, Plus, Edit2, Trash2, X, Save, ArrowLeft, Phone, Mail, AlertCircle, Search, Filter, Upload, Download, BarChart3 } from 'lucide-react';
import * as XLSX from 'xlsx';

// ============================================================================
// UTILITY FUNCTIONS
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

const calculateHours = (clockIn, clockOut) => {
  const [inHours, inMinutes] = clockIn.split(':').map(Number);
  const [outHours, outMinutes] = clockOut.split(':').map(Number);
  
  let totalMinutes = (outHours * 60 + outMinutes) - (inHours * 60 + inMinutes);
  if (totalMinutes < 0) totalMinutes += 24 * 60;
  
  return (totalMinutes / 60).toFixed(2);
};

const isWeekend = (date) => {
  const day = new Date(date).getDay();
  return day === 0 || day === 6;
};

const getDayOfWeek = (date) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date(date).getDay()];
};

const getWeekRange = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  const monday = new Date(d.setDate(diff));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  const formatDate = (date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${months[date.getMonth()]}`;
  };
  
  return `Week ${formatDate(monday)} - ${formatDate(sunday)} ${sunday.getFullYear()}`;
};

const getWeekStart = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
};

// ============================================================================
// MAIN DASHBOARD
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
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-400"
            onClick={() => setActiveModule('employees')}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Employee Records</h2>
            </div>
            <p className="text-gray-600 text-sm">Manage staff, pay rates, and contact information</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-green-400"
            onClick={() => setActiveModule('timesheets')}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Timesheets & Wages</h2>
            </div>
            <p className="text-gray-600 text-sm">Track employee schedules and calculate payroll</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-purple-400"
            onClick={() => setActiveModule('financials')}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Financial Summary</h2>
            </div>
            <p className="text-gray-600 text-sm">Track revenue, expenses and daily operations</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-400"
            onClick={() => setActiveModule('reports')}>
            <div className="flex items-center mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <h2 className="text-xl font-semibold ml-3">Business Performance</h2>
            </div>
            <p className="text-gray-600 text-sm">Generate reports and analyze trends</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-gray-400"
            onClick={() => setActiveModule('settings')}>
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
// TIMESHEET MODULE - COMPLETE WITH UPLOAD & SUMMARY
// ============================================================================

function TimesheetModule({ onBack }) {
  const [view, setView] = useState('list');
  const [timesheets, setTimesheets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  
  useEffect(() => {
    const savedTimesheets = storage.load('timesheets', []);
    const savedEmployees = storage.load('employees', []);
    setTimesheets(savedTimesheets);
    setEmployees(savedEmployees);
  }, []);
  
  useEffect(() => {
    storage.save('timesheets', timesheets);
  }, [timesheets]);
  
  const handleAddShift = () => {
    setEditingShift(null);
    setShowForm(true);
  };
  
  const handleEditShift = (shift) => {
    setEditingShift(shift);
    setShowForm(true);
  };
  
  const handleDeleteShift = (shiftId) => {
    if (window.confirm('Delete this shift?')) {
      setTimesheets(timesheets.filter(s => s.id !== shiftId));
    }
  };
  
  const handleSaveShift = (shiftData) => {
    if (editingShift) {
      setTimesheets(timesheets.map(s => s.id === editingShift.id ? { ...shiftData, id: editingShift.id } : s));
    } else {
      setTimesheets([...timesheets, { ...shiftData, id: generateId() }]);
    }
    setShowForm(false);
  };
  
  const handleImportShifts = (importedShifts) => {
    setTimesheets([...timesheets, ...importedShifts]);
    setView('list');
  };
  
  const filteredTimesheets = timesheets.filter(shift => {
    const matchesEmployee = filterEmployee === 'all' || shift.employeeId === filterEmployee;
    const matchesDateFrom = !filterDateFrom || shift.date >= filterDateFrom;
    const matchesDateTo = !filterDateTo || shift.date <= filterDateTo;
    return matchesEmployee && matchesDateFrom && matchesDateTo;
  });
  
  // Create employee summary (one line per employee)
  const employeeSummaries = employees.map(emp => {
    const empShifts = filteredTimesheets.filter(s => s.employeeId === emp.id);
    const totalHours = empShifts.reduce((sum, s) => sum + parseFloat(s.totalHours), 0);
    const totalPay = empShifts.reduce((sum, s) => sum + s.totalPay, 0);
    const shiftCount = empShifts.length;
    
    return {
      employee: emp,
      shifts: empShifts,
      totalHours,
      totalPay,
      shiftCount
    };
  }).filter(summary => summary.shiftCount > 0); // Only show employees with shifts
  
  const totalHours = filteredTimesheets.reduce((sum, s) => sum + parseFloat(s.totalHours), 0);
  const totalPay = filteredTimesheets.reduce((sum, s) => sum + s.totalPay, 0);
  
  if (view === 'upload') {
    return <TimesheetUpload
      employees={employees}
      onImport={handleImportShifts}
      onCancel={() => setView('list')}
    />;
  }
  
  if (view === 'summary') {
    return <TimesheetSummary
      timesheets={timesheets}
      employees={employees}
      onBack={() => setView('list')}
    />;
  }
  
  if (view === 'employeeDetail') {
    return <EmployeeTimesheetDetail
      employee={selectedEmployee}
      shifts={filteredTimesheets.filter(s => s.employeeId === selectedEmployee.id)}
      onBack={() => { setView('list'); setSelectedEmployee(null); }}
      onEditShift={handleEditShift}
      onDeleteShift={handleDeleteShift}
    />;
  }
  
  if (showForm) {
    return <TimesheetForm
      shift={editingShift}
      employees={employees}
      onSave={handleSaveShift}
      onCancel={() => setShowForm(false)}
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
              <h1 className="text-2xl font-bold text-gray-800">Timesheets & Wages</h1>
              <p className="text-gray-600 text-sm">{employeeSummaries.length} employees • {filteredTimesheets.length} shifts</p>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700" onClick={() => setView('summary')}>
              <BarChart3 className="w-5 h-5 mr-2" />
              Summary
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" onClick={() => setView('upload')}>
              <Upload className="w-5 h-5 mr-2" />
              Upload
            </button>
            <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700" onClick={handleAddShift}>
              <Plus className="w-5 h-5 mr-2" />
              Add Shift
            </button>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={filterEmployee} onChange={(e) => setFilterEmployee(e.target.value)}>
                <option value="all">All Employees</option>
                {employees.filter(e => e.isActive).map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.firstName} {emp.surname}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md mb-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shifts</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Pay</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {employeeSummaries.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p className="font-medium">No shifts recorded</p>
                      <p className="text-sm">Click "Add Shift" or "Upload" to get started</p>
                    </td>
                  </tr>
                ) : (
                  employeeSummaries.map(summary => (
                    <tr key={summary.employee.id} className="hover:bg-gray-50 cursor-pointer" 
                        onClick={() => { setSelectedEmployee(summary.employee); setView('employeeDetail'); }}>
                      <td className="px-4 py-3 text-sm font-medium">{summary.employee.firstName} {summary.employee.surname}</td>
                      <td className="px-4 py-3 text-sm">{summary.employee.roleCategory}</td>
                      <td className="px-4 py-3 text-sm">{summary.shiftCount} shifts</td>
                      <td className="px-4 py-3 text-sm font-medium">{summary.totalHours.toFixed(2)}h</td>
                      <td className="px-4 py-3 text-sm font-semibold text-green-600">${summary.totalPay.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-sm">
                        <button onClick={(e) => { e.stopPropagation(); setSelectedEmployee(summary.employee); setView('employeeDetail'); }} 
                                className="text-blue-600 hover:text-blue-900">
                          View Details →
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {employeeSummaries.length > 0 && (
                <tfoot className="bg-gray-50 border-t-2">
                  <tr>
                    <td colSpan="3" className="px-4 py-3 text-sm font-semibold text-right">TOTALS:</td>
                    <td className="px-4 py-3 text-sm font-bold">{totalHours.toFixed(2)}h</td>
                    <td className="px-4 py-3 text-sm font-bold text-green-600">${totalPay.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimesheetForm({ shift, employees, onSave, onCancel }) {
  const [formData, setFormData] = useState(shift || {
    employeeId: '',
    employeeName: '',
    date: new Date().toISOString().split('T')[0],
    dayOfWeek: '',
    clockIn: '09:00',
    clockOut: '17:00',
    totalHours: 0,
    isWeekend: false,
    isPublicHoliday: false,
    hourlyRate: 0,
    totalPay: 0
  });
  
  const [errors, setErrors] = useState({});
  
  useEffect(() => {
    if (formData.employeeId && formData.date && formData.clockIn && formData.clockOut) {
      const employee = employees.find(e => e.id === formData.employeeId);
      if (employee) {
        const dayOfWeek = getDayOfWeek(formData.date);
        const weekend = isWeekend(formData.date);
        const hours = parseFloat(calculateHours(formData.clockIn, formData.clockOut));
        
        // Determine rate: PH > Weekend > Weekday
        let rate;
        if (formData.isPublicHoliday) {
          rate = employee.currentPHRate || 0;
        } else if (weekend) {
          rate = employee.currentWeekendRate;
        } else {
          rate = employee.currentWeekdayRate;
        }
        
        const pay = hours * rate;
        
        setFormData(prev => ({
          ...prev,
          employeeName: `${employee.firstName} ${employee.surname}`,
          dayOfWeek,
          isWeekend: weekend,
          totalHours: hours,
          hourlyRate: rate,
          totalPay: pay
        }));
      }
    }
  }, [formData.employeeId, formData.date, formData.clockIn, formData.clockOut, formData.isPublicHoliday, employees]);
  
  const validate = () => {
    const newErrors = {};
    if (!formData.employeeId) newErrors.employeeId = 'Employee is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.clockIn) newErrors.clockIn = 'Clock in time is required';
    if (!formData.clockOut) newErrors.clockOut = 'Clock out time is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validate()) {
      onSave(formData);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onCancel}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">{shift ? 'Edit Shift' : 'Add New Shift'}</h1>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Employee *</label>
              <select className={`w-full px-3 py-2 border rounded-lg ${errors.employeeId ? 'border-red-500' : 'border-gray-300'}`}
                value={formData.employeeId} onChange={(e) => setFormData({...formData, employeeId: e.target.value})}>
                <option value="">Select Employee</option>
                {employees.filter(e => e.isActive).map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.firstName} {emp.surname} - {emp.role}</option>
                ))}
              </select>
              {errors.employeeId && <p className="mt-1 text-sm text-red-600">{errors.employeeId}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Date *</label>
              <input type="date" className={`w-full px-3 py-2 border rounded-lg ${errors.date ? 'border-red-500' : 'border-gray-300'}`}
                value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
              {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
            </div>
            
            <div>
              <label className="flex items-center mt-6">
                <input type="checkbox" className="mr-2 w-4 h-4"
                  checked={formData.isPublicHoliday}
                  onChange={(e) => setFormData({...formData, isPublicHoliday: e.target.checked})} />
                <span className="text-sm font-medium">Public Holiday</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">Check if this shift is on a public holiday (uses PH rate)</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Clock In *</label>
                <input type="time" className={`w-full px-3 py-2 border rounded-lg ${errors.clockIn ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.clockIn} onChange={(e) => setFormData({...formData, clockIn: e.target.value})} />
                {errors.clockIn && <p className="mt-1 text-sm text-red-600">{errors.clockIn}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Clock Out *</label>
                <input type="time" className={`w-full px-3 py-2 border rounded-lg ${errors.clockOut ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.clockOut} onChange={(e) => setFormData({...formData, clockOut: e.target.value})} />
                {errors.clockOut && <p className="mt-1 text-sm text-red-600">{errors.clockOut}</p>}
              </div>
            </div>
            
            {formData.employeeId && formData.date && formData.clockIn && formData.clockOut && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-blue-900">Calculated Details:</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Day:</p>
                    <p className="font-medium">{formData.dayOfWeek} {formData.isWeekend && '(Weekend)'} {formData.isPublicHoliday && '🎉 (Public Holiday)'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total Hours:</p>
                    <p className="font-medium">{formData.totalHours} hours</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Hourly Rate:</p>
                    <p className="font-medium">${formData.hourlyRate.toFixed(2)}/hr {formData.isPublicHoliday && '(PH Rate)'}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total Pay:</p>
                    <p className="font-semibold text-green-600 text-lg">${formData.totalPay.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
            <button onClick={onCancel} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
            <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center">
              <Save className="w-4 h-4 mr-2" />
              {shift ? 'Update' : 'Add'} Shift
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimesheetUpload({ employees, onImport, onCancel }) {
  const [parsedData, setParsedData] = useState([]);
  const [errors, setErrors] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [uploadError, setUploadError] = useState('');
  
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadError('');
    
    try {
      // Read the Excel file
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      // Parse the data
      parseTimesheetData(jsonData);
      
    } catch (error) {
      setUploadError('Error reading file: ' + error.message);
    }
  };
  
  const parseTimesheetData = (data) => {
    const shifts = [];
    const errorList = [];
    const headerRow = 6; // Data starts at row 7 (0-indexed)
    
    // Loop through each employee row
    for (let i = headerRow + 1; i < data.length; i++) {
      const row = data[i];
      if (!row[0] || row[0] === '') continue; // Skip empty rows
      
      const firstName = row[0].trim();
      
      // Match employee by first name (case-insensitive)
      const employee = employees.find(e => 
        e.firstName.toLowerCase() === firstName.toLowerCase()
      );
      
      if (!employee) {
        errorList.push(`Row ${i + 1}: Employee "${firstName}" not found in system`);
        continue;
      }
      
      // Date columns matching your Excel: Sep 29 - Oct 5, 2025
      const dayColumns = [
        { index: 1, date: '2025-09-29', day: 'Monday' },
        { index: 2, date: '2025-09-30', day: 'Tuesday' },
        { index: 3, date: '2025-10-01', day: 'Wednesday' },
        { index: 4, date: '2025-10-02', day: 'Thursday' },
        { index: 5, date: '2025-10-03', day: 'Friday' },
        { index: 6, date: '2025-10-04', day: 'Saturday' },
        { index: 7, date: '2025-10-05', day: 'Sunday' }
      ];
      
      dayColumns.forEach(({ index, date, day }) => {
        const cellValue = row[index];
        if (!cellValue || cellValue === 'None') return;
        
        // Parse time entries: "HH:MM:SS - HH:MM:SS"
        const timeEntries = String(cellValue).match(/(\d{2}:\d{2}:\d{2})\s*-\s*(\d{2}:\d{2}:\d{2})/g);
        
        if (timeEntries) {
          timeEntries.forEach(entry => {
            const [clockIn, clockOut] = entry.split('-').map(t => t.trim().substring(0, 5));
            const weekend = isWeekend(date);
            const hours = parseFloat(calculateHours(clockIn, clockOut));
            const rate = weekend ? employee.currentWeekendRate : employee.currentWeekdayRate;
            
            shifts.push({
              id: generateId(),
              employeeId: employee.id,
              employeeName: `${employee.firstName} ${employee.surname}`,
              date,
              dayOfWeek: day,
              clockIn,
              clockOut,
              totalHours: hours,
              isWeekend: weekend,
              isPublicHoliday: false,
              hourlyRate: rate,
              totalPay: hours * rate,
              editable: true
            });
          });
        }
      });
    }
    
    setParsedData(shifts);
    setErrors(errorList);
    setShowPreview(true);
  };
  
  const handleEditShift = (index, field, value) => {
    const updated = [...parsedData];
    updated[index][field] = value;
    
    if (field === 'clockIn' || field === 'clockOut') {
      const hours = parseFloat(calculateHours(updated[index].clockIn, updated[index].clockOut));
      updated[index].totalHours = hours;
      updated[index].totalPay = hours * updated[index].hourlyRate;
    }
    
    setParsedData(updated);
  };
  
  const handleImport = () => {
    const shiftsToImport = parsedData.map(({ editable, ...shift }) => shift);
    onImport(shiftsToImport);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center mb-6">
          <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onCancel}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Upload Timesheet</h1>
        </div>
        
        {!showPreview ? (
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="text-center">
              <Upload className="w-16 h-16 mx-auto mb-4 text-blue-500" />
              <h2 className="text-xl font-semibold mb-2">Upload Excel Timesheet</h2>
              <p className="text-gray-600 mb-6">Select your timesheet file (.xlsx, .xls)</p>
              
              {uploadError && (
                <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  {uploadError}
                </div>
              )}
              
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700">
                <Upload className="w-5 h-5 mr-2" />
                Choose File
              </label>
              
              <div className="mt-8 text-left bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">📋 File Requirements:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Employee names must match first names in Employee Records</li>
                  <li>• Time format: HH:MM:SS - HH:MM:SS (24-hour)</li>
                  <li>• Multiple shifts per day will be split automatically</li>
                  <li>• You'll be able to review and edit before importing</li>
                </ul>
                
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Excel parsing requires SheetJS library. In your local app, make sure you've run: <code className="bg-yellow-100 px-2 py-1 rounded">npm install xlsx</code>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <h3 className="font-semibold text-red-900 mb-2">⚠️ Notices:</h3>
                <ul className="text-sm text-red-700 space-y-1">
                  {errors.map((err, i) => (
                    <li key={i}>• {err}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Preview & Edit ({parsedData.length} shifts)</h2>
                <div className="flex space-x-3">
                  <button onClick={onCancel} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
                  <button onClick={handleImport} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                    disabled={parsedData.length === 0}>
                    <Download className="w-4 h-4 mr-2" />
                    Import {parsedData.length} Shifts
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Employee</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Day</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Clock In</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Clock Out</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Hours</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Rate</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Pay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {parsedData.map((shift, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-3 py-2 text-sm">{shift.employeeName}</td>
                        <td className="px-3 py-2 text-sm">{new Date(shift.date).toLocaleDateString()}</td>
                        <td className="px-3 py-2 text-sm">{shift.dayOfWeek}</td>
                        <td className="px-3 py-2">
                          <input type="time" className="px-2 py-1 border rounded text-sm" value={shift.clockIn}
                            onChange={(e) => handleEditShift(index, 'clockIn', e.target.value)} />
                        </td>
                        <td className="px-3 py-2">
                          <input type="time" className="px-2 py-1 border rounded text-sm" value={shift.clockOut}
                            onChange={(e) => handleEditShift(index, 'clockOut', e.target.value)} />
                        </td>
                        <td className="px-3 py-2 text-sm font-medium">{shift.totalHours}h</td>
                        <td className="px-3 py-2 text-sm">${shift.hourlyRate.toFixed(2)}</td>
                        <td className="px-3 py-2 text-sm font-semibold text-green-600">${shift.totalPay.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TimesheetSummary({ timesheets, employees, onBack }) {
  const [selectedWeek, setSelectedWeek] = useState('');
  
  useEffect(() => {
    if (timesheets.length > 0) {
      const latestDate = timesheets.reduce((latest, shift) => 
        shift.date > latest ? shift.date : latest, timesheets[0].date);
      setSelectedWeek(getWeekStart(latestDate));
    }
  }, [timesheets]);
  
  const weeks = [...new Set(timesheets.map(s => getWeekStart(s.date)))].sort().reverse();
  
  const filteredShifts = timesheets.filter(shift => 
    getWeekStart(shift.date) === selectedWeek
  );
  
  const employeeSummary = employees.map(emp => {
    const empShifts = filteredShifts.filter(s => s.employeeId === emp.id);
    const dayHours = {
      Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, 
      Friday: 0, Saturday: 0, Sunday: 0
    };
    
    empShifts.forEach(shift => {
      dayHours[shift.dayOfWeek] += parseFloat(shift.totalHours);
    });
    
    const totalHours = Object.values(dayHours).reduce((sum, h) => sum + h, 0);
    const totalWages = empShifts.reduce((sum, s) => sum + s.totalPay, 0);
    
    return {
      employee: emp,
      dayHours,
      totalHours,
      totalWages,
      shifts: empShifts.length
    };
  }).filter(summary => summary.shifts > 0);
  
  const grandTotalHours = employeeSummary.reduce((sum, s) => sum + s.totalHours, 0);
  const grandTotalWages = employeeSummary.reduce((sum, s) => sum + s.totalWages, 0);
  
  const exportToExcel = () => {
    // Create export data
    const exportData = [];
    
    // Add title row
    exportData.push(['Weekly Timesheet Summary']);
    exportData.push([`Week: ${getWeekRange(selectedWeek)}`]);
    exportData.push([]); // Empty row
    
    // Add headers
    exportData.push([
      'Employee',
      'Team',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
      'Total Hours',
      'Total Wages ($)'
    ]);
    
    // Add employee data
    employeeSummary.forEach(summary => {
      exportData.push([
        `${summary.employee.firstName} ${summary.employee.surname}`,
        summary.employee.roleCategory,
        summary.dayHours.Monday.toFixed(1),
        summary.dayHours.Tuesday.toFixed(1),
        summary.dayHours.Wednesday.toFixed(1),
        summary.dayHours.Thursday.toFixed(1),
        summary.dayHours.Friday.toFixed(1),
        summary.dayHours.Saturday.toFixed(1),
        summary.dayHours.Sunday.toFixed(1),
        summary.totalHours.toFixed(2),
        summary.totalWages.toFixed(2)
      ]);
    });
    
    // Add totals row
    exportData.push([
      'GRAND TOTALS',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      grandTotalHours.toFixed(2),
      grandTotalWages.toFixed(2)
    ]);
    
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(exportData);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 20 },  // Employee
      { wch: 10 },  // Team
      { wch: 8 },   // Mon
      { wch: 8 },   // Tue
      { wch: 8 },   // Wed
      { wch: 8 },   // Thu
      { wch: 8 },   // Fri
      { wch: 8 },   // Sat
      { wch: 8 },   // Sun
      { wch: 12 },  // Total Hours
      { wch: 15 }   // Total Wages
    ];
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Weekly Summary');
    
    // Generate filename with date
    const filename = `Timesheet_Summary_${selectedWeek}.xlsx`;
    
    // Download file
    XLSX.writeFile(wb, filename);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold">Weekly Summary</h1>
          </div>
          
          <button onClick={exportToExcel} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Download className="w-5 h-5 mr-2" />
            Export to Excel
          </button>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Week</label>
          <select className="w-full md:w-96 px-3 py-2 border border-gray-300 rounded-lg"
            value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)}>
            {weeks.map(week => (
              <option key={week} value={week}>{getWeekRange(week)}</option>
            ))}
          </select>
        </div>
        
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Mon</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Tue</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Wed</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Thu</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Fri</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Sat</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Sun</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Wages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {employeeSummary.length === 0 ? (
                  <tr>
                    <td colSpan="11" className="px-6 py-12 text-center text-gray-500">
                      <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                      <p className="font-medium">No shifts for selected week</p>
                      <p className="text-sm">Add shifts or select a different week</p>
                    </td>
                  </tr>
                ) : (
                  employeeSummary.map(summary => (
                    <tr key={summary.employee.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium">{summary.employee.firstName} {summary.employee.surname}</td>
                      <td className="px-4 py-3 text-sm">{summary.employee.roleCategory}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Monday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Tuesday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Wednesday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Thursday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Friday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Saturday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm text-center">{summary.dayHours.Sunday.toFixed(1)}</td>
                      <td className="px-4 py-3 text-sm font-semibold">{summary.totalHours.toFixed(2)}h</td>
                      <td className="px-4 py-3 text-sm font-semibold text-green-600">${summary.totalWages.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              {employeeSummary.length > 0 && (
                <tfoot className="bg-gray-50 border-t-2">
                  <tr>
                    <td colSpan="9" className="px-4 py-3 text-sm font-bold text-right">GRAND TOTALS:</td>
                    <td className="px-4 py-3 text-sm font-bold">{grandTotalHours.toFixed(2)}h</td>
                    <td className="px-4 py-3 text-sm font-bold text-green-600">${grandTotalWages.toFixed(2)}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EMPLOYEE TIMESHEET DETAIL VIEW
// ============================================================================

function EmployeeTimesheetDetail({ employee, shifts, onBack, onEditShift, onDeleteShift }) {
  const [showPayslip, setShowPayslip] = useState(false);
  const totalHours = shifts.reduce((sum, s) => sum + parseFloat(s.totalHours), 0);
  const totalPay = shifts.reduce((sum, s) => sum + s.totalPay, 0);
  
  // Calculate weekday and weekend breakdown
  const weekdayShifts = shifts.filter(s => !s.isWeekend && !s.isPublicHoliday);
  const weekendShifts = shifts.filter(s => s.isWeekend && !s.isPublicHoliday);
  const phShifts = shifts.filter(s => s.isPublicHoliday);
  
  const weekdayHours = weekdayShifts.reduce((sum, s) => sum + parseFloat(s.totalHours), 0);
  const weekendHours = weekendShifts.reduce((sum, s) => sum + parseFloat(s.totalHours), 0);
  const phHours = phShifts.reduce((sum, s) => sum + parseFloat(s.totalHours), 0);
  
  const weekdayPay = weekdayShifts.reduce((sum, s) => sum + s.totalPay, 0);
  const weekendPay = weekendShifts.reduce((sum, s) => sum + s.totalPay, 0);
  const phPay = phShifts.reduce((sum, s) => sum + s.totalPay, 0);
  
  const dateRange = shifts.length > 0 ? {
    startDate: shifts.reduce((min, s) => s.date < min ? s.date : min, shifts[0].date),
    endDate: shifts.reduce((max, s) => s.date > max ? s.date : max, shifts[0].date)
  } : null;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button className="p-2 rounded-lg hover:bg-white/50 mr-3" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">{employee.firstName} {employee.surname} - Timesheets</h1>
              <p className="text-gray-600 text-sm">{shifts.length} shifts • {totalHours.toFixed(2)} hours • ${totalPay.toFixed(2)} total pay</p>
            </div>
          </div>
          
          <button className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700" onClick={() => setShowPayslip(true)}>
            <Download className="w-5 h-5 mr-2" />
            Generate Payslip
          </button>
        </div>
        
        <div className="bg-white rounded-lg shadow-md">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Day</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clock In</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Clock Out</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Pay</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {shifts.map(shift => (
                  <tr key={shift.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{new Date(shift.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        shift.isPublicHoliday ? 'bg-red-100 text-red-800' :
                        shift.isWeekend ? 'bg-purple-100 text-purple-800' : 
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {shift.dayOfWeek} {shift.isPublicHoliday && '🎉'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono">{shift.clockIn}</td>
                    <td className="px-4 py-3 text-sm font-mono">{shift.clockOut}</td>
                    <td className="px-4 py-3 text-sm font-medium">{shift.totalHours}h</td>
                    <td className="px-4 py-3 text-sm">${shift.hourlyRate.toFixed(2)}/hr</td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-600">${shift.totalPay.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-sm">
                      <button onClick={() => onEditShift(shift)} className="text-blue-600 hover:text-blue-900 mr-3">
                        <Edit2 className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => onDeleteShift(shift.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t-2">
                <tr>
                  <td colSpan="4" className="px-4 py-3 text-sm font-semibold text-right">TOTALS:</td>
                  <td className="px-4 py-3 text-sm font-bold">{totalHours.toFixed(2)}h</td>
                  <td className="px-4 py-3"></td>
                  <td className="px-4 py-3 text-sm font-bold text-green-600">${totalPay.toFixed(2)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EMPLOYEE MODULE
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
          phRate: employeeData.currentPHRate,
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
          currentPHRate: rateChange.phRate,
          payRateHistory: [rateChange, ...emp.payRateHistory]
        };
      }
      return emp;
    }));
  };
  
  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.firstName} ${emp.surname}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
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
              <input type="text" placeholder="Name or Employee ID..." className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="all">All Roles</option>
                <option value="Waiter">Waiter</option>
                <option value="Runner">Runner</option>
                <option value="Kitchen Hand">Kitchen Hand</option>
                <option value="Chef">Chef</option>
                <option value="Manager">Manager</option>
                <option value="Owner">Owner</option>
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Team</th>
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
                    <td colSpan="9" className="px-6 py-12 text-center text-gray-500">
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{employee.firstName} {employee.surname}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{employee.roleCategory}</td>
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
    firstName: '',
    surname: '',
    roleCategory: 'FOH',
    role: 'Waiter',
    hireDate: new Date().toISOString().split('T')[0],
    contactInfo: { phone: '', email: '', emergencyContactName: '', emergencyContactPhone: '' },
    currentWeekdayRate: '',
    currentWeekendRate: '',
    currentPHRate: '',
    isActive: true
  });
  
  const [errors, setErrors] = useState({});
  
  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.surname.trim()) newErrors.surname = 'Surname is required';
    if (!formData.hireDate) newErrors.hireDate = 'Hire date is required';
    if (!formData.currentWeekdayRate || parseFloat(formData.currentWeekdayRate) <= 0) newErrors.currentWeekdayRate = 'Valid rate required';
    if (!formData.currentWeekendRate || parseFloat(formData.currentWeekendRate) <= 0) newErrors.currentWeekendRate = 'Valid rate required';
    if (!formData.currentPHRate || parseFloat(formData.currentPHRate) <= 0) newErrors.currentPHRate = 'Valid rate required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validate()) {
      onSave({
        ...formData,
        currentWeekdayRate: parseFloat(formData.currentWeekdayRate),
        currentWeekendRate: parseFloat(formData.currentWeekendRate),
        currentPHRate: parseFloat(formData.currentPHRate)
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
                <label className="block text-sm font-medium mb-2">First Name *</label>
                <input type="text" className={`w-full px-3 py-2 border rounded-lg ${errors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Surname *</label>
                <input type="text" className={`w-full px-3 py-2 border rounded-lg ${errors.surname ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.surname} onChange={(e) => setFormData({...formData, surname: e.target.value})} />
                {errors.surname && <p className="mt-1 text-sm text-red-600">{errors.surname}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Team *</label>
                <select className="w-full px-3 py-2 border rounded-lg" value={formData.roleCategory} onChange={(e) => setFormData({...formData, roleCategory: e.target.value})}>
                  <option value="FOH">FOH</option>
                  <option value="BOH">BOH</option>
                  <option value="Pizza">Pizza</option>
                  <option value="Managers">Managers</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Role *</label>
                <select className="w-full px-3 py-2 border rounded-lg" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                  <option value="Waiter">Waiter</option>
                  <option value="Runner">Runner</option>
                  <option value="Kitchen Hand">Kitchen Hand</option>
                  <option value="Chef">Chef</option>
                  <option value="Manager">Manager</option>
                  <option value="Owner">Owner</option>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <div>
                <label className="block text-sm font-medium mb-2">Public Holiday Rate ($/hour) *</label>
                <input type="number" step="0.01" className={`w-full px-3 py-2 border rounded-lg ${errors.currentPHRate ? 'border-red-500' : 'border-gray-300'}`}
                  value={formData.currentPHRate} onChange={(e) => setFormData({...formData, currentPHRate: e.target.value})} />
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
              <h1 className="text-2xl font-bold">{employee.firstName} {employee.surname}</h1>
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
              <p className="text-sm text-gray-600">Team</p>
              <p className="font-medium">{employee.roleCategory}</p>
            </div>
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
            <div>
              <p className="text-sm text-gray-600">Public Holiday Rate</p>
              <p className="font-medium text-lg">${employee.currentPHRate ? employee.currentPHRate.toFixed(2) : '0.00'}/hr</p>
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PH Rate</th>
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
                    <td className="px-4 py-3 text-sm font-medium">${history.phRate ? history.phRate.toFixed(2) : '0.00'}/hr</td>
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
          currentRates={{weekday: employee.currentWeekdayRate, weekend: employee.currentWeekendRate, ph: employee.currentPHRate || 0}}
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
    phRate: currentRates.ph || 0,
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
            <label className="block text-sm font-medium mb-2">New Public Holiday Rate ($/hour) *</label>
            <input type="number" step="0.01" className="w-full px-3 py-2 border rounded-lg"
              value={formData.phRate} onChange={(e) => setFormData({...formData, phRate: e.target.value})} />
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
          <button onClick={() => onSave({...formData, weekdayRate: parseFloat(formData.weekdayRate), weekendRate: parseFloat(formData.weekendRate), phRate: parseFloat(formData.phRate), changedBy: 'Admin'})}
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
          <p className="text-gray-600">Full 4-level hierarchy coming in Day 5</p>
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