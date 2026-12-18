import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:3000/employees'

const emptyForm = {
  Employee_name: '',
  id: '',
  email: '',
  mobile_number: '',
  department: '',
  designation: '',
  date_of_joining: '',
  salary: '',
  status: 'Active',
}

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    building: <><path d="M3 21h18M6 21V5l6-3 6 3v16M9 9h.01M9 13h.01M15 9h.01M15 13h.01"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    trash: <><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All departments')
  const [status, setStatus] = useState('All statuses')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')

  const loadEmployees = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('Could not load employees')
      const data = await response.json()
      setEmployees(data.employees || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  useEffect(() => {
    if (!modalOpen) return undefined
    const handleEscape = (event) => {
      if (event.key === 'Escape' && !saving) setModalOpen(false)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [modalOpen, saving])

  const departments = useMemo(
    () => [...new Set(employees.map((employee) => employee.department).filter(Boolean))].sort(),
    [employees],
  )

  const filteredEmployees = useMemo(() => employees.filter((employee) => {
    const matchesSearch = `${employee.Employee_name} ${employee.email} ${employee.id}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
    const matchesDepartment = department === 'All departments' || employee.department === department
    const matchesStatus = status === 'All statuses' || employee.status === status
    return matchesSearch && matchesDepartment && matchesStatus
  }), [employees, search, department, status])

  const activeCount = employees.filter((employee) => employee.status === 'Active').length
  const monthlyPayroll = employees.reduce((total, employee) => total + Number(employee.salary || 0), 0)

  const openCreate = () => {
    setEditingEmployee(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (employee) => {
    setEditingEmployee(employee)
    setForm({
      Employee_name: employee.Employee_name || '',
      id: String(employee.id),
      email: employee.email || '',
      mobile_number: employee.mobile_number || '',
      department: employee.department || '',
      designation: employee.designation || '',
      salary: employee.salary == null ? '' : String(employee.salary),
      date_of_joining: employee.date_of_joining ? employee.date_of_joining.slice(0, 10) : '',
      status: employee.status || 'Active',
    })
    setModalOpen(true)
  }

  const handleNav = (item) => {
    setActiveNav(item)
    if (item === 'Overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (item === 'Employees') {
      document.querySelector('.search-box input')?.focus()
    } else if (item === 'Departments') {
      document.querySelector('.filters select')?.focus()
    }
  }

  const formatCurrency = (value) => {
    const amount = Number(value)
    return Number.isFinite(amount) ? `₹${amount.toLocaleString('en-IN')}` : '—'
  }

  const closeModal = () => {
    if (!saving) setModalOpen(false)
  }

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        id: Number(form.id),
        salary: Number(form.salary),
      }
      const response = await fetch(
        editingEmployee ? `${API_URL}/${editingEmployee.id}` : API_URL,
        {
          method: editingEmployee ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      )
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not save employee')
      setModalOpen(false)
      await loadEmployees()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteEmployee = async (employee) => {
    if (!window.confirm(`Remove ${employee.Employee_name}?`)) return
    try {
      const response = await fetch(`${API_URL}/${employee.id}`, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not delete employee')
      await loadEmployees()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">P</div>
          <span>PeopleOS</span>
        </div>
        <nav aria-label="Main navigation">
          <button className={`nav-item ${activeNav === 'Overview' ? 'active' : ''}`} type="button" onClick={() => handleNav('Overview')}><Icon name="grid" /><span>Overview</span></button>
          <button className={`nav-item ${activeNav === 'Employees' ? 'active' : ''}`} type="button" onClick={() => handleNav('Employees')}><Icon name="people" /><span>Employees</span></button>
          <button className={`nav-item ${activeNav === 'Departments' ? 'active' : ''}`} type="button" onClick={() => handleNav('Departments')}><Icon name="building" /><span>Departments</span></button>
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">AG</div>
          <div><strong>Alex Grant</strong><span>Administrator</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Employees</h1>
          </div>
          <button className="primary-button" type="button" onClick={openCreate}>
            <Icon name="plus" size={18} /> Add employee
          </button>
        </header>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <section className="stats-grid" aria-label="Employee statistics">
          <article className="stat-card">
            <div className="stat-icon purple"><Icon name="people" /></div>
            <div><span>Total employees</span><strong>{employees.length}</strong></div>
          </article>
          <article className="stat-card">
            <div className="stat-icon green"><span className="pulse-dot" /></div>
            <div><span>Active now</span><strong>{activeCount}</strong></div>
          </article>
          <article className="stat-card">
            <div className="stat-icon blue"><Icon name="building" /></div>
            <div><span>Departments</span><strong>{departments.length}</strong></div>
          </article>
          <article className="stat-card">
            <div className="stat-icon amber">₹</div>
            <div><span>Monthly payroll</span><strong>{formatCurrency(monthlyPayroll)}</strong></div>
          </article>
        </section>

        <section className="table-card">
          <div className="table-toolbar">
            <div className="search-box">
              <Icon name="search" size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees..." aria-label="Search employees" />
            </div>
            <div className="filters">
              <select value={department} onChange={(event) => setDepartment(event.target.value)} aria-label="Filter by department">
                <option>All departments</option>
                {departments.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
                <option>All statuses</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Salary</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="empty-state">Loading employees...</td></tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr><td colSpan="6" className="empty-state">No employees match your filters.</td></tr>
                ) : filteredEmployees.map((employee) => (
                  <tr key={employee._id || employee.id}>
                    <td>
                      <div className="employee-cell">
                        <div className="employee-avatar">{employee.Employee_name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
                        <div><strong>{employee.Employee_name}</strong><span>{employee.email || 'Email not provided'}</span></div>
                      </div>
                    </td>
                    <td>{employee.department}</td>
                    <td>{employee.designation || '—'}</td>
                    <td><span className={`status ${employee.status?.toLowerCase()}`}>{employee.status}</span></td>
                    <td>{formatCurrency(employee.salary)}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" onClick={() => openEdit(employee)} aria-label={`Edit ${employee.Employee_name}`}><Icon name="edit" size={17} /></button>
                        <button type="button" className="delete" onClick={() => deleteEmployee(employee)} aria-label={`Delete ${employee.Employee_name}`}><Icon name="trash" size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            Showing <strong>{filteredEmployees.length}</strong> of <strong>{employees.length}</strong> employees
          </div>
        </section>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && closeModal()}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="employee-modal-title">
            <div className="modal-header">
              <div><p className="eyebrow">Employee details</p><h2 id="employee-modal-title">{editingEmployee ? 'Edit employee' : 'New employee'}</h2></div>
              <button type="button" className="icon-button" onClick={closeModal} aria-label="Close"><Icon name="close" /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>Full name<input name="Employee_name" value={form.Employee_name} onChange={updateForm} required /></label>
                <label>Employee ID<input name="id" type="number" value={form.id} onChange={updateForm} required /></label>
                <label>Email<input name="email" type="email" value={form.email} onChange={updateForm} required /></label>
                <label>Mobile number<input name="mobile_number" value={form.mobile_number} onChange={updateForm} pattern="[0-9]{10}" required /></label>
                <label>Department<input name="department" value={form.department} onChange={updateForm} required /></label>
                <label>Designation<input name="designation" value={form.designation} onChange={updateForm} required /></label>
                <label>Date of joining<input name="date_of_joining" type="date" value={form.date_of_joining} onChange={updateForm} required /></label>
                <label>Salary<input name="salary" type="number" min="0" value={form.salary} onChange={updateForm} required /></label>
                <label>Status<select name="status" value={form.status} onChange={updateForm}><option>Active</option><option>Inactive</option></select></label>
              </div>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={closeModal}>Cancel</button>
                <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving...' : editingEmployee ? 'Save changes' : 'Create employee'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
