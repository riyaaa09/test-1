import { useMemo, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import type {
  AppData,
  Employee,
  InventoryRecord,
  ManagedSection,
  Product,
  StockTransaction,
  Store,
} from '../domain/types'

export type EditableSection = Exclude<ManagedSection, 'transactions'>
export type EditableRecord = Store | Product | InventoryRecord | Employee
export type DetailRecord = Store | Product

interface ManagementPageProps {
  data: AppData
  section: ManagedSection
  onAdd: () => void
  onEdit: (section: EditableSection, record: EditableRecord) => void
  onDelete: (section: EditableSection, id: string) => void
  onDetails: (section: 'stores' | 'products', record: DetailRecord) => void
}

interface FilterDefinition {
  key: string
  label: string
  options: string[]
}

interface TableColumn {
  key: string
  label: string
}

interface TableRow {
  id: string
  search: string
  sort: Record<string, string | number>
  meta: Record<string, string>
  cells: Record<string, ReactNode>
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

const pageCopy: Record<ManagedSection, { title: string; description: string; addLabel?: string }> = {
  stores: { title: 'Store directory', description: 'Manage store locations, leadership, and operating status.', addLabel: 'Add store' },
  products: { title: 'Product catalog', description: 'Maintain product information, pricing, categories, and lifecycle.', addLabel: 'Add product' },
  inventory: { title: 'Inventory overview', description: 'Monitor stock levels across locations and keep shelves replenished.', addLabel: 'Add inventory' },
  employees: { title: 'Team directory', description: 'Manage employee profiles, departments, and store assignments.', addLabel: 'Add employee' },
  transactions: { title: 'Stock transactions', description: 'Review the movement and adjustment history across your stores.' },
}

function getStockStatus(record: InventoryRecord) {
  if (record.quantity === 0) return 'Out of Stock'
  if (record.quantity < record.minStock) return 'Low Stock'
  return 'In Stock'
}

function StatusPill({ children }: { children: string }) {
  const tone = children.toLowerCase().replaceAll(' ', '-')
  return <span className={`status-pill status-pill--${tone}`}>{children}</span>
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function getFilters(data: AppData, section: ManagedSection): FilterDefinition[] {
  switch (section) {
    case 'stores':
      return [
        { key: 'city', label: 'All cities', options: [...new Set(data.stores.map((store) => store.city))].sort() },
        { key: 'status', label: 'All statuses', options: ['Active', 'Inactive'] },
      ]
    case 'products':
      return [{ key: 'category', label: 'All categories', options: [...new Set(data.products.map((product) => product.category))].sort() }]
    case 'inventory':
      return [
        { key: 'store', label: 'All stores', options: data.stores.map((store) => store.id) },
        { key: 'status', label: 'All stock levels', options: ['In Stock', 'Low Stock', 'Out of Stock'] },
      ]
    case 'employees':
      return [
        { key: 'department', label: 'All departments', options: [...new Set(data.employees.map((employee) => employee.department))].sort() },
        { key: 'store', label: 'All stores', options: data.stores.map((store) => store.id) },
      ]
    case 'transactions':
      return [
        { key: 'type', label: 'All transaction types', options: ['Stock In', 'Stock Out', 'Stock Adjustment'] },
        { key: 'store', label: 'All stores', options: data.stores.map((store) => store.id) },
      ]
  }
}

function buildRows(
  data: AppData,
  section: ManagedSection,
  handlers: {
    onEdit: (section: EditableSection, record: EditableRecord) => void
    onDelete: (section: EditableSection, id: string) => void
    onDetails: (section: 'stores' | 'products', record: DetailRecord) => void
  }
): TableRow[] {
  if (section === 'stores') {
    return data.stores.map((store) => ({
      id: store.id,
      search: `${store.id} ${store.name} ${store.address} ${store.city} ${store.state} ${store.manager} ${store.phone}`,
      sort: { id: store.id, name: store.name, city: store.city, manager: store.manager, status: store.status },
      meta: { city: store.city, status: store.status },
      cells: {
        store: <div className="primary-cell"><span className="cell-avatar cell-avatar--store"><Icon name="stores" size={17} /></span><span><strong>{store.name}</strong><small>{store.id}</small></span></div>,
        location: <div className="two-line-cell"><strong>{store.city}, {store.state}</strong><small>{store.address}</small></div>,
        manager: <span className="table-main-text">{store.manager}</span>,
        contact: <span className="muted-cell">{store.phone}</span>,
        status: <StatusPill>{store.status}</StatusPill>,
      },
      onView: () => handlers.onDetails('stores', store),
      onEdit: () => handlers.onEdit('stores', store),
      onDelete: () => handlers.onDelete('stores', store.id),
    }))
  }

  if (section === 'products') {
    return data.products.map((product) => ({
      id: product.id,
      search: `${product.id} ${product.name} ${product.sku} ${product.category} ${product.description}`,
      sort: { id: product.id, name: product.name, sku: product.sku, category: product.category, price: product.price, status: product.status },
      meta: { category: product.category },
      cells: {
        product: <div className="primary-cell"><span className="cell-avatar cell-avatar--product"><Icon name="box" size={17} /></span><span><strong>{product.name}</strong><small>{product.id}</small></span></div>,
        sku: <span className="code-cell">{product.sku}</span>,
        category: <span className="category-label">{product.category}</span>,
        price: <strong className="table-main-text">{formatCurrency(product.price)}</strong>,
        status: <StatusPill>{product.status}</StatusPill>,
      },
      onView: () => handlers.onDetails('products', product),
      onEdit: () => handlers.onEdit('products', product),
      onDelete: () => handlers.onDelete('products', product.id),
    }))
  }

  if (section === 'inventory') {
    return data.inventory.map((item) => {
      const store = data.stores.find((candidate) => candidate.id === item.storeId)
      const product = data.products.find((candidate) => candidate.id === item.productId)
      const stockStatus = getStockStatus(item)
      return {
        id: item.id,
        search: `${item.id} ${store?.name ?? ''} ${product?.name ?? ''} ${product?.sku ?? ''}`,
        sort: { id: item.id, store: store?.name ?? '', product: product?.name ?? '', quantity: item.quantity, minStock: item.minStock, lastUpdated: item.lastUpdated },
        meta: { store: item.storeId, status: stockStatus },
        cells: {
          inventory: <span className="code-cell">{item.id}</span>,
          store: <div className="two-line-cell"><strong>{store?.name ?? 'Unknown store'}</strong><small>{store?.city ?? ''}, {store?.state ?? ''}</small></div>,
          product: <div className="two-line-cell"><strong>{product?.name ?? 'Unknown product'}</strong><small>{product?.sku ?? item.productId}</small></div>,
          quantity: <strong className={`quantity-cell ${stockStatus === 'Out of Stock' ? 'quantity-cell--danger' : stockStatus === 'Low Stock' ? 'quantity-cell--warning' : ''}`}>{item.quantity.toLocaleString()}</strong>,
          minimum: <span className="muted-cell">{item.minStock} units</span>,
          status: <StatusPill>{stockStatus}</StatusPill>,
          updated: <span className="muted-cell">{formatDate(item.lastUpdated)}</span>,
        },
        onEdit: () => handlers.onEdit('inventory', item),
        onDelete: () => handlers.onDelete('inventory', item.id),
      }
    })
  }

  if (section === 'employees') {
    return data.employees.map((employee) => {
      const store = data.stores.find((candidate) => candidate.id === employee.storeId)
      return {
        id: employee.id,
        search: `${employee.id} ${employee.name} ${employee.email} ${employee.phone} ${employee.department} ${employee.role} ${store?.name ?? ''}`,
        sort: { id: employee.id, name: employee.name, department: employee.department, role: employee.role, store: store?.name ?? '', status: employee.status },
        meta: { department: employee.department, store: employee.storeId ?? '' },
        cells: {
          employee: <div className="primary-cell"><span className="employee-avatar">{employee.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><span><strong>{employee.name}</strong><small>{employee.id}</small></span></div>,
          contact: <div className="two-line-cell"><strong>{employee.email}</strong><small>{employee.phone}</small></div>,
          department: <span className="category-label">{employee.department}</span>,
          role: <span className="table-main-text">{employee.role}</span>,
          store: <span className="muted-cell">{store?.name ?? 'Unassigned'}</span>,
          status: <StatusPill>{employee.status}</StatusPill>,
        },
        onEdit: () => handlers.onEdit('employees', employee),
        onDelete: () => handlers.onDelete('employees', employee.id),
      }
    })
  }

  return data.transactions.map((transaction: StockTransaction) => ({
    id: transaction.id,
    search: `${transaction.id} ${transaction.productName} ${transaction.storeName} ${transaction.type} ${transaction.description}`,
    sort: { id: transaction.id, date: transaction.date, product: transaction.productName, store: transaction.storeName, type: transaction.type, quantity: transaction.quantity },
    meta: { type: transaction.type, store: transaction.storeId ?? '' },
    cells: {
      transaction: <span className="code-cell">{transaction.id}</span>,
      product: <strong className="table-main-text">{transaction.productName}</strong>,
      store: <span className="muted-cell">{transaction.storeName}</span>,
      type: <StatusPill>{transaction.type}</StatusPill>,
      quantity: <strong className={transaction.type === 'Stock Out' ? 'quantity-cell--warning' : 'quantity-cell'}>{transaction.type === 'Stock Out' ? '−' : '+'}{transaction.quantity}</strong>,
      date: <span className="muted-cell">{formatDate(transaction.date)}</span>,
      description: <span className="muted-cell description-cell">{transaction.description}</span>,
    },
  }))
}

export function ManagementPage({ data, section, onAdd, onEdit, onDelete, onDetails }: ManagementPageProps) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const page = pageCopy[section]
  const filterDefinitions = getFilters(data, section)
  const rows = useMemo(() => buildRows(data, section, { onEdit, onDelete, onDetails }), [data, section, onEdit, onDelete, onDetails])
  const tableKey = [section, query, ...filterDefinitions.map((filter) => filters[filter.key] ?? '')].join('|')

  const filteredRows = rows.filter((row) => {
    if (query.trim() && !row.search.toLowerCase().includes(query.trim().toLowerCase())) return false
    return filterDefinitions.every((filter) => !filters[filter.key] || row.meta[filter.key] === filters[filter.key])
  })

  const columns = getColumns(section)
  const summary = section === 'stores'
    ? `${data.stores.filter((store) => store.status === 'Active').length} active locations`
    : section === 'products'
      ? `${data.products.filter((product) => product.status === 'Active').length} active products`
      : section === 'inventory'
        ? `${data.inventory.filter((item) => item.quantity < item.minStock).length} items at or below reorder point`
        : section === 'employees'
          ? `${data.employees.filter((employee) => employee.status === 'Active').length} active team members`
          : `${data.transactions.length} recorded movements`

  return (
    <div className="management-content">
      <div className="table-toolbar">
        <div className="toolbar-summary"><span className="toolbar-count">{filteredRows.length}</span><span>{summary}</span></div>
        <div className="table-toolbar-actions">
          <label className="search-field">
            <Icon name="search" size={17} />
            <input aria-label={`Search ${section}`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${section}...`} />
          </label>
          {filterDefinitions.map((filter) => (
            <label className="filter-field" key={filter.key}>
              <span className="sr-only">{filter.label}</span>
              <select value={filters[filter.key] ?? ''} onChange={(event) => setFilters((current) => ({ ...current, [filter.key]: event.target.value }))}>
                <option value="">{filter.label}</option>
                {filter.options.map((option) => {
                  const label = filter.key === 'store' && section !== 'stores'
                    ? data.stores.find((store) => store.id === option)?.name ?? option
                    : option
                  return <option key={option} value={option}>{label}</option>
                })}
              </select>
              <Icon name="chevron" size={15} />
            </label>
          ))}
          {page.addLabel && <button className="button button--primary" type="button" onClick={onAdd}><Icon name="plus" size={17} />{page.addLabel}</button>}
        </div>
      </div>
      <DataTable key={tableKey} columns={columns} rows={filteredRows} />
    </div>
  )
}

function getColumns(section: ManagedSection): TableColumn[] {
  switch (section) {
    case 'stores':
      return [{ key: 'store', label: 'Store' }, { key: 'location', label: 'Location' }, { key: 'manager', label: 'Store manager' }, { key: 'contact', label: 'Contact' }, { key: 'status', label: 'Status' }]
    case 'products':
      return [{ key: 'product', label: 'Product' }, { key: 'sku', label: 'SKU' }, { key: 'category', label: 'Category' }, { key: 'price', label: 'Price' }, { key: 'status', label: 'Status' }]
    case 'inventory':
      return [{ key: 'inventory', label: 'Inventory ID' }, { key: 'store', label: 'Store' }, { key: 'product', label: 'Product' }, { key: 'quantity', label: 'Available' }, { key: 'minimum', label: 'Minimum' }, { key: 'status', label: 'Stock status' }, { key: 'updated', label: 'Last updated' }]
    case 'employees':
      return [{ key: 'employee', label: 'Employee' }, { key: 'contact', label: 'Contact details' }, { key: 'department', label: 'Department' }, { key: 'role', label: 'Role' }, { key: 'store', label: 'Assigned store' }, { key: 'status', label: 'Status' }]
    case 'transactions':
      return [{ key: 'transaction', label: 'Transaction ID' }, { key: 'product', label: 'Product' }, { key: 'store', label: 'Store' }, { key: 'type', label: 'Type' }, { key: 'quantity', label: 'Quantity' }, { key: 'date', label: 'Date' }, { key: 'description', label: 'Description' }]
  }
}

function DataTable({ columns, rows }: { columns: TableColumn[]; rows: TableRow[] }) {
  const [sortKey, setSortKey] = useState('')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const pageSize = 8
  const hasActions = rows.some((row) => row.onView || row.onEdit || row.onDelete)

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows
    return [...rows].sort((a, b) => {
      const left = a.sort[sortKey] ?? ''
      const right = b.sort[sortKey] ?? ''
      const comparison = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
      return sortDirection === 'asc' ? comparison : -comparison
    })
  }, [rows, sortDirection, sortKey])

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function toggleSort(key: string) {
    if (sortKey === key) setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
    else {
      setSortKey(key)
      setSortDirection('asc')
    }
  }

  return (
    <section className="table-card" aria-label="Records">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" aria-sort={sortKey === column.key ? sortDirection === 'asc' ? 'ascending' : 'descending' : 'none'}>
                  <button className="sort-button" type="button" onClick={() => toggleSort(column.key)}>{column.label}<Icon name="sort" size={14} /></button>
                </th>
              ))}
              {hasActions && <th className="actions-heading" scope="col"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => <td key={column.key}>{row.cells[column.key]}</td>)}
                {hasActions && (
                  <td className="row-actions">
                    {row.onView && <button className="icon-button" type="button" aria-label={`View ${row.id}`} onClick={row.onView}><Icon name="eye" size={17} /></button>}
                    {row.onEdit && <button className="icon-button" type="button" aria-label={`Edit ${row.id}`} onClick={row.onEdit}><Icon name="edit" size={16} /></button>}
                    {row.onDelete && <button className="icon-button icon-button--danger" type="button" aria-label={`Delete ${row.id}`} onClick={row.onDelete}><Icon name="trash" size={16} /></button>}
                  </td>
                )}
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr><td className="table-empty" colSpan={columns.length + (hasActions ? 1 : 0)}><Icon name="search" size={20} /><strong>No matching records</strong><span>Try adjusting your search or filters.</span></td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="table-pagination">
        <span>Showing <strong>{sortedRows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, sortedRows.length)}</strong> of <strong>{sortedRows.length}</strong></span>
        <div className="pagination-controls">
          <button className="icon-button" type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><Icon name="chevron-left" size={17} /></button>
          <span>Page {currentPage} of {pageCount}</span>
          <button className="icon-button" type="button" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}><Icon name="chevron-right" size={17} /></button>
        </div>
      </div>
    </section>
  )
}
