import { useState } from 'react'
import { useLang } from '../context/useLang'
import { getCatKey } from '../data/utils'

const CATS_FR = ['Plomberie','Électricité','Peinture','Carrelage','Menuiserie','Maçonnerie','Isolation','Chauffage','Toiture',"Main-d'œuvre"]
const UNITS   = ['m²','ml','m³','u','h','forfait','kg']

const badgeClass = (cat) => {
  const m = {
    'Plomberie':'plomberie','Électricité':'electricite','Peinture':'peinture',
    'Carrelage':'carrelage','Menuiserie':'menuiserie','Maçonnerie':'maçonnerie',
    'Isolation':'isolation','Chauffage':'chauffage','Toiture':'toiture','Main-d\'œuvre':'mo',
    'Plumbing':'plomberie','Electrical':'electricite','Painting':'peinture',
    'Tiling':'carrelage','Carpentry':'menuiserie','Masonry':'maçonnerie',
    'Insulation':'isolation','Heating':'chauffage','Roofing':'toiture','Labour':'mo',
    'Hydraulika':'plomberie','Elektryka':'electricite','Malowanie':'peinture',
    'Kafelkowanie':'carrelage','Stolarstwo':'menuiserie','Murarstwo':'maçonnerie',
    'Izolacja':'isolation','Ogrzewanie':'chauffage','Pokrycia dachowe':'toiture','Robocizna':'mo',
  }
  return m[cat] || 'mo'
}

export default function BasePrix({ basePrix, setBasePrix }) {
  const { t } = useLang()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ nom:'', cat:CATS_FR[0], unite:UNITS[0], pu:'' })
  const [editId, setEditId]           = useState(null)
  const [editForm, setEditForm]       = useState({ nom:'', cat:CATS_FR[0], unite:UNITS[0], pu:'' })

  const handleExportCSV = () => {
    const rows = [
      ['Désignation','Catégorie','Unité','Prix HT'],
      ...basePrix.map(p => [p.nom, p.catRaw||p.cat, p.unite, p.pu.toFixed(2)])
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n')
    const blob = new Blob(['﻿' + csv], { type:'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'base-de-prix.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportCSV = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const bom = '﻿'
        const raw = ev.target.result
        const text = raw.startsWith(bom) ? raw.slice(1) : raw
        const lines = text.split(/\r?\n/).slice(1)
        const newArticles = lines.flatMap(line => {
          if (!line.trim()) return []
          const cols = line.split(';').map(c => c.replace(/^"|"$/g,'').replace(/""/g,'"').trim())
          if (!cols[0] || !cols[3]) return []
          const pu = parseFloat(cols[3].replace(',','.'))
          if (isNaN(pu)) return []
          const cat = CATS_FR.includes(cols[1]) ? cols[1] : CATS_FR[0]
          return [{ id: Date.now() + Math.random(), nom:cols[0], cat, unite:cols[2]||'u', pu, isMO: cat === "Main-d'œuvre" }]
        })
        if (newArticles.length > 0) setBasePrix(prev => [...prev, ...newArticles])
      } catch { /* ignore */ }
    }
    reader.readAsText(file, 'utf-8')
    e.target.value = ''
  }

  const handleAdd = () => {
    if (!form.nom || !form.pu) return
    setBasePrix(prev => [...prev, {
      id: Date.now(),
      nom: form.nom,
      cat: form.cat,
      unite: form.unite,
      pu: parseFloat(String(form.pu).replace(',', '.')) || 0,
      isMO: form.cat === "Main-d'œuvre"
    }])
    setForm({ nom:'', cat:CATS_FR[0], unite:UNITS[0], pu:'' })
    setShowForm(false)
  }

  const handleStartEdit = (p) => {
    setShowForm(false)
    setEditId(p.id)
    setEditForm({ nom: p.nom, cat: p.catRaw || p.cat, unite: p.unite, pu: String(p.pu) })
  }

  const handleSaveEdit = () => {
    if (!editForm.nom || !editForm.pu) return
    const current = basePrix.find(p => p.id === editId)
    setBasePrix(prev => prev.map(article => {
      if (article.id !== editId) return article
      const nomChanged = editForm.nom !== current.nom
      return {
        ...article,
        nom:   editForm.nom,
        cat:   editForm.cat,
        unite: editForm.unite,
        pu:    parseFloat(String(editForm.pu).replace(',', '.')) || 0,
        isMO:  editForm.cat === "Main-d'œuvre",
        ...(nomChanged ? { key: undefined } : {}),
      }
    }))
    setEditId(null)
  }

  const handleCancelEdit = () => setEditId(null)

  return (
    <div>
      <div className="sec-header">
        <div>
          <div className="sec-title">{t('bp_title')}</div>
          <div className="sec-sub">{basePrix.length} {t('bp_articles')}</div>
        </div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <label className="btn btn-ghost btn-sm" style={{cursor:'pointer'}}>
            {t('est_import_bp')}
            <input type="file" accept=".csv" style={{display:'none'}} onChange={handleImportCSV} />
          </label>
          <button className="btn btn-ghost btn-sm" onClick={handleExportCSV}>{t('est_bp_export_csv')}</button>
          <button className="btn" onClick={() => { setShowForm(!showForm); setEditId(null) }}>
            {t('bp_ajouter')}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card">
          <div className="card-title">{t('bp_nouvel')}</div>
          <div className="form-row">
            <div className="form-group" style={{flex:2, minWidth:160}}>
              <label>{t('bp_designation')}</label>
              <input value={form.nom} onChange={e=>setForm({...form,nom:e.target.value})} placeholder={t('bp_placeholder')} />
            </div>
            <div className="form-group" style={{flex:1, minWidth:120}}>
              <label>{t('bp_categorie')}</label>
              <select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>
                {CATS_FR.map(c=><option key={c} value={c}>{t(getCatKey(c))}</option>)}
              </select>
            </div>
            <div className="form-group" style={{width:80}}>
              <label>{t('bp_unite')}</label>
              <select value={form.unite} onChange={e=>setForm({...form,unite:e.target.value})}>
                {UNITS.map(u=><option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="form-group" style={{width:110}}>
              <label>{t('bp_prix_ht')}</label>
              <input type="text" inputMode="decimal" value={form.pu} onChange={e=>setForm({...form,pu:e.target.value})} placeholder="0.00" />
            </div>
            <div className="form-group" style={{justifyContent:'flex-end', gap:6}}>
              <button className="btn" onClick={handleAdd}>{t('bp_confirmer')}</button>
              <button className="btn btn-ghost" onClick={()=>setShowForm(false)}>{t('bp_annuler')}</button>
            </div>
          </div>
        </div>
      )}

      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>{t('bp_designation')}</th>
              <th>{t('bp_categorie')}</th>
              <th>{t('bp_unite')}</th>
              <th>{t('bp_prix_ht')}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {basePrix.map((p,i) => editId === p.id ? (
              <tr key={p.id} style={{background:'#f0fdf9'}}>
                <td className="tbl-idx">{String(i+1).padStart(2,'0')}</td>
                <td>
                  <input
                    value={editForm.nom}
                    onChange={e=>setEditForm({...editForm,nom:e.target.value})}
                    style={{width:'100%',minWidth:120}}
                  />
                </td>
                <td>
                  <select value={editForm.cat} onChange={e=>setEditForm({...editForm,cat:e.target.value})}>
                    {CATS_FR.map(c=><option key={c} value={c}>{t(getCatKey(c))}</option>)}
                  </select>
                </td>
                <td>
                  <select value={editForm.unite} onChange={e=>setEditForm({...editForm,unite:e.target.value})}>
                    {UNITS.map(u=><option key={u}>{u}</option>)}
                  </select>
                </td>
                <td>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editForm.pu}
                    onChange={e=>setEditForm({...editForm,pu:e.target.value})}
                    style={{width:90}}
                  />
                </td>
                <td style={{display:'flex',gap:4,alignItems:'center'}}>
                  <button aria-label="Enregistrer" className="btn btn-sm" onClick={handleSaveEdit}>✓</button>
                  <button aria-label="Annuler" className="btn btn-ghost btn-sm" onClick={handleCancelEdit}>✕</button>
                </td>
              </tr>
            ) : (
              <tr key={p.id}>
                <td className="tbl-idx">{String(i+1).padStart(2,'0')}</td>
                <td style={{fontWeight:600}}>{p.nom}</td>
                <td><span className={`badge badge-${badgeClass(p.cat)}`}>{p.cat}</span></td>
                <td className="mono">{p.unite}</td>
                <td className="mono" style={{fontWeight:600}}>{p.pu.toFixed(2).replace('.',',')} €</td>
                <td><button aria-label="Modifier" className="btn btn-ghost btn-sm" onClick={()=>handleStartEdit(p)}>✏</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
