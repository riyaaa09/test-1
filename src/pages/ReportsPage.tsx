import type { AppData, InventoryRecord } from '../domain/types'
import { Icon } from '../components/Icon'

function stockStatus(record: InventoryRecord) {
  if (record.quantity === 0) return 'Out of Stock'
  if (record.quantity < record.minStock) return 'Low Stock'
  return 'In Stock'
}

function currency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

export function ReportsPage({ data }: { data: AppData }) {
  const storeReports = data.stores.map((store) => {
    const records = data.inventory.filter((item) => item.storeId === store.id)
    return {
      store,
      units: records.reduce((sum, item) => sum + item.quantity, 0),
      low: records.filter((item) => item.quantity < item.minStock).length,
      products: records.length,
    }
  }).sort((a, b) => b.units - a.units)
  const productReports = data.products.map((product) => {
    const records = data.inventory.filter((item) => item.productId === product.id)
    return {
      product,
      units: records.reduce((sum, item) => sum + item.quantity, 0),
      stores: records.length,
      low: records.filter((item) => item.quantity < item.minStock).length,
    }
  }).sort((a, b) => a.units - b.units)
  const lowStock = data.inventory.filter((item) => item.quantity < item.minStock).sort((a, b) => a.quantity - b.quantity)
  const transactionTypes = ['Stock In', 'Stock Out', 'Stock Adjustment'] as const
  const movement = transactionTypes.map((type) => ({
    type,
    count: data.transactions.filter((transaction) => transaction.type === type).length,
    units: data.transactions.filter((transaction) => transaction.type === type).reduce((sum, transaction) => sum + transaction.quantity, 0),
  }))
  const maxMovement = Math.max(...movement.map((item) => item.units), 1)
  const employeeAllocation = data.stores.map((store) => ({
    store,
    count: data.employees.filter((employee) => employee.storeId === store.id && employee.status === 'Active').length,
  })).sort((a, b) => b.count - a.count)

  return (
    <div className="reports-content">
      <section className="report-summary-grid">
        <SummaryCard icon="inventory" label="Units across stores" value={data.inventory.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()} tone="blue" />
        <SummaryCard icon="alert" label="Low-stock records" value={lowStock.length.toString()} tone="amber" />
        <SummaryCard icon="transactions" label="Transactions logged" value={data.transactions.length.toString()} tone="violet" />
        <SummaryCard icon="dollar" label="Estimated stock value" value={currency(data.inventory.reduce((sum, item) => {
          const product = data.products.find((candidate) => candidate.id === item.productId)
          return sum + item.quantity * (product?.price ?? 0)
        }, 0))} tone="green" />
      </section>

      <section className="dashboard-grid dashboard-grid--wide report-grid">
        <article className="panel">
          <div className="panel-heading"><div><h2>Store-wise inventory report</h2><p>Current units and replenishment needs</p></div><Icon name="stores" className="heading-accent" /></div>
          <div className="report-store-list">
            {storeReports.map(({ store, units, low, products }) => (
              <div className="report-store-row" key={store.id}>
                <div className="report-store-name"><strong>{store.name}</strong><span>{store.city}, {store.state}</span></div>
                <div className="report-store-bar"><div className="rank-track"><div style={{ width: `${Math.max((units / Math.max(...storeReports.map((item) => item.units), 1)) * 100, 4)}%` }} /></div></div>
                <strong className="report-unit-count">{units.toLocaleString()}</strong>
                <span className={low ? 'report-low-count' : 'report-good-count'}>{low ? `${low} low` : `${products} SKUs ok`}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading"><div><h2>Stock movement summary</h2><p>Transactions by movement type</p></div><Icon name="reports" className="heading-accent" /></div>
          <div className="movement-summary-list">
            {movement.map((item) => (
              <div className="movement-summary-row" key={item.type}>
                <div className="movement-summary-head"><span>{item.type}</span><strong>{item.units.toLocaleString()} units</strong></div>
                <div className="bar-track"><div className={`bar-fill movement-fill--${item.type === 'Stock In' ? 'in' : item.type === 'Stock Out' ? 'out' : 'adjustment'}`} style={{ width: `${Math.max((item.units / maxMovement) * 100, 4)}%` }} /></div>
                <small>{item.count} transactions</small>
              </div>
            ))}
          </div>
          <div className="report-note"><Icon name="calendar" size={15} /> Showing all locally recorded activity</div>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid--three report-grid">
        <article className="panel report-table-panel">
          <div className="panel-heading"><div><h2>Product stock report</h2><p>Products with the least available units</p></div><Icon name="products" className="heading-accent" /></div>
          <div className="compact-report-list">
            {productReports.slice(0, 7).map(({ product, units, stores, low }) => (
              <div className="compact-report-row" key={product.id}>
                <div><strong>{product.name}</strong><span>{product.sku} · {product.category}</span></div>
                <div className="compact-report-value"><strong>{units}</strong><small>{low ? `${low} low` : `${stores} stores`}</small></div>
              </div>
            ))}
          </div>
        </article>

        <article className="panel report-table-panel">
          <div className="panel-heading"><div><h2>Low-stock report</h2><p>Items below their minimum level</p></div><span className="alert-count">{lowStock.length}</span></div>
          <div className="compact-report-list">
            {lowStock.slice(0, 7).map((item) => {
              const product = data.products.find((candidate) => candidate.id === item.productId)
              const store = data.stores.find((candidate) => candidate.id === item.storeId)
              const status = stockStatus(item)
              return (
                <div className="compact-report-row" key={item.id}>
                  <div><strong>{product?.name ?? 'Unknown product'}</strong><span>{store?.name ?? 'Unknown store'}</span></div>
                  <div className="compact-report-value"><strong className={status === 'Out of Stock' ? 'report-low-count' : ''}>{item.quantity} / {item.minStock}</strong><small>{status}</small></div>
                </div>
              )
            })}
            {lowStock.length === 0 && <div className="empty-inline"><Icon name="check" size={17} /> No low-stock products.</div>}
          </div>
        </article>

        <article className="panel report-table-panel">
          <div className="panel-heading"><div><h2>Employee allocation</h2><p>Active team members by store</p></div><Icon name="employees" className="heading-accent" /></div>
          <div className="allocation-list">
            {employeeAllocation.slice(0, 7).map(({ store, count }) => (
              <div className="allocation-row" key={store.id}>
                <span className="allocation-initial">{store.name.slice(0, 1)}</span>
                <div className="allocation-name"><strong>{store.name}</strong><span>{store.city}</span></div>
                <strong className="allocation-count">{count}</strong>
              </div>
            ))}
            <div className="allocation-unassigned"><span>Unassigned</span><strong>{data.employees.filter((employee) => employee.storeId === null && employee.status === 'Active').length}</strong></div>
          </div>
        </article>
      </section>
    </div>
  )
}

function SummaryCard({ icon, label, value, tone }: { icon: 'inventory' | 'alert' | 'transactions' | 'dollar'; label: string; value: string; tone: string }) {
  return (
    <article className="report-summary-card">
      <span className={`metric-icon metric-icon--${tone}`}><Icon name={icon} size={19} /></span>
      <div><span>{label}</span><strong>{value}</strong></div>
    </article>
  )
}
