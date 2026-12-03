import type { AppData } from '../domain/types'
import { Icon } from '../components/Icon'

interface SettingsPageProps {
  data: AppData
  onReset: () => void
  onExport: () => void
}

export function SettingsPage({ data, onReset, onExport }: SettingsPageProps) {
  return (
    <div className="settings-content">
      <section className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon"><Icon name="building" size={20} /></span>
          <div><h2>Workspace overview</h2><p>Store Operations & Inventory Management</p></div>
        </div>
        <div className="settings-stat-grid">
          <div><span>Stores</span><strong>{data.stores.length}</strong></div>
          <div><span>Products</span><strong>{data.products.length}</strong></div>
          <div><span>Inventory records</span><strong>{data.inventory.length}</strong></div>
          <div><span>Employees</span><strong>{data.employees.length}</strong></div>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon settings-icon--green"><Icon name="inventory" size={20} /></span>
          <div><h2>Local development data</h2><p>Your edits are saved in this browser on this device.</p></div>
        </div>
        <div className="settings-callout"><Icon name="alert" size={18} /><p>Sample data is kept separate from the generated SharePoint connector. No runtime connector calls are made by this prototype.</p></div>
        <div className="settings-actions">
          <button className="button button--secondary" type="button" onClick={onExport}><Icon name="download" size={17} />Export data</button>
          <button className="button button--danger-outline" type="button" onClick={onReset}><Icon name="refresh" size={17} />Reset sample data</button>
        </div>
      </section>

      <section className="settings-card runtime-card">
        <div className="settings-card-heading">
          <span className="settings-icon settings-icon--blue"><Icon name="check" size={20} /></span>
          <div><h2>Managed Runtime configuration</h2><p>Existing app configuration and generated connector files are preserved.</p></div>
        </div>
        <div className="runtime-badges"><span><i /> Copilot Managed Runtime</span><span><i /> React + TypeScript</span><span><i /> Vite build</span></div>
      </section>
    </div>
  )
}
