import { useState } from 'react'
import { useLang } from '../context/useLang'

const emptyClient = () => ({ id: Date.now(), nom: '', tel: '', email: '', adr: '', cp: '', ville: '' })

export default function ProjectsList({ projets, clients, activeProjetId, onSelectProject, onCreateProject, onDeleteProject, onDuplicateProject, setClients }) {
  const { t } = useLang()
  const [showClientForm, setShowClientForm] = useState(false)
  const [clientForm, setClientForm] = useState(emptyClient())
  const [editClientId, setEditClientId] = useState(null)

  const handleCreateClient = () => {
    if (!clientForm.nom.trim()) return
    if (editClientId) {
      setClients(prev => prev.map(c => c.id === editClientId ? { ...clientForm } : c))
      setEditClientId(null)
    } else {
      setClients(prev => [...prev, { ...clientForm, id: Date.now() }])
    }
    setClientForm(emptyClient())
    setShowClientForm(false)
  }

  const handleEditClient = (c) => {
    setClientForm({ ...c })
    setEditClientId(c.id)
    setShowClientForm(true)
  }

  const handleDeleteClient = (id) => {
    if (!window.confirm('Supprimer ce client ?')) return
    setClients(prev => prev.filter(c => c.id !== id))
  }

  const fmtDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' })
    } catch { return dateStr }
  }

  return (
    <div>
      <div className="sec-header">
        <div>
          <div className="sec-title">{t('proj_title')}</div>
          <div className="sec-sub">{projets.length} projet(s)</div>
        </div>
        <button className="btn" onClick={onCreateProject}>{t('proj_nouveau')}</button>
      </div>

      {/* LISTE DES PROJETS */}
      {projets.length === 0 ? (
        <div className="empty">{t('proj_aucun')}</div>
      ) : (
        <div className="proj-list">
          {projets.map(p => {
            const isActive = p.id === activeProjetId
            const lignesCount = p.lignes.length + (p.variantes || []).reduce((s,v) => s + v.lignes.length, 0)
            const client = clients.find(c => c.id === p.clientId)
            const margeVal = parseFloat(String(p.marge || 0).replace(',', '.')) || 0
            const margePillMod = margeVal >= 20 ? '--high' : margeVal >= 10 ? '--mid' : '--low'
            return (
              <div key={p.id} className={`proj-row ${isActive ? 'proj-row--active' : ''}`}>
                <div className="proj-row-body">
                  <div className="proj-row-head">
                    {isActive && <span className="proj-badge-actif">{t('proj_actif')}</span>}
                    <span className="proj-row-nom">{p.nom}</span>
                    <span className="proj-row-client">
                      {client ? client.nom : (p.client || '—')} · {fmtDate(p.date)}
                    </span>
                  </div>
                  <div className="proj-row-sub">
                    <span>{lignesCount} {t('proj_lignes')} · TVA {p.tva}%</span>
                    {margeVal > 0 && (
                      <span className={`proj-marge-pill proj-marge-pill${margePillMod}`}>+{margeVal}%</span>
                    )}
                    {(p.variantes || []).length > 0 && (
                      <span className="text-brand">{(p.variantes || []).length} variante(s)</span>
                    )}
                    <span className="proj-ref">DEVIS-{p.ref}</span>
                  </div>
                </div>
                <div className="proj-row-actions">
                  <button className="btn btn-sm" onClick={() => onSelectProject(p.id)}>
                    {t('proj_ouvrir')}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => onDuplicateProject(p.id)}>
                    {t('proj_dupliquer')}
                  </button>
                  <button
                    className="btn btn-ghost btn-sm btn-danger"
                    onClick={() => { if (window.confirm(t('proj_confirmer_del'))) onDeleteProject(p.id) }}
                  >
                    {t('proj_supprimer')}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* CLIENTS */}
      <div style={{marginTop:32}}>
        <div className="sec-header">
          <div>
            <div className="sec-title" style={{fontSize:16}}>{t('proj_client_label')}</div>
            <div className="sec-sub">{clients.length} client(s)</div>
          </div>
          <button className="btn btn-ghost" onClick={() => { setShowClientForm(!showClientForm); setEditClientId(null); setClientForm(emptyClient()) }}>
            {t('proj_client_nouveau')}
          </button>
        </div>

        {showClientForm && (
          <div className="card">
            <div className="form-row">
              <div className="form-group" style={{flex:2, minWidth:140}}>
                <label>{t('proj_client_nom')}</label>
                <input value={clientForm.nom} onChange={e=>setClientForm({...clientForm,nom:e.target.value})} placeholder="Jean Dupont" />
              </div>
              <div className="form-group" style={{minWidth:120}}>
                <label>{t('proj_client_tel')}</label>
                <input value={clientForm.tel} onChange={e=>setClientForm({...clientForm,tel:e.target.value})} placeholder="06 00 00 00 00" />
              </div>
              <div className="form-group" style={{flex:2, minWidth:160}}>
                <label>{t('proj_client_email')}</label>
                <input value={clientForm.email} onChange={e=>setClientForm({...clientForm,email:e.target.value})} placeholder="email@exemple.fr" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group" style={{flex:3, minWidth:180}}>
                <label>{t('proj_client_adr')}</label>
                <input value={clientForm.adr} onChange={e=>setClientForm({...clientForm,adr:e.target.value})} placeholder="12 rue de la Paix" />
              </div>
              <div className="form-group" style={{width:90}}>
                <label>{t('proj_client_cp')}</label>
                <input value={clientForm.cp} onChange={e=>setClientForm({...clientForm,cp:e.target.value})} placeholder="75000" />
              </div>
              <div className="form-group" style={{flex:1, minWidth:120}}>
                <label>{t('proj_client_ville')}</label>
                <input value={clientForm.ville} onChange={e=>setClientForm({...clientForm,ville:e.target.value})} placeholder="Paris" />
              </div>
              <div className="form-group" style={{justifyContent:'flex-end', gap:6}}>
                <button className="btn" onClick={handleCreateClient}>{editClientId ? '✓ Sauver' : t('bp_confirmer')}</button>
                <button className="btn btn-ghost" onClick={()=>{setShowClientForm(false);setEditClientId(null)}}>{t('bp_annuler')}</button>
              </div>
            </div>
          </div>
        )}

        {clients.length > 0 && (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>{t('proj_client_nom')}</th>
                  <th>{t('proj_client_tel')}</th>
                  <th>{t('proj_client_email')}</th>
                  <th>{t('proj_client_ville')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c.id}>
                    <td style={{fontWeight:600}}>{c.nom}</td>
                    <td className="mono" style={{fontSize:12}}>{c.tel||'—'}</td>
                    <td className="text-sec" style={{fontSize:12}}>{c.email||'—'}</td>
                    <td style={{fontSize:12}}>{[c.cp,c.ville].filter(Boolean).join(' ')||'—'}</td>
                    <td style={{display:'flex',gap:4}}>
                      <button aria-label="Modifier" className="btn btn-ghost btn-sm" onClick={()=>handleEditClient(c)}>✏</button>
                      <button aria-label="Supprimer" className="btn btn-ghost btn-sm" onClick={()=>handleDeleteClient(c.id)}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
