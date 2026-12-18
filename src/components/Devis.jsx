import { useState, useMemo } from 'react'
import { useLang } from '../context/useLang'
import { translateLigne } from '../data/utils'

const numFmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmt    = (n) => numFmt.format(+n) + ' €'
const fmtPdf = (n) => (+n).toFixed(2).replace('.',',') + ' EUR'
const fmtN   = (n) => numFmt.format(+n)
const fmtQ   = (n) => (+n) % 1 === 0 ? String((+n) | 0) : numFmt.format(+n)

const LATIN_MAP = {
  'ą':'a','Ą':'A','ć':'c','Ć':'C','ę':'e','Ę':'E','ł':'l','Ł':'L',
  'ń':'n','Ń':'N','ś':'s','Ś':'S','ź':'z','Ź':'Z','ż':'z','Ż':'Z',
  'œ':'oe','Œ':'OE','æ':'ae','Æ':'AE',
  'č':'c','Č':'C','š':'s','Š':'S','ž':'z','Ž':'Z','ř':'r','Ř':'R','ů':'u',
}
const pdfStr = (s) => Array.from(s || '')
  .map(c => LATIN_MAP[c] || c)
  .filter(c => { const cp = c.codePointAt(0); return (cp >= 32 && cp <= 255) || cp === 0x20AC })
  .join('').replace(/\s+/g, ' ').trim()

export default function Devis({ projet, clients, setProjet }) {
  const { t } = useLang()
  const [groupBy, setGroupBy] = useState('cat')
  const [showSig, setShowSig] = useState(false)
  const [selectedVarianteId, setSelectedVarianteId] = useState(null)

  const variantes = useMemo(() => projet.variantes || [], [projet.variantes])

  // Resolve which set of lignes to show
  const rawLignes = useMemo(
    () => selectedVarianteId !== null
      ? (variantes.find(v => v.id === selectedVarianteId)?.lignes || [])
      : projet.lignes,
    [selectedVarianteId, variantes, projet.lignes]
  )

  const lignes = useMemo(
    () => rawLignes.map(l => translateLigne(l, t)),
    [rawLignes, t]
  )

  const marge = parseFloat(String(projet.marge).replace(',', '.')) || 0
  const ht    = rawLignes.reduce((s,l) => s + l.qte * l.pu, 0)
  const htMarge = ht * (1 + marge / 100)
  const tva   = htMarge * projet.tva / 100
  const ttc   = htMarge + tva

  const today = new Date(projet.date).toLocaleDateString('fr-FR', {
    day:'2-digit', month:'long', year:'numeric'
  })

  const client = clients?.find(c => c.id === projet.clientId)
  const clientNom = client ? client.nom : (projet.client || '')
  const clientBlock = client
    ? [client.nom, client.adr, [client.cp, client.ville].filter(Boolean).join(' '), client.tel, client.email].filter(Boolean)
    : projet.client ? [projet.client] : []

  // Grouping
  const groups = useMemo(() => {
    const result = {}
    lignes.forEach(l => {
      const gkey = groupBy === 'piece'
        ? (l.piece || t('devis_sans_piece'))
        : l.cat
      if (!result[gkey]) result[gkey] = []
      result[gkey].push(l)
    })
    return result
  }, [lignes, groupBy, t])

  // Signature handlers
  const sig = projet.signature || { clientNom:'', clientDate:'', proNom:'', proDate:'' }
  const setSig = (field, val) => {
    setProjet(prev => ({
      ...prev,
      signature: { ...(prev.signature || {}), [field]: val }
    }))
  }

  // CSV export
  const handleExportCSV = () => {
    const rows = [
      ['Désignation','Catégorie','Pièce','Quantité','Unité','PU HT','Total HT'],
      ...lignes.map(l => [l.nom, l.cat, l.piece||'', l.qte, l.unite, (+l.pu).toFixed(2), (l.qte*l.pu).toFixed(2)]),
      [],
      ['Total HT', '', '', '', '', '', ht.toFixed(2)],
      ...(marge > 0 ? [['Marge ' + marge + '%', '', '', '', '', '', (htMarge-ht).toFixed(2)]] : []),
      ['TVA ' + projet.tva + '%', '', '', '', '', '', tva.toFixed(2)],
      ['Total TTC', '', '', '', '', '', ttc.toFixed(2)],
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n')
    const blob = new Blob(['﻿' + csv], { type:'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `devis-${projet.nom.replace(/ /g,'-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // PDF export
  const exportPDF = async () => {
    const { default: jsPDF } = await import('jspdf')
    const { default: autoTable } = await import('jspdf-autotable')
    const doc = new jsPDF()

    doc.setFontSize(22)
    doc.setTextColor('#9c7248')
    doc.text('ARTMARD', 14, 22)

    doc.setFontSize(15)
    doc.setTextColor('#111111')
    doc.text(pdfStr(projet.nom), 196, 22, { align:'right' })

    doc.setFontSize(9)
    doc.setTextColor('#999999')
    doc.text(`${pdfStr(t('devis_date'))} ${pdfStr(today)}`, 196, 30, { align:'right' })
    doc.text(`${pdfStr(t('devis_ref'))} DEVIS-${projet.ref}`, 196, 36, { align:'right' })
    if (clientNom) {
      doc.setTextColor('#444444')
      clientBlock.forEach((line, i) => {
        doc.text(pdfStr(line), 14, 30 + i * 6)
      })
    }

    doc.setDrawColor('#f0ede8')
    doc.line(14, 44, 196, 44)

    let y = 52

    Object.entries(groups).forEach(([grpName, lignesCat]) => {
      doc.setFontSize(9)
      doc.setTextColor('#9c7248')
      doc.text(pdfStr(grpName), 14, y)
      y += 4

      autoTable(doc, {
        startY: y,
        head: [[
          pdfStr(t('devis_designation')),
          pdfStr(t('devis_note')),
          pdfStr(t('devis_qte')),
          pdfStr(t('devis_unite')),
          pdfStr(t('devis_pu')),
          pdfStr(t('devis_total'))
        ]],
        body: lignesCat.map(l => [
          pdfStr(l.nom),
          pdfStr(l.note),
          fmtQ(l.qte),
          pdfStr(l.unite),
          fmtN(l.pu) + ' EUR',
          fmtPdf(l.qte * l.pu)
        ]),
        styles: { fontSize:8.5, cellPadding:4 },
        headStyles: { fillColor:[245,244,240], textColor:[180,175,165], fontStyle:'normal', fontSize:8 },
        alternateRowStyles: { fillColor:[250,249,247] },
        columnStyles: { 5: { halign:'right', fontStyle:'bold' } },
        margin: { left:14, right:14 }
      })

      y = doc.lastAutoTable.finalY + 10
    })

    const totalsBody = [
      [pdfStr(t('devis_ht')), fmtPdf(ht)],
    ]
    if (marge > 0) {
      totalsBody.push([pdfStr(`${t('devis_marge')} ${marge}%`), fmtPdf(htMarge - ht)])
      totalsBody.push([pdfStr(t('devis_ht_marge')), fmtPdf(htMarge)])
    }
    totalsBody.push([`TVA ${projet.tva}%`, fmtPdf(tva)])
    totalsBody.push([pdfStr(t('devis_ttc')), fmtPdf(ttc)])

    autoTable(doc, {
      startY: y,
      body: totalsBody,
      styles: { fontSize:10, cellPadding:5 },
      bodyStyles: { fillColor:[250,249,247] },
      columnStyles: {
        0: { halign:'right', textColor:[150,145,140] },
        1: { halign:'right', fontStyle:'bold' }
      },
      didParseCell: (data) => {
        if (data.row.index === totalsBody.length - 1) {
          data.cell.styles.fillColor = [44,36,32]
          data.cell.styles.textColor = data.column.index === 1 ? [201,149,106] : [253,250,246]
          data.cell.styles.fontSize  = 11
        }
      },
      margin: { left:120, right:14 }
    })

    y = doc.lastAutoTable.finalY

    // Remarques block in PDF
    if (projet.notes) {
      const remarquesY = doc.lastAutoTable.finalY + 14
      doc.setFontSize(8)
      doc.setTextColor('#999999')
      doc.text(pdfStr(t('devis_remarques')), 14, remarquesY)
      doc.setFontSize(9)
      doc.setTextColor('#444444')
      const splitNotes = doc.splitTextToSize(pdfStr(projet.notes), 170)
      doc.text(splitNotes, 14, remarquesY + 5)
      y = remarquesY + 5 + splitNotes.length * 5 + 4
    }

    // Signature block in PDF
    if (showSig) {
      const sigY = y + 10
      doc.setFontSize(8)
      doc.setTextColor('#999')
      doc.text(pdfStr(t('devis_sig_client')), 14, sigY)
      doc.text(pdfStr(t('devis_sig_pro')), 110, sigY)
      doc.setDrawColor('#ccc')
      doc.rect(14, sigY + 4, 80, 30)
      doc.rect(110, sigY + 4, 80, 30)
      if (sig.clientNom) {
        doc.setTextColor('#333')
        doc.text(pdfStr(sig.clientNom), 18, sigY + 14)
        if (sig.clientDate) doc.text(pdfStr(sig.clientDate), 18, sigY + 22)
      }
      if (sig.proNom) {
        doc.setTextColor('#333')
        doc.text(pdfStr(sig.proNom), 114, sigY + 14)
        if (sig.proDate) doc.text(pdfStr(sig.proDate), 114, sigY + 22)
      }
    }

    doc.save(`devis-${projet.nom.replace(/ /g,'-')}.pdf`)
  }

  if (rawLignes.length === 0) {
    return (
      <div className="empty">
        {t('devis_vide')} <strong>{selectedVarianteId ? variantes.find(v=>v.id===selectedVarianteId)?.nom : 'Estimation'}</strong> {t('devis_vide2')}
      </div>
    )
  }

  return (
    <div>
      <div className="sec-header">
        <div>
          <div className="sec-title">{t('devis_title')}</div>
        </div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap', alignItems:'center'}}>
          {variantes.length > 0 && (
            <select
              className="devis-variante-sel"
              value={selectedVarianteId || ''}
              onChange={e => setSelectedVarianteId(e.target.value || null)}
            >
              <option value="">{t('est_variante_principal')}</option>
              {variantes.map(v => <option key={v.id} value={v.id}>{v.nom}</option>)}
            </select>
          )}
          <button
            className={`btn btn-ghost btn-sm ${groupBy==='cat'?'btn-ghost-active':''}`}
            onClick={()=>setGroupBy('cat')}
          >{t('devis_groupe_cat')}</button>
          <button
            className={`btn btn-ghost btn-sm ${groupBy==='piece'?'btn-ghost-active':''}`}
            onClick={()=>setGroupBy('piece')}
          >{t('devis_groupe_piece')}</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setShowSig(!showSig)}>✍ {t('devis_sig_titre')}</button>
          <button className="btn btn-ghost btn-sm" onClick={handleExportCSV}>{t('devis_csv')}</button>
          <button className="btn btn-ghost" onClick={() => window.print()}>{t('devis_imprimer')}</button>
          <button className="btn" onClick={exportPDF}>{t('devis_pdf')}</button>
        </div>
      </div>

      <div className="devis-doc">

        {/* EN-TÊTE */}
        <div className="devis-header">
          <div>
            <div className="devis-company">🪚 ARTMARD</div>
            {clientBlock.length > 0 && (
              <div className="devis-client-block">
                <div className="devis-client-label">{t('devis_client').replace(':','').toUpperCase()}</div>
                {clientBlock.map((line,i) => (
                  <div key={i} className={i===0?"devis-client-name":"devis-client-detail"}>{line}</div>
                ))}
              </div>
            )}
          </div>
          <div className="devis-header-right">
            <div className="devis-title">{projet.nom}</div>
            <div className="devis-meta">
              {t('devis_date')} {today}<br/>
              {t('devis_ref')} DEVIS-{projet.ref}
              {selectedVarianteId && (
                <><br/><span className="text-brand">{variantes.find(v=>v.id===selectedVarianteId)?.nom}</span></>
              )}
            </div>
          </div>
        </div>

        {/* SECTIONS */}
        {Object.entries(groups).map(([grpName, lignesCat]) => {
          const sous = lignesCat.reduce((s,l) => s + l.qte*l.pu, 0)
          return (
            <div key={grpName} className="devis-section">
              <div className="devis-cat-header">
                <span className="devis-cat-name">{grpName}</span>
              </div>
              <div className="devis-tbl-wrap"><table className="devis-tbl">
                <thead>
                  <tr>
                    <th style={{width:'35%'}}>{t('devis_designation')}</th>
                    {groupBy === 'cat' && <th style={{width:80}}>{t('est_piece')}</th>}
                    <th>{t('devis_note')}</th>
                    <th style={{width:50}}>{t('devis_qte')}</th>
                    <th style={{width:50}}>{t('devis_unite')}</th>
                    <th style={{width:80}}>{t('devis_pu')}</th>
                    <th style={{width:90, textAlign:'right'}}>{t('devis_total')}</th>
                  </tr>
                </thead>
                <tbody>
                  {lignesCat.map((l,i) => (
                    <tr key={i}>
                      <td style={{fontWeight:600}}>{l.nom}</td>
                      {groupBy === 'cat' && <td className="tbl-meta">{l.piece||''}</td>}
                      <td className="tbl-meta">{l.note||''}</td>
                      <td className="mono">{fmtQ(l.qte)}</td>
                      <td className="mono text-sec">{l.unite}</td>
                      <td className="mono">{fmtN(l.pu)} &euro;</td>
                      <td className="mono" style={{textAlign:'right', fontWeight:700}}>{fmt(l.qte*l.pu)}</td>
                    </tr>
                  ))}
                  <tr className="devis-subtotal-row">
                    <td colSpan={groupBy==='cat'?6:5} style={{textAlign:'right'}}>
                      {t('devis_sous_total')} {grpName}
                    </td>
                    <td className="mono text-brand" style={{textAlign:'right', fontWeight:700}}>
                      {fmt(sous)}
                    </td>
                  </tr>
                </tbody>
              </table></div>
            </div>
          )
        })}

        {/* TOTAUX */}
        <div style={{display:'flex', justifyContent:'flex-end'}}>
          <div className="devis-totals-box">
            <div className="devis-total-row">
              <span className="text-sec">{t('devis_ht')}</span>
              <span className="devis-total-amt">{fmt(ht)}</span>
            </div>
            {marge > 0 && (
              <>
                <div className="devis-total-row devis-total-row--marge">
                  <span className="text-sec">{t('devis_marge')} {marge}%</span>
                  <span className="devis-total-amt">+{fmt(htMarge - ht)}</span>
                </div>
                <div className="devis-total-row" style={{borderTop:'1px solid #e5e3de', paddingTop:6}}>
                  <span style={{fontWeight:600}}>{t('devis_ht_marge')}</span>
                  <span className="devis-total-amt">{fmt(htMarge)}</span>
                </div>
              </>
            )}
            <div className="devis-total-row">
              <span className="text-sec">TVA {projet.tva}%</span>
              <span className="devis-total-amt">{fmt(tva)}</span>
            </div>
            <div className="devis-total-row ttc">
              <span>{t('devis_ttc')}</span>
              <span className="devis-total-amt">{fmt(ttc)}</span>
            </div>
          </div>
        </div>

        {/* REMARQUES */}
        {projet.notes && (
          <div className="devis-remarques">
            <div className="devis-remarques-label">{t('devis_remarques')}</div>
            <p className="devis-remarques-text">{projet.notes}</p>
          </div>
        )}

        {/* SIGNATURE */}
        {showSig && (
          <div className="devis-sig-section">
            <div className="devis-sig-title">{t('devis_sig_titre')}</div>
            <div className="devis-sig-grid">
              <div className="devis-sig-box">
                <div className="devis-sig-label">{t('devis_sig_client')}</div>
                <input
                  className="devis-sig-input"
                  placeholder={t('devis_sig_nom')}
                  value={sig.clientNom || ''}
                  onChange={e=>setSig('clientNom', e.target.value)}
                />
                <input
                  className="devis-sig-input"
                  type="date"
                  value={sig.clientDate || ''}
                  onChange={e=>setSig('clientDate', e.target.value)}
                />
                <div className="devis-sig-zone"></div>
              </div>
              <div className="devis-sig-box">
                <div className="devis-sig-label">{t('devis_sig_pro')}</div>
                <input
                  className="devis-sig-input"
                  placeholder={t('devis_sig_nom')}
                  value={sig.proNom || ''}
                  onChange={e=>setSig('proNom', e.target.value)}
                />
                <input
                  className="devis-sig-input"
                  type="date"
                  value={sig.proDate || ''}
                  onChange={e=>setSig('proDate', e.target.value)}
                />
                <div className="devis-sig-zone"></div>
              </div>
            </div>
          </div>
        )}

        {/* PIED */}
        <div className="devis-footer">
          {t('devis_mention')}
        </div>

      </div>
    </div>
  )
}
