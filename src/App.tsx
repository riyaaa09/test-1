import { useEffect, useState, type FormEvent } from 'react'
import { Icon, type IconName } from './components/Icon'
import { loadAppData, saveAppData } from './data/repository'
import { createSeedData } from './data/seed'
import type {
  AppData,
  AppSection,
  Employee,
  EmployeeStatus,
  InventoryRecord,
  ManagedSection,
  Product,
  ProductStatus,
  StockTransaction,
  Store,
  StoreStatus,
  TransactionType,
} from './domain/types'
import { DashboardPage } from './pages/DashboardPage'
import { ManagementPage, type DetailRecord, type EditableRecord, type EditableSection } from './pages/ManagementPage'
import { ReportsPage } from './pages/ReportsPage'
import { SettingsPage } from './pages/SettingsPage'
import './App.css'

interface NavigationItem {
  section: AppSection
  label: string
  icon: IconName
}

interface Notice {
  kind: 'success' | 'error' | 'warning'
  message: string
}

interface FormField {
  name: string
  label: string
  type: 'text' | 'email' | 'tel' | 'number' | 'select' | 'textarea'
  required?: boolean
  min?: number
  step?: string
  placeholder?: string
  options?: { value: string; label: string }[]
}

const navigation: NavigationItem[] = [
  { section: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { section: 'stores', label: 'Stores', icon: 'stores' },
  { section: 'products', label: 'Products', icon: 'products' },
  { section: 'inventory', label: 'Inventory', icon: 'inventory' },
  { section: 'employees', label: 'Employees', icon: 'employees' },
  { section: 'transactions', label: 'Stock transactions', icon: 'transactions' },
  { section: 'reports', label: 'Reports', icon: 'reports' },
  { section: 'settings', label: 'Settings', icon: 'settings' },
]

const sectionContent: Record<AppSection, { title: string; description: string; eyebrow: string }> = {
  dashboard: { title: 'Good morning, team', description: 'Here’s what’s happening across your stores today.', eyebrow: 'Operations overview' },
  stores: { title: 'Stores', description: 'Keep every location, manager, and store detail in one place.', eyebrow: 'Locations' },
  products: { title: 'Products', description: 'Manage your catalog, pricing, categories, and product status.', eyebrow: 'Catalog' },
  inventory: { title: 'Inventory', description: 'Track stock health and make sure every store is ready for customers.', eyebrow: 'Stock control' },
  employees: { title: 'Employees', description: 'Manage your people, roles, and store assignments.', eyebrow: 'Team' },
  transactions: { title: 'Stock transactions', description: 'A clear audit trail of incoming, outgoing, and adjusted stock.', eyebrow: 'Activity' },
  reports: { title: 'Reports', description: 'Turn store, stock, and team activity into clear operational insights.', eyebrow: 'Analytics' },
  settings: { title: 'Settings', description: 'Manage local development data and application preferences.', eyebrow: 'Workspace' },
}

const statusOptions = ['Active', 'Inactive']

function nextId(prefix: string, records: { id: string }[]) {
  const maxId = records.reduce((max, record) => {
    const number = Number(record.id.split('-').at(-1))
    return Number.isFinite(number) ? Math.max(max, number) : max
  }, 0)
  return `${prefix}-${String(maxId + 1).padStart(4, '0')}`
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected error occurred.'
}

function createInitialState() {
  try {
    return { data: loadAppData(), notice: null as Notice | null }
  } catch (error) {
    return {
      data: createSeedData(),
      notice: { kind: 'error' as const, message: `${getErrorMessage(error)} Sample data is shown for this session.` },
    }
  }
}

function getFormFields(section: EditableSection, data: AppData): FormField[] {
  if (section === 'stores') {
    return [
      { name: 'name', label: 'Store name', type: 'text', required: true, placeholder: 'e.g. Northstar Market' },
      { name: 'address', label: 'Street address', type: 'text', required: true, placeholder: 'Street and number' },
      { name: 'city', label: 'City', type: 'text', required: true },
      { name: 'state', label: 'State', type: 'text', required: true, placeholder: 'e.g. WA' },
      { name: 'manager', label: 'Store manager', type: 'text', required: true },
      { name: 'phone', label: 'Contact number', type: 'tel', required: true, placeholder: '(555) 555-0100' },
      { name: 'status', label: 'Store status', type: 'select', required: true, options: statusOptions.map((value) => ({ value, label: value })) },
    ]
  }

  if (section === 'products') {
    const categories = [...new Set(data.products.map((product) => product.category))].sort()
    return [
      { name: 'name', label: 'Product name', type: 'text', required: true },
      { name: 'sku', label: 'SKU', type: 'text', required: true, placeholder: 'e.g. PRD-ORG-001' },
      { name: 'category', label: 'Category', type: 'select', required: true, options: categories.map((value) => ({ value, label: value })).concat([{ value: '__new__', label: 'Add a new category…' }]) },
      { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Brief product description' },
      { name: 'price', label: 'Price (USD)', type: 'number', required: true, min: 0, step: '0.01' },
      { name: 'status', label: 'Product status', type: 'select', required: true, options: ['Active', 'Discontinued'].map((value) => ({ value, label: value })) },
    ]
  }

  if (section === 'inventory') {
    return [
      { name: 'storeId', label: 'Store', type: 'select', required: true, options: data.stores.map((store) => ({ value: store.id, label: `${store.name} · ${store.city}` })) },
      { name: 'productId', label: 'Product', type: 'select', required: true, options: data.products.map((product) => ({ value: product.id, label: `${product.name} · ${product.sku}${product.status === 'Discontinued' ? ' · Discontinued' : ''}` })) },
      { name: 'quantity', label: 'Available quantity', type: 'number', required: true, min: 0, step: '1' },
      { name: 'minStock', label: 'Minimum stock level', type: 'number', required: true, min: 0, step: '1' },
      { name: 'movementType', label: 'Movement type', type: 'select', required: true, options: ['Stock In', 'Stock Out', 'Stock Adjustment'].map((value) => ({ value, label: value })) },
    ]
  }

  return [
    { name: 'name', label: 'Employee name', type: 'text', required: true },
    { name: 'email', label: 'Email address', type: 'email', required: true },
    { name: 'phone', label: 'Contact number', type: 'tel', required: true },
    { name: 'department', label: 'Department', type: 'text', required: true },
    { name: 'role', label: 'Role', type: 'text', required: true },
    { name: 'storeId', label: 'Assigned store', type: 'select', options: [{ value: '', label: 'Unassigned' }, ...data.stores.map((store) => ({ value: store.id, label: store.name }))] },
    { name: 'status', label: 'Employment status', type: 'select', required: true, options: ['Active', 'On leave', 'Inactive'].map((value) => ({ value, label: value })) },
  ]
}

function initialDraft(section: EditableSection, record?: EditableRecord): Record<string, string> {
  const values: Record<string, string> = {}
  if (record) {
    Object.entries(record).forEach(([key, value]) => {
      values[key] = value === null ? '' : String(value)
    })
    if (section === 'inventory') values.movementType = 'Stock Adjustment'
    return values
  }

  if (section === 'stores') values.status = 'Active'
  if (section === 'products') {
    values.category = 'Produce'
    values.price = '0'
    values.status = 'Active'
  }
  if (section === 'inventory') {
    values.quantity = '0'
    values.minStock = '10'
    values.movementType = 'Stock In'
  }
  if (section === 'employees') {
    values.status = 'Active'
    values.storeId = ''
  }
  return values
}

function App() {
  const [initialState] = useState(createInitialState)
  const [data, setData] = useState<AppData>(initialState.data)
  const [notice, setNotice] = useState<Notice | null>(initialState.notice)
  const [section, setSection] = useState<AppSection>('dashboard')
  const [form, setForm] = useState<{ section: EditableSection; id: string | null } | null>(null)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [details, setDetails] = useState<{ section: 'stores' | 'products'; record: DetailRecord } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(null), notice.kind === 'error' ? 6500 : 4200)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (!form && !details) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setForm(null)
        setDetails(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [form, details])

  function announce(kind: Notice['kind'], message: string) {
    setNotice({ kind, message })
  }

  function commitData(nextData: AppData, successMessage: string) {
    setData(nextData)
    try {
      saveAppData(nextData)
      announce('success', successMessage)
    } catch (error) {
      announce('error', `${getErrorMessage(error)} Your change is available until this page is refreshed.`)
    }
  }

  function openCreate(sectionToEdit: EditableSection) {
    setDraft(initialDraft(sectionToEdit))
    setForm({ section: sectionToEdit, id: null })
  }

  function openEdit(sectionToEdit: EditableSection, record: EditableRecord) {
    setDraft(initialDraft(sectionToEdit, record))
    setForm({ section: sectionToEdit, id: record.id })
  }

  function openDetails(sectionToView: 'stores' | 'products', record: DetailRecord) {
    setDetails({ section: sectionToView, record })
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) return

    const text = (key: string) => (draft[key] ?? '').trim()
    const number = (key: string) => Number(draft[key])

    if (form.section === 'stores') {
      const duplicateName = data.stores.some((store) => store.name.toLowerCase() === text('name').toLowerCase() && store.id !== form.id)
      if (duplicateName) {
        announce('error', 'A store with this name already exists.')
        return
      }

      const store: Store = {
        id: form.id ?? nextId('ST', data.stores),
        name: text('name'),
        address: text('address'),
        city: text('city'),
        state: text('state').toUpperCase(),
        manager: text('manager'),
        phone: text('phone'),
        status: (text('status') === 'Inactive' ? 'Inactive' : 'Active') as StoreStatus,
      }
      const stores = form.id ? data.stores.map((item) => item.id === form.id ? store : item) : [...data.stores, store]
      commitData({ ...data, stores }, form.id ? 'Store details updated.' : 'Store added.')
    } else if (form.section === 'products') {
      const duplicateSku = data.products.some((product) => product.sku.toLowerCase() === text('sku').toLowerCase() && product.id !== form.id)
      if (duplicateSku) {
        announce('error', 'A product with this SKU already exists.')
        return
      }
      const category = text('category') === '__new__' ? window.prompt('Enter the new product category:')?.trim() ?? '' : text('category')
      if (!category) {
        announce('error', 'Choose or enter a product category.')
        return
      }
      const product: Product = {
        id: form.id ?? nextId('PR', data.products),
        name: text('name'),
        sku: text('sku').toUpperCase(),
        category,
        description: text('description'),
        price: number('price'),
        status: (text('status') === 'Discontinued' ? 'Discontinued' : 'Active') as ProductStatus,
      }
      const products = form.id ? data.products.map((item) => item.id === form.id ? product : item) : [...data.products, product]
      commitData({ ...data, products }, form.id ? 'Product details updated.' : 'Product added.')
    } else if (form.section === 'inventory') {
      const quantity = number('quantity')
      const minStock = number('minStock')
      if (!Number.isInteger(quantity) || !Number.isInteger(minStock) || quantity < 0 || minStock < 0) {
        announce('error', 'Quantity and minimum stock must be whole numbers greater than or equal to zero.')
        return
      }
      const duplicateRecord = data.inventory.some((item) => item.storeId === text('storeId') && item.productId === text('productId') && item.id !== form.id)
      if (duplicateRecord) {
        announce('error', 'That product already has an inventory record for this store. Edit the existing record instead.')
        return
      }
      const product = data.products.find((item) => item.id === text('productId'))
      const store = data.stores.find((item) => item.id === text('storeId'))
      if (!product || !store) {
        announce('error', 'Select a valid store and product.')
        return
      }
      const current = form.id ? data.inventory.find((item) => item.id === form.id) : undefined
      const difference = current ? quantity - current.quantity : quantity
      const movementType = text('movementType') as TransactionType
      if ((movementType === 'Stock In' && difference < 0) || (movementType === 'Stock Out' && difference > 0)) {
        announce('error', `${movementType} must move the quantity in the matching direction. Choose Stock Adjustment for a correction.`)
        return
      }
      const inventoryRecord: InventoryRecord = {
        id: form.id ?? nextId('IN', data.inventory),
        storeId: store.id,
        productId: product.id,
        quantity,
        minStock,
        lastUpdated: new Date().toISOString(),
      }
      const inventory = form.id
        ? data.inventory.map((item) => item.id === form.id ? inventoryRecord : item)
        : [...data.inventory, inventoryRecord]
      let transactions = data.transactions
      if (difference !== 0) {
        const transaction: StockTransaction = {
          id: nextId('TX', data.transactions),
          productId: product.id,
          productName: product.name,
          storeId: store.id,
          storeName: store.name,
          type: movementType,
          quantity: Math.abs(difference),
          date: inventoryRecord.lastUpdated,
          description: current
            ? `Inventory updated from ${current.quantity} to ${quantity} units.`
            : `Initial inventory received: ${quantity} units.`,
        }
        transactions = [transaction, ...data.transactions]
      }
      commitData({ ...data, inventory, transactions }, form.id ? 'Inventory updated and movement recorded.' : 'Inventory record added.')
    } else {
      const duplicateEmail = data.employees.some((employee) => employee.email.toLowerCase() === text('email').toLowerCase() && employee.id !== form.id)
      if (duplicateEmail) {
        announce('error', 'An employee with this email address already exists.')
        return
      }
      const employee: Employee = {
        id: form.id ?? nextId('EM', data.employees),
        name: text('name'),
        email: text('email').toLowerCase(),
        phone: text('phone'),
        department: text('department'),
        role: text('role'),
        storeId: text('storeId') || null,
        status: (text('status') || 'Active') as EmployeeStatus,
      }
      const employees = form.id ? data.employees.map((item) => item.id === form.id ? employee : item) : [...data.employees, employee]
      commitData({ ...data, employees }, form.id ? 'Employee details updated.' : 'Employee added.')
    }

    setForm(null)
  }

  function handleDelete(sectionToDelete: EditableSection, id: string) {
    if (sectionToDelete === 'stores') {
      const store = data.stores.find((item) => item.id === id)
      if (!store || !window.confirm(`Delete ${store.name}? Its inventory records will be removed, employee assignments cleared, and transaction history kept.`)) return
      const nextData: AppData = {
        ...data,
        stores: data.stores.filter((item) => item.id !== id),
        inventory: data.inventory.filter((item) => item.storeId !== id),
        employees: data.employees.map((employee) => employee.storeId === id ? { ...employee, storeId: null } : employee),
        transactions: data.transactions.map((transaction) => transaction.storeId === id ? { ...transaction, storeId: null } : transaction),
      }
      commitData(nextData, 'Store deleted. Historical transactions were retained.')
      return
    }

    if (sectionToDelete === 'products') {
      const product = data.products.find((item) => item.id === id)
      if (!product || !window.confirm(`Delete ${product.name}? Its inventory records will be removed, and transaction history will be retained.`)) return
      const nextData: AppData = {
        ...data,
        products: data.products.filter((item) => item.id !== id),
        inventory: data.inventory.filter((item) => item.productId !== id),
        transactions: data.transactions.map((transaction) => transaction.productId === id ? { ...transaction, productId: null } : transaction),
      }
      commitData(nextData, 'Product deleted. Historical transactions were retained.')
      return
    }

    if (sectionToDelete === 'inventory') {
      const record = data.inventory.find((item) => item.id === id)
      if (!record || !window.confirm('Delete this inventory record? Transaction history will be retained.')) return
      commitData({ ...data, inventory: data.inventory.filter((item) => item.id !== id) }, 'Inventory record deleted.')
      return
    }

    const employee = data.employees.find((item) => item.id === id)
    if (!employee || !window.confirm(`Delete employee ${employee.name}?`)) return
    commitData({ ...data, employees: data.employees.filter((item) => item.id !== id) }, 'Employee deleted.')
  }

  function handleReset() {
    if (!window.confirm('Reset all local changes and restore the original sample data? This cannot be undone.')) return
    commitData(createSeedData(), 'Sample data restored.')
  }

  function handleExport() {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'store-operations-data.json'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      announce('success', 'Your data export has been downloaded.')
    } catch (error) {
      announce('error', `The data export failed. ${getErrorMessage(error)}`)
    }
  }

  function changeSection(nextSection: AppSection) {
    setSection(nextSection)
    setSidebarOpen(false)
  }

  const content = sectionContent[section]
  const lowStockCount = data.inventory.filter((item) => item.quantity < item.minStock).length
  const formFields = form ? getFormFields(form.section, data) : []
  const formTitle = form ? `${form.id ? 'Edit' : 'Add'} ${form.section === 'employees' ? 'employee' : form.section === 'inventory' ? 'inventory record' : form.section.slice(0, -1)}` : ''

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-scrim" type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark">N</div>
          <div className="brand-copy"><strong>northstar</strong><span>RETAIL OPERATIONS</span></div>
          <button className="icon-button sidebar-close" type="button" aria-label="Close menu" onClick={() => setSidebarOpen(false)}><Icon name="close" size={18} /></button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">N</span>
          <span className="workspace-copy"><strong>Northstar Markets</strong><small>Operations workspace</small></span>
          <Icon name="chevron" size={15} />
        </div>
        <nav className="primary-navigation" aria-label="Primary navigation">
          <span className="nav-section-label">WORKSPACE</span>
          {navigation.slice(0, 5).map((item) => (
            <NavButton key={item.section} item={item} active={section === item.section} onClick={() => changeSection(item.section)} />
          ))}
          <span className="nav-section-label nav-section-label--spaced">MANAGE</span>
          {navigation.slice(5).map((item) => (
            <NavButton key={item.section} item={item} active={section === item.section} onClick={() => changeSection(item.section)} badge={item.section === 'transactions' ? undefined : undefined} />
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-icon"><Icon name="alert" size={17} /></span><div><strong>Need a hand?</strong><span>Visit the help center</span></div><Icon name="arrow-up-right" size={14} /></div>
          <div className="sidebar-profile">
            <span className="profile-avatar">SO</span>
            <span className="profile-copy"><strong>Store Operations</strong><small>Administrator</small></span>
            <Icon name="more" size={18} />
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" type="button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Icon name="menu" size={21} /></button>
          <div className="breadcrumb"><span>Northstar Markets</span><Icon name="chevron" size={14} /><strong>{navigation.find((item) => item.section === section)?.label ?? content.title}</strong></div>
          <div className="topbar-actions">
            <span className="today-label"><Icon name="calendar" size={16} />{new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <button className="icon-button notification-button" type="button" aria-label={`${lowStockCount} low-stock alerts`} onClick={() => changeSection('inventory')}><Icon name="bell" size={19} />{lowStockCount > 0 && <span className="notification-dot" />}</button>
            <span className="topbar-divider" />
            <span className="topbar-user-avatar">SO</span>
          </div>
        </header>

        <main className="main-content">
          <div className="page-header">
            <div>
              <span className="page-eyebrow">{content.eyebrow}</span>
              <h1>{content.title}</h1>
              <p>{section === 'dashboard' ? `${content.description} ${new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}.` : content.description}</p>
            </div>
            {section === 'dashboard' && <span className="live-status"><i /> Live overview</span>}
          </div>

          {section === 'dashboard' && <DashboardPage data={data} onNavigate={changeSection} />}
          {['stores', 'products', 'inventory', 'employees', 'transactions'].includes(section) && (
            <ManagementPage
              key={section}
              data={data}
              section={section as ManagedSection}
              onAdd={() => openCreate(section as EditableSection)}
              onEdit={openEdit}
              onDelete={handleDelete}
              onDetails={openDetails}
            />
          )}
          {section === 'reports' && <ReportsPage data={data} />}
          {section === 'settings' && <SettingsPage data={data} onReset={handleReset} onExport={handleExport} />}
        </main>
        <footer className="app-footer"><span>Northstar Retail Operations</span><span>Local development data · Changes saved in this browser</span></footer>
      </div>

      {form && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setForm(null) }}>
          <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="form-title">
            <div className="dialog-header">
              <div><span className="dialog-eyebrow">{form.id ? `Record ${form.id}` : 'New record'}</span><h2 id="form-title">{formTitle}</h2></div>
              <button className="icon-button" type="button" aria-label="Close dialog" onClick={() => setForm(null)}><Icon name="close" size={19} /></button>
            </div>
            <form className="entity-form" onSubmit={handleSave}>
              <div className="form-grid">
                {formFields.map((field) => (
                  <label className={`form-field ${field.type === 'textarea' ? 'form-field--full' : ''}`} key={field.name}>
                    <span>{field.label}{field.required && <i> *</i>}</span>
                    {field.type === 'select' ? (
                      <select
                        disabled={form.id !== null && form.section === 'inventory' && (field.name === 'storeId' || field.name === 'productId')}
                        required={field.required}
                        value={draft[field.name] ?? ''}
                        onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))}
                      >
                        <option value="" disabled={field.required}>Select {field.label.toLowerCase()}</option>
                        {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        rows={3}
                        placeholder={field.placeholder}
                        value={draft[field.name] ?? ''}
                        onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))}
                      />
                    ) : (
                      <input
                        type={field.type}
                        min={field.min}
                        step={field.step}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={draft[field.name] ?? ''}
                        onChange={(event) => setDraft((current) => ({ ...current, [field.name]: event.target.value }))}
                      />
                    )}
                  </label>
                ))}
              </div>
              {form.section === 'inventory' && <p className="form-hint"><Icon name="alert" size={15} />Quantity changes are recorded in stock transactions. Use adjustment for corrections; an existing record’s store and product stay fixed.</p>}
              <div className="dialog-actions">
                <button className="button button--secondary" type="button" onClick={() => setForm(null)}>Cancel</button>
                <button className="button button--primary" type="submit"><Icon name="check" size={17} />{form.id ? 'Save changes' : 'Create record'}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {details && <DetailsDialog data={data} details={details} onClose={() => setDetails(null)} />}

      {notice && (
        <div className={`toast toast--${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          <span className="toast-icon"><Icon name={notice.kind === 'success' ? 'check' : notice.kind === 'warning' ? 'alert' : 'close'} size={17} /></span>
          <span>{notice.message}</span>
          <button className="icon-button" type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}><Icon name="close" size={16} /></button>
        </div>
      )}
    </div>
  )
}

function NavButton({ item, active, onClick, badge }: { item: NavigationItem; active: boolean; onClick: () => void; badge?: string }) {
  return (
    <button className={`nav-item ${active ? 'nav-item--active' : ''}`} type="button" aria-current={active ? 'page' : undefined} onClick={onClick}>
      <Icon name={item.icon} size={19} /><span>{item.label}</span>{badge && <small>{badge}</small>}
    </button>
  )
}

function DetailsDialog({ data, details, onClose }: { data: AppData; details: { section: 'stores' | 'products'; record: DetailRecord }; onClose: () => void }) {
  const isStore = details.section === 'stores'
  const store = isStore ? details.record as Store : null
  const product = !isStore ? details.record as Product : null
  const inventory = data.inventory.filter((item) => isStore ? item.storeId === store?.id : item.productId === product?.id)
  const employeeCount = store ? data.employees.filter((employee) => employee.storeId === store.id).length : 0
  const totalUnits = inventory.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="dialog-card details-dialog" role="dialog" aria-modal="true" aria-labelledby="details-title">
        <div className="dialog-header">
          <div><span className="dialog-eyebrow">{isStore ? `Store ${store?.id}` : `Product ${product?.id}`}</span><h2 id="details-title">{isStore ? store?.name : product?.name}</h2></div>
          <button className="icon-button" type="button" aria-label="Close details" onClick={onClose}><Icon name="close" size={19} /></button>
        </div>
        {store && (
          <>
            <div className="detail-grid">
              <DetailValue label="Address" value={`${store.address}, ${store.city}, ${store.state}`} />
              <DetailValue label="Store manager" value={store.manager} />
              <DetailValue label="Contact" value={store.phone} />
              <DetailValue label="Status" value={store.status} />
              <DetailValue label="Inventory units" value={totalUnits.toLocaleString()} />
              <DetailValue label="Team members" value={String(employeeCount)} />
            </div>
            <h3 className="detail-subheading">Inventory at this location</h3>
            <div className="detail-stock-list">
              {inventory.map((item) => {
                const itemProduct = data.products.find((candidate) => candidate.id === item.productId)
                return <div key={item.id}><span>{itemProduct?.name ?? 'Unknown product'}</span><strong>{item.quantity} units</strong></div>
              })}
              {inventory.length === 0 && <p className="empty-detail">No inventory records at this store yet.</p>}
            </div>
          </>
        )}
        {product && (
          <>
            <div className="detail-grid">
              <DetailValue label="SKU" value={product.sku} />
              <DetailValue label="Category" value={product.category} />
              <DetailValue label="Price" value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(product.price)} />
              <DetailValue label="Status" value={product.status} />
              <DetailValue label="Total units" value={totalUnits.toLocaleString()} />
              <DetailValue label="Stores carrying product" value={String(inventory.length)} />
              <DetailValue label="Description" value={product.description || 'No description provided.'} />
            </div>
            <h3 className="detail-subheading">Store availability</h3>
            <div className="detail-stock-list">
              {inventory.map((item) => {
                const itemStore = data.stores.find((candidate) => candidate.id === item.storeId)
                return <div key={item.id}><span>{itemStore?.name ?? 'Unknown store'}</span><strong>{item.quantity} units</strong></div>
              })}
              {inventory.length === 0 && <p className="empty-detail">This product is not currently stocked in any store.</p>}
            </div>
          </>
        )}
        <div className="dialog-actions"><button className="button button--secondary" type="button" onClick={onClose}>Close</button></div>
      </section>
    </div>
  )
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div className="detail-value"><span>{label}</span><strong>{value}</strong></div>
}

export default App
