import { useState, useRef, useEffect } from 'react'
import { useLang } from '../context/useLang'
import { translateLigne } from '../data/utils'
import PieceCalculator from './PieceCalculator'

const badgeClass = (cat) => {
  const m = {
    'Plomberie':'plomberie','Électricité':'electricite','Peinture':'peinture',
    'Carrelage':'carrelage','Menuiserie':'menuiserie','Maçonnerie':'maçonnerie',
    'Isolation':'isolation','Chauffage':'chauffage','Toiture':'toiture',"Main-d'œuvre":'mo',
    'Plumbing':'plomberie','Electrical':'electricite','Painting':'peinture',
    'Tiling':'carrelage','Carpentry':'menuiserie','Masonry':'maçonnerie',
    'Insulation':'isolation','Heating':'chauffage','Roofing':'toiture','Labour':'mo',
    'Hydraulika':'plomberie','Elektryka':'electricite','Malowanie':'peinture',
    'Kafelkowanie':'carrelage','Stolarstwo':'menuiserie','Murarstwo':'maçonnerie',
    'Izolacja':'isolation','Ogrzewanie':'chauffage','Pokrycia dachowe':'toiture','Robocizna':'mo',
  }
  return m[cat] || 'mo'
}

const numFmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmt  = (n) => numFmt.format(+n) + ' €'
const fmtN = (n) => numFmt.format(+n)
const fmtQ = (n) => (+n) % 1 === 0 ? String((+n) | 0) : numFmt.format(+n)

export default function Estimation({ basePrix, projet, setProjet, clients, onDevis }) {
  const { t } = useLang()
  const [form, setForm] = useState({ articleId:'', qte:'1', note:'', piece:'' })
  const [search, setSearch] = useState('')
  const [showDrop, setShowDrop] = useState(false)
  const [newVarianteName, setNewVarianteName] = useState('')
  const [addingVariante, setAddingVariante] = useState(false)
  const [notesState, setNotesState] = useState({ projetId: projet.id, open: !!projet.notes })
  const showNotes = notesState.projetId === projet.id ? notesState.open : !!projet.notes
  const toggleNotes = () => setNotesState({ projetId: projet.id, open: !showNotes })
  const comboRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (comboRef.current && !comboRef.current.contains(e.target)) setShowDrop(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const activeVarianteId = projet.activeVarianteId || null
  const variantes = projet.variantes || []

  const currentLignes = activeVarianteId === null
    ? projet.lignes
    : (variantes.find(v => v.id === activeVarianteId)?.lignes || [])

  const setCurrentLignes = (updater) => {
    if (activeVarianteId === null) {
      setProjet(prev => ({
        ...prev,
        lignes: typeof updater === 'function' ? updater(prev.lignes) : updater
      }))
    } else {
      setProjet(prev => ({
        ...prev,
        variantes: prev.variantes.map(v =>
          v.id !== activeVarianteId ? v : {
            ...v,
            lignes: typeof updater === 'function' ? updater(v.lignes) : updater
          }
        )
      }))
    }
  }

  const filtered = search.trim().length > 0
    ? basePrix.filter(p =>
        p.nom.toLowerCase().includes(search.toLowerCase()) ||
        p.cat.toLowerCase().includes(search.toLowerCase())
      )
    : basePrix

  const handleSelectArt = (p) => {
    setForm(f => ({ ...f, articleId: String(p.id) }))
    setSearch(p.nom)
    setShowDrop(false)
  }

  const handleSearchChange = (e) => {
    setSearch(e.target.value)
    setForm(f => ({ ...f, articleId: '' }))
    setShowDrop(true)
  }

  const handleAddLigne = () => {
    const art = basePrix.find(p => String(p.id) === String(form.articleId))
    const qte = parseFloat(String(form.qte).replace(',', '.'))
    if (!art || !qte || qte <= 0) return
    setCurrentLignes(prev => [...prev, {
      key:    art.key,
      catRaw: art.catRaw,
      nom:    art.nom,
      cat:    art.cat,
      unite:  art.unite,
      pu:     art.pu,
      qte,
      note:   form.note,
      piece:  form.piece,
    }])
    setForm({ articleId:'', qte:'1', note:'', piece:'' })
    setSearch('')
  }

  const handleDelLigne = (i) => {
    setCurrentLignes(prev => prev.filter((_,idx) => idx !== i))
  }

  const handleAddPieceLines = (lignes) => {
    setCurrentLignes(prev => [...prev, ...lignes.map(l => ({ ...l, piece: form.piece || '' }))])
  }

  // Variantes
  const handleAddVariante = () => {
    if (!newVarianteName.trim()) return
    const id = Date.now().toString()
    setProjet(prev => ({
      ...prev,
      variantes: [...(prev.variantes || []), { id, nom: newVarianteName.trim(), lignes: [] }]
    }))
    setNewVarianteName('')
    setAddingVariante(false)
  }

  const handleDeleteVariante = (id) => {
    setProjet(prev => ({
      ...prev,
      activeVarianteId: prev.activeVarianteId === id ? null : prev.activeVarianteId,
      variantes: prev.variantes.filter(v => v.id !== id)
    }))
  }

  const handleSwitchVariante = (id) => {
    setProjet(prev => ({ ...prev, activeVarianteId: id }))
  }

  // CSV export
  const handleExportCSV = () => {
    const lignes = currentLignes.map(l => translateLigne(l, t))
    const rows = [
      ['Désignation','Catégorie','Pièce','Quantité','Unité','PU HT','Total HT'],
      ...lignes.map(l => [l.nom, l.cat, l.piece||'', l.qte, l.unite, (+l.pu).toFixed(2), (l.qte*l.pu).toFixed(2)])
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n')
    const blob = new Blob(['﻿' + csv], { type:'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${projet.nom.replace(/ /g,'-')}-lignes.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const marge = parseFloat(String(projet.marge).replace(',', '.')) || 0
  const ht  = currentLignes.reduce((s,l) => s + l.qte * l.pu, 0)
  const htMarge = ht * (1 + marge / 100)
  const tva = htMarge * projet.tva / 100
  const ttc = htMarge + tva

  const clientsOptions = clients || []

  return (
    <div>
      <div className="sec-header">
        <div>
          <div className="sec-title">{t('est_title')}</div>
          <div className="sec-sub">{currentLignes.length} {t('est_lignes')}</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <button className="btn btn-ghost btn-sm" onClick={handleExportCSV}>{t('est_export_csv')}</button>
          <button className="btn" onClick={onDevis}>{t('est_voir_devis')}</button>
        </div>
      </div>

      {/* INFOS PROJET */}
      <div className="card">
        <div className="card-title">{t('est_infos')}</div>
        <div className="form-row">
          <div className="form-group" style={{flex:2, minWidth:160}}>
            <label>{t('est_nom')}</label>
            <input value={projet.nom} onChange={e=>setProjet(p=>({...p,nom:e.target.value}))} />
          </div>
          <div className="form-group" style={{flex:2, minWidth:140}}>
            <label>{t('est_client')}</label>
            {clientsOptions.length > 0 ? (
              <select
                value={projet.clientId || ''}
                onChange={e => setProjet(p => ({
                  ...p,
                  clientId: e.target.value ? Number(e.target.value) : null,
                  client: e.target.value
                    ? (clientsOptions.find(c => c.id === Number(e.target.value))?.nom || '')
                    : ''
                }))}
              >
                <option value="">{t('proj_choisir_client')}</option>
                {clientsOptions.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            ) : (
              <input value={projet.client} placeholder={t('est_client_placeholder')} onChange={e=>setProjet(p=>({...p,client:e.target.value}))} />
            )}
          </div>
          <div className="form-group" style={{width:130}}>
            <label>{t('est_date')}</label>
            <input type="date" value={projet.date} onChange={e=>setProjet(p=>({...p,date:e.target.value}))} />
          </div>
          <div className="form-group" style={{width:80}}>
            <label>{t('est_tva')}</label>
            <select value={projet.tva} onChange={e=>setProjet(p=>({...p,tva:parseInt(e.target.value)}))}>
              {[5.5,10,20].map(rate=>(<option key={rate} value={rate}>{rate}%</option>))}
            </select>
          </div>
          <div className="form-group" style={{width:80}}>
            <label>{t('est_marge')}</label>
            <input type="text" inputMode="decimal"
              value={projet.marge ?? ''}
              onChange={e=>setProjet(p=>({...p,marge:e.target.value}))}
            />
          </div>
        </div>
      </div>

      {/* NOTES PROJET */}
      <div className="card notes-card">
        <div
          className="notes-toggle-row"
          onClick={toggleNotes}
          role="button"
          tabIndex={0}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') toggleNotes() }}
          aria-expanded={showNotes}
        >
          <div className="card-title" style={{marginBottom:0}}>{t('est_notes_label')}</div>
          <div className="notes-has-content">
            {!showNotes && projet.notes && (
              <span className="notes-char-pill">{projet.notes.length} car.</span>
            )}
            <span className="notes-chevron">{showNotes ? '▲' : '▼'}</span>
          </div>
        </div>
        {showNotes && (
          <>
            <textarea
              className="notes-textarea"
              value={projet.notes || ''}
              onChange={e => setProjet(p => ({...p, notes: e.target.value}))}
              placeholder={t('est_notes_placeholder')}
            />
            <div className="notes-footer">
              <span className="notes-char-count">{(projet.notes || '').length} car.</span>
            </div>
          </>
        )}
      </div>

      {/* VARIANTES */}
      <div className="variante-bar">
        <button
          className={`variante-tab ${activeVarianteId === null ? 'active' : ''}`}
          onClick={() => handleSwitchVariante(null)}
        >
          {t('est_variante_principal')}
          <span className="variante-count">{projet.lignes.length}</span>
        </button>
        {variantes.map(v => (
          <div key={v.id} className="variante-tab-wrap">
            <button
              className={`variante-tab ${activeVarianteId === v.id ? 'active' : ''}`}
              onClick={() => handleSwitchVariante(v.id)}
            >
              {v.nom}
              <span className="variante-count">{v.lignes.length}</span>
            </button>
            {activeVarianteId === v.id && (
              <button
                className="variante-del"
                title={t('est_variante_del')}
                onClick={() => { if(window.confirm(t('est_variante_del') + ' ?')) handleDeleteVariante(v.id) }}
              >✕</button>
            )}
          </div>
        ))}
        {addingVariante ? (
          <div style={{display:'flex',gap:4,alignItems:'center'}}>
            <input
              className="variante-name-input"
              value={newVarianteName}
              onChange={e=>setNewVarianteName(e.target.value)}
              placeholder={t('est_variante_nom')}
              onKeyDown={e=>{ if(e.key==='Enter') handleAddVariante(); if(e.key==='Escape') setAddingVariante(false) }}
              autoFocus
            />
            <button aria-label="Confirmer" className="btn btn-sm" onClick={handleAddVariante}>✓</button>
            <button aria-label="Annuler" className="btn btn-ghost btn-sm" onClick={()=>setAddingVariante(false)}>✕</button>
          </div>
        ) : (
          <button className="variante-add-btn" onClick={()=>setAddingVariante(true)}>
            {t('est_variante_add')}
          </button>
        )}
      </div>

      {/* CALCULATEUR PIÈCE */}
      <PieceCalculator
        basePrix={basePrix}
        onAddLines={handleAddPieceLines}
        projetId={projet.id}
      />

      {/* AJOUT MANUEL */}
      <div className="card">
        <div className="card-title">{t('est_ajout_manuel')}</div>
        <div className="form-row">
          <div className="form-group" style={{flex:3, minWidth:180, position:'relative'}} ref={comboRef}>
            <label>{t('est_article')}</label>
            <input
              value={search}
              onChange={handleSearchChange}
              onFocus={() => setShowDrop(true)}
              placeholder={t('est_article_placeholder')}
              autoComplete="off"
              style={{width:'100%'}}
            />
            {showDrop && filtered.length > 0 && (
              <div className="combo-drop">
                {filtered.map(p => (
                  <div
                    key={p.id}
                    className={`combo-item ${String(p.id) === String(form.articleId) ? 'combo-item-active' : ''}`}
                    onMouseDown={() => handleSelectArt(p)}
                  >
                    <span className="combo-item-nom">{p.nom}</span>
                    <span className="combo-item-meta">{p.cat} · {fmtN(p.pu)} €/{p.unite}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="form-group" style={{width:80}}>
            <label>{t('est_quantite')}</label>
            <input type="text" inputMode="decimal" value={form.qte} onChange={e=>setForm({...form,qte:e.target.value})} placeholder="0" />
          </div>
          <div className="form-group" style={{minWidth:110}}>
            <label>{t('est_piece')}</label>
            <input value={form.piece} onChange={e=>setForm({...form,piece:e.target.value})} placeholder={t('est_piece_placeholder')} />
          </div>
          <div className="form-group" style={{minWidth:110}}>
            <label>{t('est_note')}</label>
            <input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder={t('est_note_placeholder')} />
          </div>
          <div className="form-group" style={{justifyContent:'flex-end'}}>
            <button className="btn" onClick={handleAddLigne}>{t('bp_confirmer')}</button>
          </div>
        </div>
      </div>

      {/* TABLEAU LIGNES */}
      {currentLignes.length === 0 ? (
        <div className="empty">{t('est_vide')}</div>
      ) : (
        <>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t('bp_designation')}</th>
                  <th>{t('est_cat')}</th>
                  <th>{t('est_piece')}</th>
                  <th>{t('est_note')}</th>
                  <th>{t('est_qte')}</th>
                  <th>{t('bp_unite')}</th>
                  <th>{t('est_pu')}</th>
                  <th>{t('est_total')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {currentLignes.map((l,i) => {
                  const tl = translateLigne(l, t)
                  return (
                    <tr key={i}>
                      <td className="tbl-idx">{String(i+1).padStart(2,'0')}</td>
                      <td style={{fontWeight:600}}>{tl.nom}</td>
                      <td><span className={`badge badge-${badgeClass(tl.cat)}`}>{tl.cat}</span></td>
                      <td className="tbl-meta">{l.piece||'—'}</td>
                      <td className="tbl-meta">{tl.note||'—'}</td>
                      <td className="mono">{fmtQ(l.qte)}</td>
                      <td className="mono">{l.unite}</td>
                      <td className="mono">{fmtN(l.pu)} €</td>
                      <td className="mono text-brand" style={{fontWeight:700}}>{fmt(l.qte*l.pu)}</td>
                      <td><button aria-label="Supprimer la ligne" className="btn btn-ghost btn-sm" onClick={()=>handleDelLigne(i)}>✕</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="totals">
            <div className="total-item">
              <div className="total-label">{t('est_total_ht')}</div>
              <div className="total-value">{fmt(ht)}</div>
            </div>
            {marge > 0 && (
              <>
                <div className="total-sep"></div>
                <div className="total-item">
                  <div className="total-label">{t('devis_marge')} {marge}%</div>
                  <div className="total-value emerald">{fmt(htMarge - ht)}</div>
                </div>
                <div className="total-sep"></div>
                <div className="total-item">
                  <div className="total-label">{t('devis_ht_marge')}</div>
                  <div className="total-value">{fmt(htMarge)}</div>
                </div>
              </>
            )}
            <div className="total-sep"></div>
            <div className="total-item">
              <div className="total-label">TVA {projet.tva}%</div>
              <div className="total-value">{fmt(tva)}</div>
            </div>
            <div className="total-sep"></div>
            <div className="total-item">
              <div className="total-label">{t('devis_ttc')}</div>
              <div className="total-value orange">{fmt(ttc)}</div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
