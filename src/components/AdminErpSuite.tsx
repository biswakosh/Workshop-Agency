import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  X,
  Printer,
  ShoppingCart,
  Minus,
  CheckSquare,
  Square,
  Clock,
  UserCheck,
  FileText,
  Building2,
  Tag,
  Star,
  Send,
  MessageSquare,
  TrendingUp,
  Coins,
  Search,
  Edit3
} from 'lucide-react';
import {
  Employee,
  LeaveRequest,
  PayrollRun,
  LedgerTransaction,
  Invoice,
  InventoryItem,
  SalesOrder,
  PurchaseOrder,
  SupportTicket,
  DailyChecklistItem,
  Vendor,
  AttendanceRecord
} from '../types';
import { BillingInvoicesPanel, exportCsvFile } from './AdminBusinessTools';

/* ============================================================================
   1. HRM, ATTENDANCE, LEAVE MANAGEMENT & PAYROLL RUNS
============================================================================ */
interface HrmPayrollPanelProps {
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  payrollRuns: PayrollRun[];
  attendance?: AttendanceRecord[];
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const HrmPayrollPanel: React.FC<HrmPayrollPanelProps> = ({
  employees,
  leaveRequests,
  payrollRuns,
  attendance = [],
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [subTab, setSubTab] = useState<'roster' | 'attendance' | 'leaves' | 'payroll'>('roster');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [selectedPayslipEmp, setSelectedPayslipEmp] = useState<Employee | null>(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showPayrollModal, setShowPayrollModal] = useState(false);

  const [clockStaffId, setClockStaffId] = useState(employees[0]?.id || '');
  const [clockStatus, setClockStatus] = useState<'present' | 'remote' | 'late'>('present');
  const [isClocking, setIsClocking] = useState(false);

  const [empForm, setEmpForm] = useState({
    name: '',
    email: '',
    department: 'Engineering',
    role: '',
    employmentType: 'full-time' as Employee['employmentType'],
    monthlySalary: '6500',
    hireDate: new Date().toISOString().slice(0, 10),
    performanceRating: '4.8',
    emergencyContact: '',
    bankAccount: ''
  });
  const [leaveForm, setLeaveForm] = useState({
    employeeId: '',
    employeeName: '',
    leaveType: 'annual' as LeaveRequest['leaveType'],
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    reason: ''
  });
  const [payrollPeriod, setPayrollPeriod] = useState('December 2026');

  const activeEmployees = employees.filter((e) => e.status !== 'offboarded');
  const monthlyPayroll = activeEmployees.reduce((s, e) => s + e.monthlySalary, 0);
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'pending').length;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAttendance = attendance.filter((a) => a.date === todayStr);
  const departments = ['all', ...Array.from(new Set(employees.map((e) => e.department).filter(Boolean)))];

  const filteredEmployees = employees.filter((e) => {
    const matchDept = deptFilter === 'all' || e.department === deptFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.department.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q) ||
      e.employeeCode.toLowerCase().includes(q);
    return matchDept && matchSearch;
  });

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        ...empForm,
        monthlySalary: Number(empForm.monthlySalary || 0),
        performanceRating: Number(empForm.performanceRating || 4.8)
      })
    });
    if (res.ok) {
      setEmpForm({
        name: '',
        email: '',
        department: 'Engineering',
        role: '',
        employmentType: 'full-time',
        monthlySalary: '6500',
        hireDate: new Date().toISOString().slice(0, 10),
        performanceRating: '4.8',
        emergencyContact: '',
        bankAccount: ''
      });
      setShowAddEmpModal(false);
      await onRefresh();
      onNotice('Team member onboarded to HR directory.');
    } else {
      onError('Could not add employee.');
    }
  };

  const handleSaveEditEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;
    const res = await fetch(`/api/admin/employees/${editingEmp.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingEmp)
    });
    if (res.ok) {
      setEditingEmp(null);
      await onRefresh();
      onNotice(`Updated profile for ${editingEmp.name}.`);
    } else {
      onError('Could not update employee.');
    }
  };

  const handleClockAction = async () => {
    const targetId = clockStaffId || activeEmployees[0]?.id;
    if (!targetId) return;
    setIsClocking(true);
    try {
      const res = await fetch('/api/admin/attendance/clock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({ employeeId: targetId, status: clockStatus })
      });
      if (res.ok) {
        const data = await res.json();
        await onRefresh();
        onNotice(
          data.action === 'clock-out'
            ? `Clocked out ${data.record.employeeName} (${data.record.workHours} hrs logged).`
            : `Clocked in ${data.record.employeeName} (${data.record.status}) at ${data.record.clockIn}.`
        );
      } else {
        onError('Could not log attendance.');
      }
    } finally {
      setIsClocking(false);
    }
  };

  const handleAddLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedEmp = employees.find((emp) => emp.id === leaveForm.employeeId);
    const res = await fetch('/api/admin/leaves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        ...leaveForm,
        employeeName: selectedEmp?.name || leaveForm.employeeName || employees[0]?.name || 'Staff Member'
      })
    });
    if (res.ok) {
      setLeaveForm({
        employeeId: '',
        employeeName: '',
        leaveType: 'annual',
        startDate: new Date().toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        reason: ''
      });
      setShowLeaveModal(false);
      await onRefresh();
      onNotice('Leave request submitted.');
    } else {
      onError('Could not create leave request.');
    }
  };

  const handleRunPayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/payroll/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ period: payrollPeriod })
    });
    if (res.ok) {
      setShowPayrollModal(false);
      await onRefresh();
      onNotice(`Payroll batch generated for ${payrollPeriod}.`);
    } else {
      onError('Could not run payroll.');
    }
  };

  return (
    <div className="space-y-6">
      {/* HRM KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Active Headcount</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{activeEmployees.length}</div>
          <div className="text-xs text-slate-500 mt-1">{employees.length} total profiles</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Monthly Payroll Burn</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
            {currencySymbol}{monthlyPayroll.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">Committed monthly compensation</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Today's Shift Attendance</div>
          <div className="text-2xl font-bold text-blue-700 font-mono-tabular mt-1.5">
            {todayAttendance.length} / {activeEmployees.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Active shift logs today</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Pending Leave Approvals</div>
          <div className={`text-2xl font-bold font-mono-tabular mt-1.5 ${pendingLeaves > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {pendingLeaves}
          </div>
          <div className="text-xs text-slate-500 mt-1">{leaveRequests.length} total requests</div>
        </div>
      </div>

      {/* Subtabs & Primary Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
          {[
            { id: 'roster', label: `Staff Directory (${employees.length})` },
            { id: 'attendance', label: `Time & Attendance (${attendance.length})` },
            { id: 'leaves', label: `Leave Approvals (${leaveRequests.length})` },
            { id: 'payroll', label: `Payroll Runs (${payrollRuns.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === tab.id ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              exportCsvFile(
                'workshop-hr-directory.csv',
                ['Code', 'Name', 'Email', 'Department', 'Role', 'Type', 'MonthlySalary', 'Rating', 'Status', 'HireDate'],
                employees.map((e) => [
                  e.employeeCode,
                  e.name,
                  e.email,
                  e.department,
                  e.role,
                  e.employmentType,
                  e.monthlySalary,
                  e.performanceRating || '5.0',
                  e.status,
                  e.hireDate
                ])
              )
            }
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {subTab === 'roster' && (
            <button
              type="button"
              onClick={() => setShowAddEmpModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Onboard Staff</span>
            </button>
          )}
          {subTab === 'leaves' && (
            <button
              type="button"
              onClick={() => setShowLeaveModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Leave Request</span>
            </button>
          )}
          {subTab === 'payroll' && (
            <button
              type="button"
              onClick={() => setShowPayrollModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Run Payroll Batch</span>
            </button>
          )}
        </div>
      </div>

      {/* SUBTAB 1: STAFF DIRECTORY TABLE */}
      {subTab === 'roster' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
            <div className="flex flex-wrap gap-1 text-xs">
              {departments.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDeptFilter(d)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    deptFilter === d ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {d === 'all' ? 'All Departments' : d}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search code, name, role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white w-56"
              />
            </div>
          </div>

          {filteredEmployees.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No team members match this filter</div>
              <button type="button" onClick={() => setShowAddEmpModal(true)} className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                Onboard Staff
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Code</th>
                    <th className="px-5 py-3 font-semibold">Staff Member</th>
                    <th className="px-5 py-3 font-semibold">Department &amp; Role</th>
                    <th className="px-5 py-3 font-semibold">Type &amp; Hire Date</th>
                    <th className="px-5 py-3 font-semibold">Rating</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Monthly Salary</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono-tabular text-slate-500 whitespace-nowrap">{emp.employeeCode}</td>
                      <td className="px-5 py-3">
                        <div className="font-bold text-slate-950">{emp.name}</div>
                        <div className="text-[11px] text-slate-500">{emp.email}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-slate-900">{emp.role}</div>
                        <div className="text-[11px] text-slate-500">{emp.department}</div>
                      </td>
                      <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                        <span className="capitalize">{emp.employmentType}</span> · <span className="font-mono-tabular">{emp.hireDate}</span>
                      </td>
                      <td className="px-5 py-3 font-mono-tabular text-slate-800 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>{emp.performanceRating || '5.0'}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={emp.status}
                          onChange={async (e) => {
                            await fetch(`/api/admin/employees/${emp.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                              body: JSON.stringify({ status: e.target.value })
                            });
                            await onRefresh();
                          }}
                          className="px-2 py-1 rounded-md border border-slate-300 text-xs bg-white"
                        >
                          <option value="active">Active</option>
                          <option value="on-leave">On Leave</option>
                          <option value="offboarded">Offboarded</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right font-mono-tabular font-bold text-slate-950 whitespace-nowrap">
                        {currencySymbol}{emp.monthlySalary.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedPayslipEmp(emp)}
                            className="px-2.5 py-1 rounded-md border border-slate-300 hover:bg-slate-50 text-xs font-medium text-blue-700 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Payslip</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingEmp({ ...emp })}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label="Edit employee"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/employees/${emp.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                              await onRefresh();
                              onNotice('Employee removed.');
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Delete employee"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: ATTENDANCE & TIME TRACKING */}
      {subTab === 'attendance' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Shift Clock-In &amp; Work Hours Dispatch</span>
              </div>
              <h3 className="text-sm font-bold text-slate-950">Daily Staff Attendance Terminal</h3>
              <p className="text-xs text-slate-500">Select an active team member and shift mode to clock in or complete shift clock-out.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                value={clockStaffId || activeEmployees[0]?.id || ''}
                onChange={(e) => setClockStaffId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white min-w-[200px]"
              >
                {activeEmployees.map((emp) => {
                  const todayRec = attendance.find((a) => a.employeeId === emp.id && a.date === todayStr);
                  const isClockedIn = todayRec && !todayRec.clockOut;
                  return (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} {isClockedIn ? '· On Shift' : ''}
                    </option>
                  );
                })}
              </select>
              <select
                value={clockStatus}
                onChange={(e) => setClockStatus(e.target.value as any)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="present">In-Office (Present)</option>
                <option value="remote">Remote Shift</option>
                <option value="late">Late Check-In</option>
              </select>
              <button
                type="button"
                onClick={handleClockAction}
                disabled={isClocking || activeEmployees.length === 0}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{isClocking ? 'Recording...' : 'Toggle Clock In/Out'}</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-950">Attendance &amp; Timesheet Log ({attendance.length})</h3>
              <button
                type="button"
                onClick={() =>
                  exportCsvFile(
                    'workshop-attendance-log.csv',
                    ['Date', 'Employee', 'ClockIn', 'ClockOut', 'WorkHours', 'Status'],
                    attendance.map((a) => [a.date, a.employeeName, a.clockIn, a.clockOut, a.workHours, a.status])
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Timesheet</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Team Member</th>
                    <th className="px-5 py-3 font-semibold">Clock In</th>
                    <th className="px-5 py-3 font-semibold">Clock Out</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Work Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendance.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                        No attendance logs recorded yet. Use the terminal above to start a shift.
                      </td>
                    </tr>
                  ) : (
                    attendance.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-mono-tabular text-slate-700">{rec.date}</td>
                        <td className="px-5 py-3 font-semibold text-slate-950">{rec.employeeName}</td>
                        <td className="px-5 py-3 font-mono-tabular text-slate-600">{rec.clockIn}</td>
                        <td className="px-5 py-3 font-mono-tabular text-slate-600">{rec.clockOut || 'In Progress'}</td>
                        <td className="px-5 py-3 capitalize font-medium">
                          <span className={rec.status === 'present' ? 'text-emerald-700' : rec.status === 'remote' ? 'text-blue-700' : 'text-amber-700'}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-bold font-mono-tabular text-slate-950">
                          {rec.workHours ? `${rec.workHours} hrs` : '--'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: LEAVE APPROVALS */}
      {subTab === 'leaves' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Employee</th>
                  <th className="px-5 py-3 font-semibold">Leave Type</th>
                  <th className="px-5 py-3 font-semibold">Dates</th>
                  <th className="px-5 py-3 font-semibold">Coverage Notes</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaveRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-bold text-slate-950">{req.employeeName}</td>
                    <td className="px-5 py-3 capitalize text-slate-700">{req.leaveType}</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-600 whitespace-nowrap">
                      {req.startDate} to {req.endDate}
                    </td>
                    <td className="px-5 py-3 text-slate-600 max-w-xs truncate">{req.reason || '—'}</td>
                    <td className="px-5 py-3 capitalize font-semibold">
                      <span className={req.status === 'approved' ? 'text-emerald-700' : req.status === 'rejected' ? 'text-red-700' : 'text-amber-700'}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {req.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/leaves/${req.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                                  body: JSON.stringify({ status: 'approved' })
                                });
                                await onRefresh();
                                onNotice('Leave approved.');
                              }}
                              className="px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/leaves/${req.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                                  body: JSON.stringify({ status: 'rejected' })
                                });
                                await onRefresh();
                                onNotice('Leave rejected.');
                              }}
                              className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/leaves/${req.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                            await onRefresh();
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 4: PAYROLL BATCH RUNS */}
      {subTab === 'payroll' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Pay Period</th>
                  <th className="px-5 py-3 font-semibold">Run Date</th>
                  <th className="px-5 py-3 font-semibold">Recipients</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Disbursement Total</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payrollRuns.map((run) => (
                  <tr key={run.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-bold text-slate-950">{run.period}</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-600">{run.runDate}</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-700">{run.employeeCount} staff</td>
                    <td className="px-5 py-3 capitalize font-semibold">
                      <span className={run.status === 'paid' ? 'text-emerald-700' : 'text-blue-700'}>
                        {run.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-bold text-slate-950">
                      {currencySymbol}{run.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {run.status !== 'paid' ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/payroll/${run.id}/pay`, {
                              method: 'PATCH',
                              headers: { 'x-admin-token': token }
                            });
                            await onRefresh();
                            onNotice('Payroll disbursed & synced to Accounting General Ledger.');
                          }}
                          className="px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Mark Paid &amp; Sync Ledger
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Synced to GL</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ONBOARD EMPLOYEE MODAL */}
      {showAddEmpModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddEmployee} className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Onboard Team Member</h3>
              <button type="button" onClick={() => setShowAddEmpModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Full Name" value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="email" placeholder="Work Email" value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Role / Title" value={empForm.role} onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Department" value={empForm.department} onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <select value={empForm.employmentType} onChange={(e) => setEmpForm({ ...empForm, employmentType: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="full-time">Full-Time</option>
                  <option value="contractor">Contractor</option>
                  <option value="part-time">Part-Time</option>
                </select>
                <input type="number" required min={0} placeholder="Monthly Salary" value={empForm.monthlySalary} onChange={(e) => setEmpForm({ ...empForm, monthlySalary: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="date" value={empForm.hireDate} onChange={(e) => setEmpForm({ ...empForm, hireDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Emergency Contact" value={empForm.emergencyContact} onChange={(e) => setEmpForm({ ...empForm, emergencyContact: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Payout Bank / Account" value={empForm.bankAccount} onChange={(e) => setEmpForm({ ...empForm, bankAccount: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowAddEmpModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Onboard Member</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT EMPLOYEE MODAL */}
      {editingEmp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditEmployee} className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Edit Staff Profile · {editingEmp.employeeCode}</h3>
              <button type="button" onClick={() => setEditingEmp(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required value={editingEmp.name} onChange={(e) => setEditingEmp({ ...editingEmp, name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="email" value={editingEmp.email} onChange={(e) => setEditingEmp({ ...editingEmp, email: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required value={editingEmp.role} onChange={(e) => setEditingEmp({ ...editingEmp, role: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" value={editingEmp.department} onChange={(e) => setEditingEmp({ ...editingEmp, department: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input type="number" min={0} value={editingEmp.monthlySalary} onChange={(e) => setEditingEmp({ ...editingEmp, monthlySalary: Number(e.target.value || 0) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="number" min={1} max={5} step="0.1" value={editingEmp.performanceRating ?? 5} onChange={(e) => setEditingEmp({ ...editingEmp, performanceRating: Number(e.target.value || 5) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <select value={editingEmp.employmentType} onChange={(e) => setEditingEmp({ ...editingEmp, employmentType: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="full-time">Full-Time</option>
                  <option value="contractor">Contractor</option>
                  <option value="part-time">Part-Time</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Emergency Contact" value={editingEmp.emergencyContact || ''} onChange={(e) => setEditingEmp({ ...editingEmp, emergencyContact: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Payout Bank" value={editingEmp.bankAccount || ''} onChange={(e) => setEditingEmp({ ...editingEmp, bankAccount: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingEmp(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* NEW LEAVE MODAL */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddLeave} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Log Leave Request</h3>
              <button type="button" onClick={() => setShowLeaveModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <select value={leaveForm.employeeId} onChange={(e) => setLeaveForm({ ...leaveForm, employeeId: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="">Select Employee...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>
                ))}
              </select>
              <select value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value as any })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                <option value="annual">Annual Leave</option>
                <option value="sick">Sick / Medical</option>
                <option value="remote">Remote Work Window</option>
                <option value="parental">Parental Leave</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" required value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="date" required value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <textarea rows={2} placeholder="Handoff coverage notes..." value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowLeaveModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Submit Request</button>
            </div>
          </form>
        </div>
      )}

      {/* RUN PAYROLL MODAL */}
      {showPayrollModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleRunPayroll} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Run Monthly Payroll Batch</h3>
              <button type="button" onClick={() => setShowPayrollModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                Aggregates {activeEmployees.length} active staff &amp; contractors for <strong className="font-mono-tabular text-slate-950">{currencySymbol}{monthlyPayroll.toLocaleString()}</strong>.
              </p>
              <input type="text" required placeholder="Pay Period (e.g. December 2026)" value={payrollPeriod} onChange={(e) => setPayrollPeriod(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowPayrollModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Generate Batch</button>
            </div>
          </form>
        </div>
      )}

      {/* ITEMIZED PAYSLIP MODAL */}
      {selectedPayslipEmp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-700" />
                <span className="text-xs font-bold text-slate-950">Official Itemized Salary Statement</span>
              </div>
              <button type="button" onClick={() => setSelectedPayslipEmp(null)} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="flex justify-between items-start pb-4 border-b border-slate-200">
                <div>
                  <h4 className="text-base font-bold text-slate-950">{selectedPayslipEmp.name}</h4>
                  <p className="text-slate-600">{selectedPayslipEmp.role} · {selectedPayslipEmp.department}</p>
                  <p className="text-[11px] font-mono-tabular text-slate-500">{selectedPayslipEmp.employeeCode} · {selectedPayslipEmp.email}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular font-bold text-slate-950">PAY-{selectedPayslipEmp.employeeCode}-202611</div>
                  <div className="text-[11px] text-slate-500">Period: November 2026</div>
                  <div className="text-[11px] text-slate-500">{selectedPayslipEmp.bankAccount || 'Corporate Direct Payout'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="font-bold text-slate-950 pb-1.5 border-b border-slate-200">Gross Earnings</div>
                  <div className="flex justify-between text-slate-600">
                    <span>Basic Salary (70%)</span>
                    <span className="font-mono-tabular font-semibold text-slate-950">{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.7).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Housing Allowance (20%)</span>
                    <span className="font-mono-tabular font-semibold text-slate-950">{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.2).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Transport Stipend (10%)</span>
                    <span className="font-mono-tabular font-semibold text-slate-950">{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.1).toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-950">
                    <span>Total Gross</span>
                    <span className="font-mono-tabular">{currencySymbol}{selectedPayslipEmp.monthlySalary.toLocaleString()}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-bold text-slate-950 pb-1.5 border-b border-slate-200">Statutory Deductions</div>
                  <div className="flex justify-between text-slate-600">
                    <span>Withholding Tax (12%)</span>
                    <span className="font-mono-tabular font-semibold text-red-700">-{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.12).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Social Security (5%)</span>
                    <span className="font-mono-tabular font-semibold text-red-700">-{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.05).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Group Health (3%)</span>
                    <span className="font-mono-tabular font-semibold text-red-700">-{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.03).toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-red-700">
                    <span>Total Deductions</span>
                    <span className="font-mono-tabular">-{currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.2).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-950">Net Remitted Compensation</div>
                  <div className="text-[11px] text-slate-500">Deposited via Automated Clearing House</div>
                </div>
                <div className="text-xl font-bold font-mono-tabular text-emerald-700">
                  {currencySymbol}{Math.round(selectedPayslipEmp.monthlySalary * 0.8).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setSelectedPayslipEmp(null)} className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">Close</button>
              <button type="button" onClick={() => window.print()} className="px-4 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-3.5 h-3.5" />
                <span>Print Payslip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   2. ACCOUNTING, GENERAL LEDGER & CLIENT BILLING
============================================================================ */
interface AccountingFinancePanelProps {
  ledgerTransactions: LedgerTransaction[];
  invoices: Invoice[];
  brandName: string;
  brandAddress: string;
  brandEmail: string;
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AccountingFinancePanel: React.FC<AccountingFinancePanelProps> = ({
  ledgerTransactions,
  invoices,
  brandName,
  brandAddress,
  brandEmail,
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [view, setView] = useState<'ledger' | 'pnl' | 'invoices'>('ledger');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [search, setSearch] = useState('');
  const [showPostModal, setShowPostModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LedgerTransaction | null>(null);

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: 'expense' as 'income' | 'expense',
    category: 'Cloud & Infrastructure',
    description: '',
    account: 'Operating Checking',
    amount: '',
    reference: ''
  });

  const grossIncome = ledgerTransactions.filter((l) => l.type === 'income').reduce((s, l) => s + l.amount, 0);
  const totalExpenses = ledgerTransactions.filter((l) => l.type === 'expense').reduce((s, l) => s + l.amount, 0);
  const netProfit = grossIncome - totalExpenses;
  const netMarginPct = grossIncome > 0 ? Math.round((netProfit / grossIncome) * 1000) / 10 : 0;

  const visibleEntries = ledgerTransactions.filter((l) => {
    const matchType = typeFilter === 'all' || l.type === typeFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      l.description.toLowerCase().includes(q) ||
      l.category.toLowerCase().includes(q) ||
      l.reference.toLowerCase().includes(q) ||
      l.account.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  const retainerIncome = ledgerTransactions.filter((l) => l.type === 'income' && (l.category.toLowerCase().includes('retainer') || l.category.toLowerCase().includes('advisory'))).reduce((s, l) => s + l.amount, 0) || Math.round(grossIncome * 0.45);
  const saasIncome = ledgerTransactions.filter((l) => l.type === 'income' && l.category.toLowerCase().includes('saas')).reduce((s, l) => s + l.amount, 0) || Math.round(grossIncome * 0.35);
  const posIncome = ledgerTransactions.filter((l) => l.type === 'income' && (l.category.toLowerCase().includes('pos') || l.category.toLowerCase().includes('hardware'))).reduce((s, l) => s + l.amount, 0) || Math.round(grossIncome * 0.2);

  const payrollExpense = ledgerTransactions.filter((l) => l.type === 'expense' && l.category.toLowerCase().includes('payroll')).reduce((s, l) => s + l.amount, 0) || Math.round(totalExpenses * 0.75);
  const cloudExpense = ledgerTransactions.filter((l) => l.type === 'expense' && (l.category.toLowerCase().includes('cloud') || l.category.toLowerCase().includes('infrastructure'))).reduce((s, l) => s + l.amount, 0) || Math.round(totalExpenses * 0.15);
  const generalOpex = Math.max(0, totalExpenses - payrollExpense - cloudExpense);

  const cogs = Math.round(posIncome * 0.52);
  const grossMargin = grossIncome - cogs;
  const grossMarginPct = grossIncome > 0 ? Math.round((grossMargin / grossIncome) * 1000) / 10 : 0;

  const handleRecordEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/ledger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ ...form, amount: Number(form.amount || 0) })
    });
    if (res.ok) {
      setForm({
        date: new Date().toISOString().slice(0, 10),
        type: 'expense',
        category: 'Cloud & Infrastructure',
        description: '',
        account: 'Operating Checking',
        amount: '',
        reference: ''
      });
      setShowPostModal(false);
      await onRefresh();
      onNotice('Journal entry posted to General Ledger.');
    } else {
      onError('Could not post ledger entry.');
    }
  };

  const handleSaveEditEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    const res = await fetch(`/api/admin/ledger/${editingEntry.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingEntry)
    });
    if (res.ok) {
      setEditingEntry(null);
      await onRefresh();
      onNotice('Ledger entry updated.');
    } else {
      onError('Could not update ledger entry.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setView('ledger')}
            className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
              view === 'ledger' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            General Ledger ({ledgerTransactions.length})
          </button>
          <button
            type="button"
            onClick={() => setView('pnl')}
            className={`px-3 py-1.5 rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              view === 'pnl' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
            <span>P&amp;L Statement</span>
          </button>
          <button
            type="button"
            onClick={() => setView('invoices')}
            className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
              view === 'invoices' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            Invoices &amp; Receivables ({invoices.length})
          </button>
        </div>

        {view === 'ledger' && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                exportCsvFile(
                  'workshop-general-ledger.csv',
                  ['Date', 'Type', 'Category', 'Description', 'Account', 'Reference', 'Amount', 'Status'],
                  ledgerTransactions.map((l) => [l.date, l.type, l.category, l.description, l.account, l.reference, l.amount, l.status])
                )
              }
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPostModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post Journal Entry</span>
            </button>
          </div>
        )}
      </div>

      {view === 'ledger' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-medium text-slate-500">Gross Revenue / Inflow</div>
              <div className="text-2xl font-bold text-emerald-700 font-mono-tabular mt-1.5">
                {currencySymbol}{grossIncome.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1">Cleared &amp; pending inflows</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-medium text-slate-500">Operating Expenses &amp; Payroll</div>
              <div className="text-2xl font-bold text-red-700 font-mono-tabular mt-1.5">
                {currencySymbol}{totalExpenses.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1">Total posted outflows</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="text-xs font-medium text-slate-500">Net Operating Position ({netMarginPct}%)</div>
              <div className={`text-2xl font-bold font-mono-tabular mt-1.5 ${netProfit >= 0 ? 'text-slate-950' : 'text-amber-700'}`}>
                {netProfit < 0 ? '-' : ''}{currencySymbol}{Math.abs(netProfit).toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1">Real-time ledger balance</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
              <div className="inline-flex gap-1 p-1 bg-slate-200/70 rounded-lg text-xs">
                {['all', 'income', 'expense'].map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setTypeFilter(tp as any)}
                    className={`px-3 py-1 rounded-md capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                      typeFilter === tp ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search reference, memo, category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white w-60"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Date &amp; Ref</th>
                    <th className="px-5 py-3 font-semibold">Description</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Account</th>
                    <th className="px-5 py-3 font-semibold">Reconciliation</th>
                    <th className="px-5 py-3 font-semibold text-right">Amount</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono-tabular whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{entry.date}</div>
                        <div className="text-[11px] text-slate-500">{entry.reference}</div>
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-950 max-w-xs truncate">{entry.description}</td>
                      <td className="px-5 py-3 text-slate-600">{entry.category}</td>
                      <td className="px-5 py-3 text-slate-600">{entry.account}</td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/ledger/${entry.id}`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                              body: JSON.stringify({ status: entry.status === 'cleared' ? 'pending' : 'cleared' })
                            });
                            await onRefresh();
                          }}
                          className={`px-2 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                            entry.status === 'cleared'
                              ? 'border-emerald-200 text-emerald-800 bg-emerald-50/50'
                              : 'border-amber-200 text-amber-800 bg-amber-50/50'
                          }`}
                        >
                          {entry.status === 'cleared' ? 'Cleared' : 'Pending'}
                        </button>
                      </td>
                      <td className={`px-5 py-3 text-right font-mono-tabular font-bold whitespace-nowrap ${entry.type === 'income' ? 'text-emerald-700' : 'text-red-700'}`}>
                        {entry.type === 'income' ? '+' : '-'}{currencySymbol}{entry.amount.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingEntry({ ...entry })}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label="Edit ledger entry"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/ledger/${entry.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                              await onRefresh();
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'pnl' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50">
            <div>
              <div className="text-xs font-semibold text-blue-700">Financial Statement of Operations</div>
              <h3 className="text-base font-bold text-slate-950 mt-0.5">{brandName} — Statement of Profit &amp; Loss (P&amp;L)</h3>
              <p className="text-xs text-slate-500">Accrual reconciliation across Advisory Retainers, SaaS Licenses, POS Retail &amp; Operating Costs.</p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Statement</span>
            </button>
          </div>

          <div className="p-6 space-y-6 text-xs">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-slate-200 pb-6">
              <div>
                <div className="text-slate-500">Gross Revenues</div>
                <div className="text-xl font-bold font-mono-tabular text-emerald-700 mt-1">{currencySymbol}{grossIncome.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-slate-500">Gross Margin</div>
                <div className="text-xl font-bold font-mono-tabular text-slate-950 mt-1">
                  {currencySymbol}{grossMargin.toLocaleString()} <span className="text-xs font-semibold text-blue-700">({grossMarginPct}%)</span>
                </div>
              </div>
              <div>
                <div className="text-slate-500">Operating Expenses</div>
                <div className="text-xl font-bold font-mono-tabular text-red-700 mt-1">{currencySymbol}{totalExpenses.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-slate-500">Net Operating Profit</div>
                <div className="text-xl font-bold font-mono-tabular text-emerald-700 mt-1">
                  {currencySymbol}{netProfit.toLocaleString()} <span className="text-xs">({netMarginPct}%)</span>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
              <div className="bg-slate-50 px-5 py-3 font-bold text-slate-950 flex justify-between">
                <span>1. Operating Revenues</span>
                <span className="font-mono-tabular">{currencySymbol}{grossIncome.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>Enterprise Consulting &amp; Advisory Retainers</span>
                <span className="font-mono-tabular font-medium">{currencySymbol}{retainerIncome.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>SaaS Enterprise Seat Licensing &amp; Recurring Subscriptions</span>
                <span className="font-mono-tabular font-medium">{currencySymbol}{saasIncome.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>POS Hardware Packages &amp; Direct Sales</span>
                <span className="font-mono-tabular font-medium">{currencySymbol}{posIncome.toLocaleString()}</span>
              </div>

              <div className="bg-slate-50 px-5 py-3 font-bold text-slate-950 flex justify-between">
                <span>2. Cost of Sales &amp; Direct Fulfillment (COGS)</span>
                <span className="font-mono-tabular text-red-700">-{currencySymbol}{cogs.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>Hardware Procurement &amp; Merchant Settlement</span>
                <span className="font-mono-tabular text-red-600">-{currencySymbol}{cogs.toLocaleString()}</span>
              </div>

              <div className="bg-blue-50/40 px-5 py-3 font-bold text-slate-950 flex justify-between">
                <span>Gross Profit (Revenues - COGS)</span>
                <span className="font-mono-tabular text-blue-800">{currencySymbol}{grossMargin.toLocaleString()} ({grossMarginPct}%)</span>
              </div>

              <div className="bg-slate-50 px-5 py-3 font-bold text-slate-950 flex justify-between">
                <span>3. Operating Expenses (OPEX)</span>
                <span className="font-mono-tabular text-red-700">-{currencySymbol}{totalExpenses.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>Executive, Engineering &amp; Staff Payroll Disbursements</span>
                <span className="font-mono-tabular text-red-600">-{currencySymbol}{payrollExpense.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>Multi-Region Cloud Hosting, Infrastructure &amp; Security Audits</span>
                <span className="font-mono-tabular text-red-600">-{currencySymbol}{cloudExpense.toLocaleString()}</span>
              </div>
              <div className="px-5 py-2.5 flex justify-between text-slate-700 pl-8">
                <span>General Operations &amp; Workspace Administration</span>
                <span className="font-mono-tabular text-red-600">-{currencySymbol}{generalOpex.toLocaleString()}</span>
              </div>

              <div className="bg-emerald-50/70 px-5 py-3.5 font-bold text-sm text-emerald-950 flex justify-between">
                <span>Net Operating Profit / (Loss)</span>
                <span className="font-mono-tabular">{currencySymbol}{netProfit.toLocaleString()} ({netMarginPct}%)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'invoices' && (
        <BillingInvoicesPanel
          invoices={invoices}
          brandName={brandName}
          brandAddress={brandAddress}
          brandEmail={brandEmail}
          currencySymbol={currencySymbol}
          token={token}
          onRefresh={onRefresh}
          onNotice={onNotice}
          onError={onError}
        />
      )}

      {/* POST JOURNAL ENTRY MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleRecordEntry} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Post General Ledger Entry</h3>
              <button type="button" onClick={() => setShowPostModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="income">Income (+)</option>
                  <option value="expense">Expense (-)</option>
                </select>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <input type="text" required placeholder="Category (e.g. SaaS, Cloud, Tax, Advisory)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="text" required placeholder="Memo / Transaction Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" required min={1} step="0.01" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="text" placeholder="Account" value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowPostModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Post Transaction</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT LEDGER ENTRY MODAL */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditEntry} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Edit Ledger Entry · {editingEntry.reference}</h3>
              <button type="button" onClick={() => setEditingEntry(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <select value={editingEntry.type} onChange={(e) => setEditingEntry({ ...editingEntry, type: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="income">Income (+)</option>
                  <option value="expense">Expense (-)</option>
                </select>
                <input type="date" value={editingEntry.date} onChange={(e) => setEditingEntry({ ...editingEntry, date: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <input type="text" required value={editingEntry.category} onChange={(e) => setEditingEntry({ ...editingEntry, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="text" required value={editingEntry.description} onChange={(e) => setEditingEntry({ ...editingEntry, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" required min={0} step="0.01" value={editingEntry.amount} onChange={(e) => setEditingEntry({ ...editingEntry, amount: Number(e.target.value || 0) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="text" value={editingEntry.account} onChange={(e) => setEditingEntry({ ...editingEntry, account: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingEntry(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   3. INVENTORY & MULTI-HUB STOCK CONTROL
============================================================================ */
interface InventoryManagementPanelProps {
  inventoryItems: InventoryItem[];
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const InventoryManagementPanel: React.FC<InventoryManagementPanelProps> = ({
  inventoryItems,
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [reorderItem, setReorderItem] = useState<InventoryItem | null>(null);
  const [reorderQty, setReorderQty] = useState('20');
  const [reorderVendor, setReorderVendor] = useState('Shenzhen Edge Hardware Supply');
  const [isReordering, setIsReordering] = useState(false);

  const [form, setForm] = useState({
    sku: '',
    name: '',
    category: 'Hardware',
    unitCost: '100',
    sellingPrice: '220',
    stockQty: '25',
    reorderLevel: '8',
    warehouse: 'Main Hub · NY'
  });

  const totalUnits = inventoryItems.reduce((s, i) => s + i.stockQty, 0);
  const stockValuation = inventoryItems.reduce((s, i) => s + i.unitCost * i.stockQty, 0);
  const retailPotential = inventoryItems.reduce((s, i) => s + i.sellingPrice * i.stockQty, 0);
  const lowStockCount = inventoryItems.filter((i) => i.stockQty <= i.reorderLevel).length;
  const warehouses = ['all', ...Array.from(new Set(inventoryItems.map((i) => i.warehouse).filter(Boolean)))];

  const visibleItems = inventoryItems.filter((i) => {
    const matchesWarehouse = warehouseFilter === 'all' || i.warehouse === warehouseFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
    return matchesWarehouse && matchesSearch;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        ...form,
        unitCost: Number(form.unitCost || 0),
        sellingPrice: Number(form.sellingPrice || 0),
        stockQty: Number(form.stockQty || 0),
        reorderLevel: Number(form.reorderLevel || 5)
      })
    });
    if (res.ok) {
      setForm({ sku: '', name: '', category: 'Hardware', unitCost: '100', sellingPrice: '220', stockQty: '25', reorderLevel: '8', warehouse: 'Main Hub · NY' });
      setShowAddModal(false);
      await onRefresh();
      onNotice('SKU registered in warehouse ledger.');
    } else {
      onError('Could not register SKU.');
    }
  };

  const handleSaveEditItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const res = await fetch(`/api/admin/inventory/${editingItem.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingItem)
    });
    if (res.ok) {
      setEditingItem(null);
      await onRefresh();
      onNotice(`Updated SKU ${editingItem.sku}.`);
    } else {
      onError('Could not update SKU.');
    }
  };

  const handleQuickReorder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderItem) return;
    setIsReordering(true);
    try {
      const res = await fetch('/api/admin/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({
          vendorName: reorderVendor,
          itemId: reorderItem.id,
          itemName: reorderItem.name,
          qty: Number(reorderQty || 10),
          unitCost: reorderItem.unitCost
        })
      });
      if (res.ok) {
        setReorderItem(null);
        await onRefresh();
        onNotice(`Purchase Order dispatched for ${reorderItem.name} (${reorderQty} units).`);
      } else {
        onError('Could not generate replenishment PO.');
      }
    } finally {
      setIsReordering(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Active Stock SKUs</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{inventoryItems.length}</div>
          <div className="text-xs text-slate-500 mt-1">{warehouses.length - 1} active fulfillment hubs</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Stock Units</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{totalUnits}</div>
          <div className="text-xs text-slate-500 mt-1">Available physical &amp; license units</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Inventory Asset Value (Cost)</div>
          <div className="text-2xl font-bold text-blue-700 font-mono-tabular mt-1.5">
            {currencySymbol}{stockValuation.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono-tabular">Retail potential {currencySymbol}{retailPotential.toLocaleString()}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Low Stock Alerts</div>
          <div className={`text-2xl font-bold font-mono-tabular mt-1.5 ${lowStockCount > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {lowStockCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">SKUs at or below reorder threshold</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg text-xs">
              {warehouses.map((wh) => (
                <button
                  key={wh}
                  type="button"
                  onClick={() => setWarehouseFilter(wh)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    warehouseFilter === wh ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {wh === 'all' ? 'All Hubs' : wh}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SKU or product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white w-52"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                exportCsvFile(
                  'workshop-inventory.csv',
                  ['SKU', 'Name', 'Category', 'Cost', 'SellingPrice', 'StockQty', 'ReorderLevel', 'Warehouse'],
                  inventoryItems.map((i) => [i.sku, i.name, i.category, i.unitCost, i.sellingPrice, i.stockQty, i.reorderLevel, i.warehouse])
                )
              }
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register SKU</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">SKU Code</th>
                <th className="px-5 py-3 font-semibold">Product &amp; Category</th>
                <th className="px-5 py-3 font-semibold">Warehouse Hub</th>
                <th className="px-5 py-3 font-semibold text-right">Unit Cost</th>
                <th className="px-5 py-3 font-semibold text-right">Selling Price</th>
                <th className="px-5 py-3 font-semibold text-center">On-Hand Qty</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleItems.map((item) => {
                const isLow = item.stockQty <= item.reorderLevel;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono-tabular font-bold text-slate-700 whitespace-nowrap">{item.sku}</td>
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-950">{item.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.category}
                        {isLow && <span className="text-amber-700 font-semibold"> · Low stock (reorder ≤ {item.reorderLevel})</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{item.warehouse}</td>
                    <td className="px-5 py-3 text-right font-mono-tabular text-slate-700">{currencySymbol}{item.unitCost.toLocaleString()}</td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-slate-950">{currencySymbol}{item.sellingPrice.toLocaleString()}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/inventory/${item.id}/adjust`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                              body: JSON.stringify({ delta: -1 })
                            });
                            await onRefresh();
                          }}
                          className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                          aria-label="Decrease stock"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className={`w-10 text-center font-bold font-mono-tabular ${isLow ? 'text-amber-700' : 'text-slate-950'}`}>
                          {item.stockQty}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/inventory/${item.id}/adjust`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                              body: JSON.stringify({ delta: 1 })
                            });
                            await onRefresh();
                          }}
                          className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                          aria-label="Increase stock"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isLow && (
                          <button
                            type="button"
                            onClick={() => setReorderItem(item)}
                            className="px-2.5 py-1 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800 cursor-pointer whitespace-nowrap"
                          >
                            + PO Restock
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingItem({ ...item })}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit SKU"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/inventory/${item.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                            await onRefresh();
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD SKU MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Register Product or License SKU</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="SKU (e.g. WKS-101)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular uppercase" />
                <input type="text" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <input type="text" required placeholder="Product or License Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit Cost ({currencySymbol})</label>
                  <input type="number" required min={0} value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Selling Price ({currencySymbol})</label>
                  <input type="number" required min={0} value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Opening Qty</label>
                  <input type="number" required min={0} value={form.stockQty} onChange={(e) => setForm({ ...form, stockQty: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reorder Alert Level</label>
                  <input type="number" required min={0} value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
              </div>
              <input type="text" placeholder="Warehouse / Vault Hub" value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Register SKU</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT SKU MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditItem} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950 font-mono-tabular">Edit SKU · {editingItem.sku}</h3>
              <button type="button" onClick={() => setEditingItem(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required value={editingItem.sku} onChange={(e) => setEditingItem({ ...editingItem, sku: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular uppercase" />
                <input type="text" value={editingItem.category} onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <input type="text" required value={editingItem.name} onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit Cost</label>
                  <input type="number" min={0} value={editingItem.unitCost} onChange={(e) => setEditingItem({ ...editingItem, unitCost: Number(e.target.value || 0) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Selling Price</label>
                  <input type="number" min={0} value={editingItem.sellingPrice} onChange={(e) => setEditingItem({ ...editingItem, sellingPrice: Number(e.target.value || 0) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">On-Hand Qty</label>
                  <input type="number" min={0} value={editingItem.stockQty} onChange={(e) => setEditingItem({ ...editingItem, stockQty: Number(e.target.value || 0) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reorder Alert</label>
                  <input type="number" min={0} value={editingItem.reorderLevel} onChange={(e) => setEditingItem({ ...editingItem, reorderLevel: Number(e.target.value || 0) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
              </div>
              <input type="text" value={editingItem.warehouse} onChange={(e) => setEditingItem({ ...editingItem, warehouse: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* QUICK REORDER MODAL */}
      {reorderItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleQuickReorder} className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-semibold text-amber-700">Inbound Restock Purchase Order</div>
                <h3 className="text-base font-bold text-slate-950 mt-0.5">Reorder {reorderItem.name}</h3>
              </div>
              <button type="button" onClick={() => setReorderItem(null)} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Supplier / Vendor Name</label>
                <input type="text" required value={reorderVendor} onChange={(e) => setReorderVendor(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Restock Units</label>
                  <input type="number" required min={1} value={reorderQty} onChange={(e) => setReorderQty(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Est. Total Cost</label>
                  <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-bold font-mono-tabular text-slate-950">
                    {currencySymbol}{(Number(reorderQty || 0) * reorderItem.unitCost).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setReorderItem(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" disabled={isReordering} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
                {isReordering ? 'Dispatching...' : 'Dispatch Purchase Order'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   4. PURCHASES & VENDOR SUPPLY DIRECTORY
============================================================================ */
interface PurchasesManagementPanelProps {
  purchaseOrders: PurchaseOrder[];
  inventoryItems: InventoryItem[];
  vendors?: Vendor[];
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const PurchasesManagementPanel: React.FC<PurchasesManagementPanelProps> = ({
  purchaseOrders,
  inventoryItems,
  vendors = [],
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [subTab, setSubTab] = useState<'orders' | 'vendors'>('orders');
  const [vendorSearch, setVendorSearch] = useState('');
  const [showCreatePoModal, setShowCreatePoModal] = useState(false);
  const [showCreateVendorModal, setShowCreateVendorModal] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  const [form, setForm] = useState({
    vendorName: '',
    vendorEmail: '',
    itemId: inventoryItems[0]?.id || '',
    qty: '10',
    expectedDate: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10)
  });

  const [newVendorForm, setNewVendorForm] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    category: 'Hardware & POS',
    paymentTerms: 'Net 30',
    leadTimeDays: '5',
    rating: '5'
  });

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ ...form, qty: Number(form.qty || 1) })
    });
    if (res.ok) {
      setForm({ vendorName: '', vendorEmail: '', itemId: inventoryItems[0]?.id || '', qty: '10', expectedDate: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10) });
      setShowCreatePoModal(false);
      await onRefresh();
      onNotice('Purchase Order dispatched to vendor.');
    } else {
      onError('Could not create Purchase Order.');
    }
  };

  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        ...newVendorForm,
        leadTimeDays: Number(newVendorForm.leadTimeDays || 3),
        rating: Number(newVendorForm.rating || 5)
      })
    });
    if (res.ok) {
      setNewVendorForm({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        category: 'Hardware & POS',
        paymentTerms: 'Net 30',
        leadTimeDays: '5',
        rating: '5'
      });
      setShowCreateVendorModal(false);
      await onRefresh();
      onNotice('Vendor profile registered in Procurement.');
    } else {
      onError('Failed to create vendor.');
    }
  };

  const handleSaveEditVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVendor) return;
    const res = await fetch(`/api/admin/vendors/${editingVendor.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingVendor)
    });
    if (res.ok) {
      setEditingVendor(null);
      await onRefresh();
      onNotice(`Updated vendor ${editingVendor.name}.`);
    } else {
      onError('Failed to update vendor.');
    }
  };

  const filteredVendors = vendors.filter((v) => {
    const q = vendorSearch.trim().toLowerCase();
    return !q || v.name.toLowerCase().includes(q) || v.contactPerson.toLowerCase().includes(q) || v.category.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setSubTab('orders')}
            className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
              subTab === 'orders' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            Inbound Purchase Orders ({purchaseOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('vendors')}
            className={`px-3 py-1.5 rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              subTab === 'vendors' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-blue-700" />
            <span>Vendors Directory ({vendors.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              subTab === 'orders'
                ? exportCsvFile(
                    'workshop-purchase-orders.csv',
                    ['PO#', 'Vendor', 'Item', 'Qty', 'TotalCost', 'Expected', 'Status'],
                    purchaseOrders.map((p) => [p.poNumber, p.vendorName, p.itemName, p.qty, p.totalCost, p.expectedDate, p.status])
                  )
                : exportCsvFile(
                    'workshop-vendors.csv',
                    ['Name', 'Contact', 'Email', 'Phone', 'Category', 'Terms', 'LeadDays', 'Rating', 'Status'],
                    vendors.map((v) => [v.name, v.contactPerson, v.email, v.phone, v.category, v.paymentTerms, v.leadTimeDays, v.rating, v.status])
                  )
            }
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => (subTab === 'orders' ? setShowCreatePoModal(true) : setShowCreateVendorModal(true))}
            className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{subTab === 'orders' ? 'New Purchase Order' : 'Register Vendor'}</span>
          </button>
        </div>
      </div>

      {subTab === 'orders' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">PO Number</th>
                  <th className="px-5 py-3 font-semibold">Supplier / Vendor</th>
                  <th className="px-5 py-3 font-semibold">Item &amp; Qty</th>
                  <th className="px-5 py-3 font-semibold">Expected Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Total Cost</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono-tabular font-bold text-slate-950 whitespace-nowrap">{po.poNumber}</td>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-900">{po.vendorName}</div>
                      {po.vendorEmail && <div className="text-[11px] text-slate-500">{po.vendorEmail}</div>}
                    </td>
                    <td className="px-5 py-3 text-slate-700 font-mono-tabular">{po.qty} × {po.itemName}</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-600">{po.expectedDate}</td>
                    <td className="px-5 py-3 capitalize font-semibold">
                      <span className={po.status === 'received' ? 'text-emerald-700' : po.status === 'cancelled' ? 'text-red-700' : 'text-blue-700'}>
                        {po.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-bold text-slate-950">
                      {currencySymbol}{po.totalCost.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {po.status === 'ordered' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/purchases/${po.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                                body: JSON.stringify({ status: 'received' })
                              });
                              await onRefresh();
                              onNotice('PO received: stock replenished & procurement logged in Accounting.');
                            }}
                            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Receive Stock
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/purchases/${po.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                            await onRefresh();
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <span className="text-xs font-bold text-slate-900">Approved Supply Vendors ({filteredVendors.length})</span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search vendor, category..."
                value={vendorSearch}
                onChange={(e) => setVendorSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white w-56"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Vendor Entity</th>
                  <th className="px-5 py-3 font-semibold">Representative</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Terms &amp; Lead Time</th>
                  <th className="px-5 py-3 font-semibold">Rating</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVendors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-950">{v.name}</div>
                      <div className="text-[11px] text-slate-500">{v.email}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      <div>{v.contactPerson || 'Procurement Desk'}</div>
                      <div className="text-[11px] text-slate-500 font-mono-tabular">{v.phone}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{v.category}</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-700">{v.paymentTerms} · {v.leadTimeDays}d lead</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-800">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>{v.rating}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setForm({ ...form, vendorName: v.name, vendorEmail: v.email });
                            setShowCreatePoModal(true);
                          }}
                          className="px-2.5 py-1 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Draft PO
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingVendor({ ...v })}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit vendor"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/vendors/${v.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                            await onRefresh();
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE PO MODAL */}
      {showCreatePoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreatePo} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Create Vendor Purchase Order</h3>
              <button type="button" onClick={() => setShowCreatePoModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              {vendors.length > 0 && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quick Pick Registered Vendor</label>
                  <select
                    value=""
                    onChange={(e) => {
                      const chosen = vendors.find((v) => v.id === e.target.value);
                      if (chosen) setForm({ ...form, vendorName: chosen.name, vendorEmail: chosen.email });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="">Choose from directory or type below...</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id}>{v.name} ({v.category})</option>
                    ))}
                  </select>
                </div>
              )}
              <input type="text" required placeholder="Supplier / Vendor Name" value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="email" placeholder="Vendor Order Email" value={form.vendorEmail} onChange={(e) => setForm({ ...form, vendorEmail: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <select value={form.itemId} onChange={(e) => setForm({ ...form, itemId: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                {inventoryItems.map((item) => (
                  <option key={item.id} value={item.id}>{item.sku} · {item.name} ({currencySymbol}{item.unitCost})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" required min={1} placeholder="Order Qty" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="date" value={form.expectedDate} onChange={(e) => setForm({ ...form, expectedDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowCreatePoModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Issue PO</button>
            </div>
          </form>
        </div>
      )}

      {/* REGISTER VENDOR MODAL */}
      {showCreateVendorModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreateVendor} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Register Supply Vendor</h3>
              <button type="button" onClick={() => setShowCreateVendorModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Vendor / Supplier Entity Name" value={newVendorForm.name} onChange={(e) => setNewVendorForm({ ...newVendorForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="text" placeholder="Primary Contact Person" value={newVendorForm.contactPerson} onChange={(e) => setNewVendorForm({ ...newVendorForm, contactPerson: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="email" placeholder="Orders Email" value={newVendorForm.email} onChange={(e) => setNewVendorForm({ ...newVendorForm, email: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Direct Phone" value={newVendorForm.phone} onChange={(e) => setNewVendorForm({ ...newVendorForm, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Category" value={newVendorForm.category} onChange={(e) => setNewVendorForm({ ...newVendorForm, category: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Terms (Net 30)" value={newVendorForm.paymentTerms} onChange={(e) => setNewVendorForm({ ...newVendorForm, paymentTerms: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Lead Time (Days)</label>
                  <input type="number" min={1} value={newVendorForm.leadTimeDays} onChange={(e) => setNewVendorForm({ ...newVendorForm, leadTimeDays: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Rating (1-5)</label>
                  <input type="number" min={1} max={5} step="0.1" value={newVendorForm.rating} onChange={(e) => setNewVendorForm({ ...newVendorForm, rating: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowCreateVendorModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Register Vendor</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT VENDOR MODAL */}
      {editingVendor && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditVendor} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Edit Vendor · {editingVendor.name}</h3>
              <button type="button" onClick={() => setEditingVendor(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required value={editingVendor.name} onChange={(e) => setEditingVendor({ ...editingVendor, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="text" value={editingVendor.contactPerson} onChange={(e) => setEditingVendor({ ...editingVendor, contactPerson: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="email" value={editingVendor.email} onChange={(e) => setEditingVendor({ ...editingVendor, email: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" value={editingVendor.phone} onChange={(e) => setEditingVendor({ ...editingVendor, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={editingVendor.category} onChange={(e) => setEditingVendor({ ...editingVendor, category: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" value={editingVendor.paymentTerms} onChange={(e) => setEditingVendor({ ...editingVendor, paymentTerms: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" min={1} value={editingVendor.leadTimeDays} onChange={(e) => setEditingVendor({ ...editingVendor, leadTimeDays: Number(e.target.value || 1) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
                <input type="number" min={1} max={5} step="0.1" value={editingVendor.rating} onChange={(e) => setEditingVendor({ ...editingVendor, rating: Number(e.target.value || 5) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingVendor(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   5. POINT OF SALE (POS) TERMINAL & SALES ORDERS
============================================================================ */
interface PosSalesPanelProps {
  inventoryItems: InventoryItem[];
  salesOrders: SalesOrder[];
  brandName: string;
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const PosSalesPanel: React.FC<PosSalesPanelProps> = ({
  inventoryItems,
  salesOrders,
  brandName,
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('all');
  const [cart, setCart] = useState<{ itemId: string; sku: string; name: string; unitPrice: number; qty: number }[]>([]);
  const [customerName, setCustomerName] = useState('Walk-in Client');
  const [customerEmail, setCustomerEmail] = useState('');
  const [channel, setChannel] = useState<'pos' | 'b2b' | 'saas'>('pos');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'bank-transfer' | 'invoice'>('cash');
  const [discountPct, setDiscountPct] = useState('0');
  const [taxPct, setTaxPct] = useState('8');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [cashTendered, setCashTendered] = useState<string>('');
  const [receiptOrder, setReceiptOrder] = useState<SalesOrder | null>(null);
  const [showZReport, setShowZReport] = useState(false);

  const catalogCategories = ['all', ...Array.from(new Set(inventoryItems.map((i) => i.category).filter(Boolean)))];
  const filteredCatalog = inventoryItems.filter((item) => {
    const matchCat = catalogCategory === 'all' || item.category === catalogCategory;
    const q = catalogSearch.trim().toLowerCase();
    const matchQ = !q || item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const addToCart = (item: InventoryItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === item.id);
      if (existing) {
        return prev.map((c) => (c.itemId === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { itemId: item.id, sku: item.sku, name: item.name, unitPrice: item.sellingPrice, qty: 1 }];
    });
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = couponCode.trim().toUpperCase();
    if (!clean) return;
    if (clean === 'WELCOME10') {
      setDiscountPct('10');
      setAppliedCoupon({ code: 'WELCOME10', discount: 10 });
      onNotice('Coupon WELCOME10 applied (10% discount).');
    } else if (clean === 'ENTERPRISE20') {
      setDiscountPct('20');
      setAppliedCoupon({ code: 'ENTERPRISE20', discount: 20 });
      onNotice('Coupon ENTERPRISE20 applied (20% discount).');
    } else if (clean === 'VIP30') {
      setDiscountPct('30');
      setAppliedCoupon({ code: 'VIP30', discount: 30 });
      onNotice('Coupon VIP30 applied (30% discount).');
    } else {
      onError('Invalid promo coupon code. Try WELCOME10, ENTERPRISE20, or VIP30.');
    }
    setCouponCode('');
  };

  const subtotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);
  const disc = Math.min(90, Math.max(0, Number(discountPct || 0)));
  const tax = Math.min(35, Math.max(0, Number(taxPct || 0)));
  const totalAmount = Math.round(subtotal * (1 - disc / 100) * (1 + tax / 100) * 100) / 100;

  const tenderedVal = Number(cashTendered || 0);
  const changeDue = Math.max(0, tenderedVal - totalAmount);
  const isCashShort = paymentMethod === 'cash' && cart.length > 0 && tenderedVal > 0 && tenderedVal < totalAmount;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      onError('Select at least one SKU to complete checkout.');
      return;
    }
    if (paymentMethod === 'cash' && tenderedVal < totalAmount) {
      onError(`Cash tendered (${currencySymbol}${tenderedVal}) is insufficient for total ${currencySymbol}${totalAmount}.`);
      return;
    }

    const res = await fetch('/api/admin/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        customerName,
        customerEmail,
        channel,
        paymentMethod,
        discountPct: disc,
        taxPct: tax,
        items: cart
      })
    });
    const data = await res.json();
    if (res.ok) {
      setCart([]);
      setCashTendered('');
      setReceiptOrder(data.order);
      await onRefresh();
      onNotice(`Order ${data.order.orderNumber} completed, stock deducted & posted to Ledger.`);
    } else {
      onError(data.error || 'Checkout failed.');
    }
  };

  const totalPosOrders = salesOrders.length;
  const grossSalesSum = salesOrders.reduce((s, o) => s + o.totalAmount, 0);
  const cashSalesSum = salesOrders.filter((o) => o.paymentMethod === 'cash').reduce((s, o) => s + o.totalAmount, 0);
  const cardSalesSum = salesOrders.filter((o) => o.paymentMethod === 'card').reduce((s, o) => s + o.totalAmount, 0);
  const achSalesSum = salesOrders.filter((o) => o.paymentMethod === 'bank-transfer').reduce((s, o) => s + o.totalAmount, 0);
  const invoiceSalesSum = salesOrders.filter((o) => o.paymentMethod === 'invoice').reduce((s, o) => s + o.totalAmount, 0);
  const openingFloat = 250;
  const expectedDrawerCash = openingFloat + cashSalesSum;

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <ShoppingCart className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-950">POS Register &amp; Direct Sales Desk</h3>
            <p className="text-xs text-slate-500">Multi-channel checkout with real-time inventory deduction &amp; instant ledger posting.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowZReport(true)}
          className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Daily Register Z-Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Catalog Picker */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4 h-fit">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
              <Tag className="w-4 h-4 text-blue-600" />
              <span>POS Catalog</span>
            </h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SKU or name..."
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {catalogCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatalogCategory(cat)}
                className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                  catalogCategory === cat ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredCatalog.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addToCart(item)}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 text-left transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-tabular text-slate-500">{item.sku}</span>
                  <span className="text-xs font-bold font-mono-tabular text-slate-950">
                    {currencySymbol}{item.sellingPrice.toLocaleString()}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-950 truncate">{item.name}</div>
                <div className="text-[11px] text-slate-500 font-mono-tabular flex items-center justify-between">
                  <span>Stock: {item.stockQty} units</span>
                  <span className="text-slate-400">{item.warehouse}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Register Checkout */}
        <form onSubmit={handleCheckout} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h3 className="text-sm font-bold text-slate-950">Active Checkout Basket</h3>
            <span className="text-xs font-mono-tabular text-slate-500">{cart.length} line item(s)</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto divide-y divide-slate-100">
            {cart.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">Select items from the catalog to start checkout.</div>
            ) : (
              cart.map((line) => (
                <div key={line.itemId} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-950 truncate">{line.name}</div>
                    <div className="text-[11px] font-mono-tabular text-slate-500">
                      {currencySymbol}{line.unitPrice} × {line.qty}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setCart((prev) =>
                          prev
                            .map((c) => (c.itemId === line.itemId ? { ...c, qty: c.qty - 1 } : c))
                            .filter((c) => c.qty > 0)
                        )
                      }
                      className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-mono-tabular font-bold">{line.qty}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCart((prev) =>
                          prev.map((c) => (c.itemId === line.itemId ? { ...c, qty: c.qty + 1 } : c))
                        )
                      }
                      className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <input type="text" required placeholder="Customer / Account" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input type="email" placeholder="Receipt Email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <select value={channel} onChange={(e) => setChannel(e.target.value as any)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <option value="pos">POS Counter</option>
              <option value="b2b">B2B Direct Order</option>
              <option value="saas">SaaS Subscription</option>
            </select>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <option value="cash">Cash Drawer</option>
              <option value="card">Card / Terminal</option>
              <option value="bank-transfer">ACH / Bank Wire</option>
              <option value="invoice">Net-30 Invoice</option>
            </select>
          </div>

          {/* Promo & Tax */}
          <div className="pt-2 border-t border-slate-200 space-y-2.5 text-xs">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Promo Code (WELCOME10, ENTERPRISE20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 font-mono-tabular uppercase"
              />
              <button type="button" onClick={handleApplyCoupon} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-medium cursor-pointer">
                Apply
              </button>
            </div>
            {appliedCoupon && (
              <div className="flex items-center justify-between text-[11px] text-emerald-700 font-semibold">
                <span>Active promo: {appliedCoupon.code} (-{appliedCoupon.discount}%)</span>
                <button type="button" onClick={() => { setAppliedCoupon(null); setDiscountPct('0'); }} className="text-slate-500 hover:text-slate-900 cursor-pointer">
                  Clear
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Discount %</label>
                <input type="number" min={0} max={90} value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Tax / VAT %</label>
                <input type="number" min={0} max={35} value={taxPct} onChange={(e) => setTaxPct(e.target.value)} className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-amber-600" />
                  <span>Cash Drawer Tender</span>
                </span>
                <span className="text-[11px] text-slate-500">Quick Denominations</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { label: 'Exact', val: totalAmount },
                  { label: `${currencySymbol}20`, val: 20 },
                  { label: `${currencySymbol}50`, val: 50 },
                  { label: `${currencySymbol}100`, val: 100 },
                  { label: `${currencySymbol}500`, val: 500 }
                ].map((den) => (
                  <button
                    key={den.label}
                    type="button"
                    onClick={() => setCashTendered(String(den.val))}
                    className="py-1 text-center rounded border border-slate-300 hover:border-blue-500 text-[11px] font-bold font-mono-tabular text-slate-800 bg-white cursor-pointer"
                  >
                    {den.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Tendered</label>
                  <input type="number" min={0} step="0.01" placeholder="0.00" value={cashTendered} onChange={(e) => setCashTendered(e.target.value)} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono-tabular font-bold bg-white" />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Change Due</label>
                  <div className={`px-2.5 py-1.5 rounded-lg font-mono-tabular font-bold ${isCashShort ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>
                    {isCashShort ? `Short ${currencySymbol}${(totalAmount - tenderedVal).toFixed(2)}` : `${currencySymbol}${changeDue.toFixed(2)}`}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-sm font-bold text-slate-950">
            <span>Total Payable</span>
            <span className="font-mono-tabular text-lg">{currencySymbol}{totalAmount.toLocaleString()}</span>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            Complete Sale &amp; Issue Receipt
          </button>
        </form>
      </div>

      {/* Sales Orders History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-950">Sales Orders &amp; POS Ledger ({salesOrders.length})</span>
          <button
            type="button"
            onClick={() =>
              exportCsvFile(
                'workshop-sales-orders.csv',
                ['Order#', 'Customer', 'Channel', 'Payment', 'Total', 'Status', 'Created'],
                salesOrders.map((o) => [o.orderNumber, o.customerName, o.channel, o.paymentMethod, o.totalAmount, o.status, o.createdAt])
              )
            }
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Sales CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">Order #</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Channel &amp; Payment</th>
                <th className="px-5 py-3 font-semibold">Items</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Total</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono-tabular font-bold text-slate-950 whitespace-nowrap">{ord.orderNumber}</td>
                  <td className="px-5 py-3 font-medium text-slate-900">{ord.customerName}</td>
                  <td className="px-5 py-3 font-mono-tabular text-slate-600">
                    {ord.channel.toUpperCase()} · {ord.paymentMethod}
                  </td>
                  <td className="px-5 py-3 font-mono-tabular text-slate-600">{ord.items.length} item(s)</td>
                  <td className="px-5 py-3 capitalize font-semibold">
                    <span className={ord.status === 'completed' ? 'text-emerald-700' : ord.status === 'refunded' ? 'text-red-700' : 'text-blue-700'}>
                      {ord.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-mono-tabular font-bold text-slate-950">
                    {currencySymbol}{ord.totalAmount.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(ord)}
                        className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Receipt
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/sales/${ord.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                          await onRefresh();
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* POS RECEIPT MODAL */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-semibold text-blue-700">{brandName} · POS Receipt</div>
                <div className="text-lg font-bold font-mono-tabular text-slate-950">{receiptOrder.orderNumber}</div>
              </div>
              <button type="button" onClick={() => setReceiptOrder(null)} className="p-1 text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>Customer: <strong className="text-slate-950">{receiptOrder.customerName}</strong></div>
              <div className="font-mono-tabular">Channel: {receiptOrder.channel.toUpperCase()} · Method: {receiptOrder.paymentMethod}</div>
            </div>
            <div className="border-y border-slate-200 py-3 space-y-1.5 text-xs">
              {receiptOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.qty} × {item.name}</span>
                  <span className="font-mono-tabular font-semibold">{currencySymbol}{(item.qty * item.unitPrice).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-sm font-bold text-slate-950">
              <span>Total Paid</span>
              <span className="font-mono-tabular">{currencySymbol}{receiptOrder.totalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setReceiptOrder(null)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Close</button>
              <button type="button" onClick={() => window.print()} className="px-3.5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-3.5 h-3.5" />
                <span>Print POS Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DAILY Z-REPORT MODAL */}
      {showZReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-semibold text-blue-700">End-of-Day Register Closing Report</div>
                <h3 className="text-base font-bold text-slate-950 mt-0.5">{brandName} — Daily Z-Report</h3>
                <p className="text-xs text-slate-500 font-mono-tabular">{new Date().toLocaleDateString()} · Register REG-01</p>
              </div>
              <button type="button" onClick={() => setShowZReport(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-slate-500">Shift Transactions</div>
                  <div className="text-lg font-bold font-mono-tabular text-slate-950 mt-0.5">{totalPosOrders} Completed</div>
                </div>
                <div>
                  <div className="text-slate-500">Gross Sales Revenue</div>
                  <div className="text-lg font-bold font-mono-tabular text-emerald-700 mt-0.5">{currencySymbol}{grossSalesSum.toLocaleString()}</div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                <div className="bg-slate-50 px-4 py-2 font-bold text-slate-900">Tender Breakdown</div>
                <div className="px-4 py-2 flex justify-between"><span className="text-slate-600">Cash Drawer Receipts</span><span className="font-mono-tabular font-bold">{currencySymbol}{cashSalesSum.toLocaleString()}</span></div>
                <div className="px-4 py-2 flex justify-between"><span className="text-slate-600">Card Payments</span><span className="font-mono-tabular font-bold">{currencySymbol}{cardSalesSum.toLocaleString()}</span></div>
                <div className="px-4 py-2 flex justify-between"><span className="text-slate-600">ACH / Wire Transfers</span><span className="font-mono-tabular font-bold">{currencySymbol}{achSalesSum.toLocaleString()}</span></div>
                <div className="px-4 py-2 flex justify-between"><span className="text-slate-600">Net-30 Invoices</span><span className="font-mono-tabular font-bold">{currencySymbol}{invoiceSalesSum.toLocaleString()}</span></div>
              </div>

              <div className="pt-2 space-y-1.5">
                <div className="font-bold text-slate-950">Cash Drawer Balance Reconciliation</div>
                <div className="flex justify-between text-slate-600"><span>Morning Opening Float</span><span className="font-mono-tabular">{currencySymbol}{openingFloat.toFixed(2)}</span></div>
                <div className="flex justify-between text-slate-600"><span>Shift Cash Receipts</span><span className="font-mono-tabular text-emerald-700 font-semibold">+{currencySymbol}{cashSalesSum.toFixed(2)}</span></div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-950">
                  <span>Expected Closing Balance</span>
                  <span className="font-mono-tabular text-sm text-blue-700">{currencySymbol}{expectedDrawerCash.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowZReport(false)} className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Close</button>
              <button type="button" onClick={() => window.print()} className="px-4 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-3.5 h-3.5" />
                <span>Print Z-Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   6. CUSTOMER SUPPORT HELPDESK & SLA DESK
============================================================================ */
interface SupportHelpdeskPanelProps {
  supportTickets: SupportTicket[];
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const SupportHelpdeskPanel: React.FC<SupportHelpdeskPanelProps> = ({
  supportTickets,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState<SupportTicket | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyAuthor, setReplyAuthor] = useState('Admin Lead');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const [form, setForm] = useState({
    requesterName: '',
    requesterEmail: '',
    company: '',
    subject: '',
    category: 'Technical' as SupportTicket['category'],
    priority: 'high' as SupportTicket['priority'],
    assignee: 'Jenny Wilson',
    notes: ''
  });

  const openCount = supportTickets.filter((t) => t.status !== 'resolved').length;
  const urgentCount = supportTickets.filter((t) => t.status !== 'resolved' && t.priority === 'urgent').length;
  const resolvedCount = supportTickets.filter((t) => t.status === 'resolved').length;

  const visible = supportTickets.filter((t) => {
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      t.ticketNumber.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.requesterName.toLowerCase().includes(q) ||
      t.company.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setForm({ requesterName: '', requesterEmail: '', company: '', subject: '', category: 'Technical', priority: 'high', assignee: 'Jenny Wilson', notes: '' });
      setShowCreateModal(false);
      await onRefresh();
      onNotice('Support ticket logged in SLA queue.');
    } else {
      onError('Could not open support ticket.');
    }
  };

  const handleSaveEditTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket) return;
    const res = await fetch(`/api/admin/tickets/${editingTicket.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingTicket)
    });
    if (res.ok) {
      setEditingTicket(null);
      await onRefresh();
      onNotice(`Updated ${editingTicket.ticketNumber}.`);
    } else {
      onError('Could not update ticket.');
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim()) return;
    setIsSubmittingReply(true);
    try {
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({
          author: replyAuthor,
          role: isInternalNote ? 'Internal Staff' : 'Customer Support Specialist',
          message: replyMessage.trim(),
          isInternal: isInternalNote
        })
      });
      const data = await res.json();
      if (res.ok) {
        setReplyMessage('');
        setSelectedTicket(data.ticket);
        await onRefresh();
        onNotice(isInternalNote ? 'Internal note appended to ticket.' : 'Reply dispatched to requester.');
      } else {
        onError('Could not send reply.');
      }
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const cannedResponses = [
    'Issue resolved in release v2.4. Customer notified.',
    'Assigned to Tier-2 Engineering. ETA 2 business hours.',
    'Credentials reset and authentication link dispatched.',
    'Requested logs received. Analyzing stack trace now.'
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Active Support Queue</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{openCount}</div>
          <div className="text-xs text-slate-500 mt-1">Open &amp; in-progress tickets</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Urgent SLA Escalations</div>
          <div className={`text-2xl font-bold font-mono-tabular mt-1.5 ${urgentCount > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
            {urgentCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Priority escalation queue</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Resolved Tickets</div>
          <div className="text-2xl font-bold text-emerald-700 font-mono-tabular mt-1.5">{resolvedCount}</div>
          <div className="text-xs text-slate-500 mt-1">Completed client resolutions</div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg text-xs">
              {['all', 'open', 'in-progress', 'waiting-client', 'resolved'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-md capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === st ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search ticket #, requester..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white w-52"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Open Ticket</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">Ticket #</th>
                <th className="px-5 py-3 font-semibold">Subject &amp; Category</th>
                <th className="px-5 py-3 font-semibold">Requester</th>
                <th className="px-5 py-3 font-semibold">Priority</th>
                <th className="px-5 py-3 font-semibold">Assignee</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((tkt) => (
                <tr key={tkt.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono-tabular font-bold text-slate-600 whitespace-nowrap">{tkt.ticketNumber}</td>
                  <td className="px-5 py-3">
                    <div className="font-bold text-slate-950">{tkt.subject}</div>
                    <div className="text-[11px] text-slate-500 font-mono-tabular">
                      {tkt.category} · {(tkt.replies || []).length} {(tkt.replies || []).length === 1 ? 'reply' : 'replies'}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-900">{tkt.requesterName}</div>
                    <div className="text-[11px] text-slate-500">{tkt.company}</div>
                  </td>
                  <td className="px-5 py-3 capitalize font-semibold">
                    <span className={tkt.priority === 'urgent' ? 'text-red-700' : tkt.priority === 'high' ? 'text-amber-700' : 'text-slate-600'}>
                      {tkt.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{tkt.assignee}</td>
                  <td className="px-5 py-3">
                    <select
                      value={tkt.status}
                      onChange={async (e) => {
                        await fetch(`/api/admin/tickets/${tkt.id}`, {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                          body: JSON.stringify({ status: e.target.value })
                        });
                        await onRefresh();
                        onNotice(`${tkt.ticketNumber} updated.`);
                      }}
                      className="px-2 py-1 rounded-md border border-slate-300 text-xs bg-white"
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="waiting-client">Waiting Client</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedTicket(tkt)}
                        className="px-2.5 py-1 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>Thread</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTicket({ ...tkt })}
                        className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                        aria-label="Edit ticket"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/tickets/${tkt.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                          await onRefresh();
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE TICKET MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Open Support Ticket</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Requester Name" value={form.requesterName} onChange={(e) => setForm({ ...form, requesterName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="email" placeholder="Client Email" value={form.requesterEmail} onChange={(e) => setForm({ ...form, requesterEmail: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <input type="text" required placeholder="Issue Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Onboarding">Onboarding</option>
                  <option value="Enterprise SLA">Enterprise SLA</option>
                  <option value="Feature Request">Feature Request</option>
                </select>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <textarea rows={3} placeholder="Triage or SLA notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Log Ticket</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT TICKET MODAL */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditTicket} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950 font-mono-tabular">Edit {editingTicket.ticketNumber}</h3>
              <button type="button" onClick={() => setEditingTicket(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required value={editingTicket.subject} onChange={(e) => setEditingTicket({ ...editingTicket, subject: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={editingTicket.assignee} onChange={(e) => setEditingTicket({ ...editingTicket, assignee: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <select value={editingTicket.priority} onChange={(e) => setEditingTicket({ ...editingTicket, priority: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <textarea rows={3} value={editingTicket.notes} onChange={(e) => setEditingTicket({ ...editingTicket, notes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingTicket(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* THREADED TICKET CONVERSATION MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-start justify-between bg-slate-50 shrink-0">
              <div className="space-y-1">
                <div className="text-xs font-mono-tabular text-slate-500">
                  <span className="font-bold text-slate-900">{selectedTicket.ticketNumber}</span> ·{' '}
                  <span className={selectedTicket.priority === 'urgent' ? 'text-red-700 font-bold capitalize' : 'text-blue-700 font-semibold capitalize'}>
                    {selectedTicket.priority} Priority
                  </span>{' '}
                  · {selectedTicket.category}
                </div>
                <h3 className="text-base font-bold text-slate-950">{selectedTicket.subject}</h3>
                <p className="text-xs text-slate-600">
                  {selectedTicket.requesterName} ({selectedTicket.requesterEmail || 'No email'}) · {selectedTicket.company}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedTicket(null)} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-bold text-slate-800">Initial Inquiry</span>
                  <span className="font-mono-tabular">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-slate-800 leading-relaxed">{selectedTicket.notes || 'No notes recorded.'}</p>
              </div>

              {selectedTicket.replies && selectedTicket.replies.length > 0 ? (
                selectedTicket.replies.map((rep) => (
                  <div
                    key={rep.id}
                    className={`p-4 rounded-xl border space-y-1.5 ${
                      rep.isInternal ? 'bg-amber-50/60 border-amber-200 text-amber-950' : 'bg-blue-50/40 border-blue-200 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-950">{rep.author}</strong>
                        <span className="text-slate-500">{rep.role}</span>
                        {rep.isInternal && <span className="text-amber-800 font-semibold">· Internal Note</span>}
                      </div>
                      <span className="text-slate-500 font-mono-tabular">{new Date(rep.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="leading-relaxed">{rep.message}</p>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-400">No responses recorded in this thread yet.</div>
              )}
            </div>

            <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 shrink-0">
              <div className="text-[11px] font-medium text-slate-500 mb-1.5">Canned Responses</div>
              <div className="flex flex-wrap gap-1.5">
                {cannedResponses.map((txt) => (
                  <button
                    key={txt}
                    type="button"
                    onClick={() => setReplyMessage(txt)}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:border-blue-500 text-[11px] text-slate-700 cursor-pointer"
                  >
                    {txt}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendReply} className="p-5 border-t border-slate-200 bg-white shrink-0 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <input type="text" placeholder="Staff Name" value={replyAuthor} onChange={(e) => setReplyAuthor(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48" />
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={isInternalNote} onChange={(e) => setIsInternalNote(e.target.checked)} className="rounded border-slate-300 cursor-pointer" />
                  <span>Internal Staff Note (Hidden from client)</span>
                </label>
              </div>
              <textarea
                rows={3}
                required
                placeholder={isInternalNote ? 'Internal note for team...' : 'Write public response to client...'}
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs resize-none"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedTicket(null)} className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Close</button>
                <button type="submit" disabled={isSubmittingReply || !replyMessage.trim()} className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmittingReply ? 'Sending...' : isInternalNote ? 'Save Note' : 'Send Reply'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   7. DAILY BUSINESS OPERATIONS CHECKLIST
============================================================================ */
interface DailyOpsChecklistPanelProps {
  dailyChecklists: DailyChecklistItem[];
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
}

export const DailyOpsChecklistPanel: React.FC<DailyOpsChecklistPanelProps> = ({
  dailyChecklists,
  token,
  onRefresh,
  onNotice
}) => {
  const [shiftFilter, setShiftFilter] = useState<'all' | 'Morning Open' | 'Midday Ops' | 'Evening Close'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    owner: 'Operations Lead',
    shift: 'Morning Open' as DailyChecklistItem['shift'],
    notes: ''
  });

  const completedCount = dailyChecklists.filter((c) => c.completed).length;
  const pct = dailyChecklists.length > 0 ? Math.round((completedCount / dailyChecklists.length) * 100) : 0;
  const visible = dailyChecklists.filter((c) => shiftFilter === 'all' || c.shift === shiftFilter);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/daily-ops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setForm({ title: '', owner: 'Operations Lead', shift: 'Morning Open', notes: '' });
      setShowAddModal(false);
      await onRefresh();
      onNotice('Daily shift check added.');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50">
        <div className="space-y-1">
          <div className="text-sm font-bold text-slate-950">
            Daily Operations Shift Checklist ({completedCount}/{dailyChecklists.length} Complete · {pct}%)
          </div>
          <div className="w-64 h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex gap-1 p-1 bg-slate-200/70 rounded-lg text-xs">
            {(['all', 'Morning Open', 'Midday Ops', 'Evening Close'] as const).map((sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => setShiftFilter(sh)}
                className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                  shiftFilter === sh ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {sh === 'all' ? 'All Shifts' : sh}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Procedure</span>
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {visible.map((item) => (
          <div key={item.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70">
            <button
              type="button"
              onClick={async () => {
                await fetch(`/api/admin/daily-ops/${item.id}/toggle`, {
                  method: 'PATCH',
                  headers: { 'x-admin-token': token }
                });
                await onRefresh();
              }}
              className="flex items-start gap-3 text-left flex-1 cursor-pointer"
            >
              {item.completed ? (
                <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              )}
              <div>
                <div className={`text-xs font-bold ${item.completed ? 'line-through text-slate-400' : 'text-slate-950'}`}>
                  {item.title}
                </div>
                <div className="text-[11px] text-slate-500">
                  {item.shift} · Owner: {item.owner} {item.notes ? `· ${item.notes}` : ''}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={async () => {
                await fetch(`/api/admin/daily-ops/${item.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                await onRefresh();
              }}
              className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Add Daily Shift Checklist</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Procedure (e.g. Verify bank settlement)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Shift Owner" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value as any })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="Morning Open">Morning Open</option>
                  <option value="Midday Ops">Midday Ops</option>
                  <option value="Evening Close">Evening Close</option>
                </select>
              </div>
              <input type="text" placeholder="Notes or SLA threshold" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Add Procedure</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
