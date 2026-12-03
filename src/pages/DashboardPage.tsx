import type { AppData, AppSection, InventoryRecord, StockTransaction, Store } from '../domain/types'
import { Icon } from '../components/Icon'

interface DashboardPageProps {
  data: AppData
  onNavigate: (section: AppSection) => void
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const compactNumber = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

function getInventoryStatus(record: InventoryRecord) {
  if (record.quantity === 0) return 'Out of Stock'
  if (record.quantity < record.minStock) return 'Low Stock'
  return 'In Stock'
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`
}

export function DashboardPage({ data, onNavigate }: DashboardPageProps) {
  const totalUnits = data.inventory.reduce((sum, item) => sum + item.quantity, 0)
  const lowStockCount = data.inventory.filter((item) => item.quantity < item.minStock).length
  const activeStores = data.stores.filter((store) => store.status === 'Active').length
  const activeProducts = data.products.filter((product) => product.status === 'Active').length
  const activeEmployees = data.employees.filter((employee) => employee.status === 'Active').length
  const stockValue = data.inventory.reduce((sum, item) => {
    const product = data.products.find((candidate) => candidate.id === item.productId)
    return sum + item.quantity * (product?.price ?? 0)
  }, 0)

  const inventoryByStore = data.stores
    .map((store) => ({
      store,
      units: data.inventory
        .filter((item) => item.storeId === store.id)
        .reduce((sum, item) => sum + item.quantity, 0),
    }))
    .sort((a, b) => b.units - a.units)

  const topStores = data.stores
    .map((store) => ({
      store,
      units: data.transactions
        .filter((transaction) => transaction.storeId === store.id)
        .reduce((sum, transaction) => sum + transaction.quantity, 0),
    }))
    .sort((a, b) => b.units - a.units)
    .slice(0, 4)
  const maxStoreUnits = Math.max(...inventoryByStore.map((item) => item.units), 1)
  const maxMovementByStore = Math.max(...topStores.map((item) => item.units), 1)

  const now = new Date()
  const monthBuckets = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    return {
      key: getMonthKey(month),
      label: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(month),
      inbound: 0,
      outbound: 0,
    }
  })

  data.transactions.forEach((transaction) => {
    const transactionDate = new Date(transaction.date)
    const bucket = monthBuckets.find((item) => item.key === getMonthKey(transactionDate))
    if (!bucket) return
    if (transaction.type === 'Stock In') bucket.inbound += transaction.quantity
    if (transaction.type === 'Stock Out') bucket.outbound += transaction.quantity
  })

  const monthlyMax = Math.max(...monthBuckets.flatMap((month) => [month.inbound, month.outbound]), 1)
  const lowStockItems = data.inventory
    .filter((item) => item.quantity < item.minStock)
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 5)

  const recentTransactions = [...data.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const metrics = [
    { label: 'Total stores', value: data.stores.length, note: `${activeStores} active locations`, icon: 'stores' as const, tone: 'blue' },
    { label: 'Total products', value: data.products.length, note: `${activeProducts} active products`, icon: 'products' as const, tone: 'violet' },
    { label: 'Total inventory', value: compactNumber.format(totalUnits), note: `Units on hand · ${currency.format(stockValue)} value`, icon: 'inventory' as const, tone: 'green' },
    { label: 'Low stock items', value: lowStockCount, note: 'Across all locations', icon: 'alert' as const, tone: 'amber' },
    { label: 'Total employees', value: data.employees.length, note: `${activeEmployees} active team members`, icon: 'employees' as const, tone: 'cyan' },
  ]

  return (
    <div className="dashboard-content">
      <section className="metric-grid" aria-label="Business metrics">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.label}>
            <div className={`metric-icon metric-icon--${metric.tone}`}><Icon name={metric.icon} size={19} /></div>
            <div className="metric-label">{metric.label}</div>
            <div className="metric-value">{metric.value}</div>
            <div className="metric-note">{metric.note}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid dashboard-grid--wide">
        <article className="panel store-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Store-wise inventory</h2>
              <p>Units available by location</p>
            </div>
            <button className="text-button" type="button" onClick={() => onNavigate('inventory')}>View inventory <Icon name="arrow-up-right" size={16} /></button>
          </div>
          <div className="store-bars">
            {inventoryByStore.slice(0, 6).map(({ store, units }) => (
              <div className="store-bar-row" key={store.id}>
                <div className="store-bar-label" title={store.name}>{store.name}</div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max((units / maxStoreUnits) * 100, 4)}%` }} /></div>
                <div className="store-bar-value">{units.toLocaleString()}</div>
              </div>
            ))}
          </div>
          <div className="chart-footnote"><span className="legend-dot legend-dot--blue" /> Units in active inventory records</div>
        </article>

        <article className="panel movement-panel">
          <div className="panel-heading">
            <div>
              <h2>Monthly stock movement</h2>
              <p>Inbound and outbound units</p>
            </div>
            <span className="panel-icon"><Icon name="transactions" size={18} /></span>
          </div>
          <div className="movement-chart" role="img" aria-label="Monthly stock movement bar chart">
            <div className="movement-y-labels"><span>{compactNumber.format(monthlyMax)}</span><span>{compactNumber.format(Math.round(monthlyMax / 2))}</span><span>0</span></div>
            <div className="movement-bars">
              {monthBuckets.map((month) => (
                <div className="movement-month" key={month.key}>
                  <div className="movement-column">
                    <div className="movement-bar movement-bar--in" title={`Stock In: ${month.inbound}`} style={{ height: `${Math.max((month.inbound / monthlyMax) * 100, month.inbound ? 4 : 0)}%` }} />
                    <div className="movement-bar movement-bar--out" title={`Stock Out: ${month.outbound}`} style={{ height: `${Math.max((month.outbound / monthlyMax) * 100, month.outbound ? 4 : 0)}%` }} />
                  </div>
                  <span>{month.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot legend-dot--blue" /> Stock In</span>
            <span><i className="legend-dot legend-dot--lavender" /> Stock Out</span>
          </div>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid--three">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <h2>Top-performing stores</h2>
              <p>Ranked by stock movement volume</p>
            </div>
            <Icon name="trend" className="heading-accent" />
          </div>
          <div className="rank-list">
            {topStores.map(({ store, units }, index) => (
              <StoreRank key={store.id} store={store} rank={index + 1} units={units} maxUnits={maxMovementByStore} />
            ))}
          </div>
        </article>

        <article className="panel low-stock-panel">
          <div className="panel-heading">
            <div>
              <h2>Low-stock alerts</h2>
              <p>{lowStockCount} items need attention</p>
            </div>
            <span className="alert-count">{lowStockCount}</span>
          </div>
          <div className="alert-list">
            {lowStockItems.length === 0 ? (
              <div className="empty-inline"><Icon name="check" size={17} /> All products are above minimum levels.</div>
            ) : lowStockItems.map((item) => <LowStockItem key={item.id} item={item} data={data} />)}
          </div>
          <button className="panel-footer-link" type="button" onClick={() => onNavigate('inventory')}>Review inventory <Icon name="chevron-right" size={15} /></button>
        </article>

        <article className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent stock transactions</h2>
              <p>Latest activity across stores</p>
            </div>
            <button className="icon-button subtle-button" type="button" aria-label="View all transactions" onClick={() => onNavigate('transactions')}><Icon name="arrow-up-right" size={17} /></button>
          </div>
          <div className="recent-list">
            {recentTransactions.map((transaction) => (
              <RecentTransaction key={transaction.id} transaction={transaction} />
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}

function StoreRank({ store, rank, units, maxUnits }: { store: Store; rank: number; units: number; maxUnits: number }) {
  return (
    <div className="rank-row">
      <span className={`rank-number ${rank === 1 ? 'rank-number--top' : ''}`}>{String(rank).padStart(2, '0')}</span>
      <div className="rank-content">
        <div className="rank-heading"><strong>{store.name}</strong><span>{units.toLocaleString()} units</span></div>
        <div className="rank-track"><div style={{ width: `${Math.max((units / maxUnits) * 100, 5)}%` }} /></div>
      </div>
    </div>
  )
}

function LowStockItem({ item, data }: { item: InventoryRecord; data: AppData }) {
  const product = data.products.find((candidate) => candidate.id === item.productId)
  const store = data.stores.find((candidate) => candidate.id === item.storeId)
  const status = getInventoryStatus(item)

  return (
    <div className="alert-row">
      <span className={`alert-indicator ${status === 'Out of Stock' ? 'alert-indicator--danger' : ''}`}><Icon name={status === 'Out of Stock' ? 'alert' : 'box'} size={16} /></span>
      <div className="alert-info">
        <strong>{product?.name ?? 'Unknown product'}</strong>
        <span>{store?.name ?? 'Unknown store'}</span>
      </div>
      <div className="alert-quantity">
        <strong>{item.quantity}</strong>
        <span>min {item.minStock}</span>
      </div>
    </div>
  )
}

function RecentTransaction({ transaction }: { transaction: StockTransaction }) {
  const icon = transaction.type === 'Stock In' ? '↓' : transaction.type === 'Stock Out' ? '↑' : '↔'
  const tone = transaction.type === 'Stock In' ? 'in' : transaction.type === 'Stock Out' ? 'out' : 'adjustment'

  return (
    <div className="recent-transaction">
      <span className={`transaction-type-icon transaction-type-icon--${tone}`}>{icon}</span>
      <div className="recent-transaction-info">
        <strong>{transaction.productName}</strong>
        <span>{transaction.storeName} · {formatDate(transaction.date)}</span>
      </div>
      <span className={`transaction-quantity transaction-quantity--${tone}`}>{transaction.type === 'Stock Out' ? '−' : '+'}{transaction.quantity}</span>
    </div>
  )
}
