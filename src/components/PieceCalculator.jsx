import { useState, useEffect, useRef } from 'react'
import { useLang } from '../context/useLang'

const PIECE_DEFS = (t) => ([

  // ── PAR PIÈCE ────────────────────────────────────────────────────────
  {
    key: 'sdb', labelKey: 'piece_sdb', label: t('piece_sdb'), icon: '🚿', group: 0,
    lignes: [
      // Sanitaires (unités fixes)
      { ref: 'p_wc',                 calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_lavabo',             calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_receveur_douche',    calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_mitigeur_lavabo',    calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_mitigeur_douche',    calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_siphon_douche',      calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_bonde_sol',          calc:()=>1,                                 note: '1 u'                    },
      // Carrelage (calculé)
      { ref: 'p_carrelage_sol',      calc:(d)=>+(d.sol*1.12).toFixed(2),         note: t('piece_note_sol')      },
      { ref: 'p_carrelage_mur',      calc:(d)=>+(d.murs*1.12).toFixed(2),        note: t('piece_note_murs')     },
      { ref: 'p_colle',              calc:(d)=>Math.ceil((d.sol+d.murs)*1.12/5), note: t('piece_note_colle')    },
      { ref: 'p_joint',              calc:(d)=>Math.ceil((d.sol+d.murs)*1.12/8), note: t('piece_note_joint')    },
      { ref: 'p_bande_etanche',      calc:(d)=>Math.ceil(d.perim),               note: 'périmètre sol'          },
      // Plafond peint
      { ref: 'p_peinture',           calc:(d)=>+(d.plafond*1.05).toFixed(2),     note: t('piece_note_plafond')  },
      // Main d'œuvre
      { ref: 'p_pose_carrelage_sol', calc:(d)=>+d.sol.toFixed(2),                note: t('piece_note_sol')      },
      { ref: 'p_pose_carrelage_mur', calc:(d)=>+d.murs.toFixed(2),               note: t('piece_note_murs')     },
      { ref: 'p_pose_peinture',      calc:(d)=>+(d.plafond).toFixed(2),          note: t('piece_note_plafond')  },
      { ref: 'p_pose_sanitaires',    calc:()=>1,                                 note: '1 forfait'              },
      { ref: 'p_plombier',           calc:()=>8,                                 note: '8h'                     },
    ]
  },
  {
    key: 'cuisine', labelKey: 'piece_cuisine', label: t('piece_cuisine'), icon: '🍳', group: 0,
    lignes: [
      // Plomberie (unités fixes)
      { ref: 'p_plan_travail',       calc:(d)=>Math.max(2, Math.ceil(d.sol/4)),  note: '~1ml/4m²'               },
      { ref: 'p_robinet_arret',      calc:()=>2,                                 note: '2 u'                    },
      { ref: 'p_siphon_lavabo',      calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_mitigeur_lavabo',    calc:()=>1,                                 note: '1 u'                    },
      // Carrelage sol (calculé)
      { ref: 'p_carrelage_sol',      calc:(d)=>+(d.sol*1.10).toFixed(2),         note: t('piece_note_sol')      },
      { ref: 'p_colle',              calc:(d)=>Math.ceil(d.sol*1.1/5),           note: t('piece_note_colle')    },
      { ref: 'p_joint',              calc:(d)=>Math.ceil(d.sol*1.1/8),           note: t('piece_note_joint')    },
      // Peinture (calculée)
      { ref: 'p_peinture',           calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs'                   },
      { ref: 'p_peinture_plafond',   calc:(d)=>+(d.plafond*1.05).toFixed(2),     note: t('piece_note_plafond')  },
      // Électricité (calculée)
      { ref: 'p_prise',              calc:(d)=>Math.max(6, Math.ceil(d.sol/2)),  note: '~1/2m²'                 },
      { ref: 'p_prise_rj45',         calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_spot_led',           calc:(d)=>Math.ceil(d.sol/2),               note: '~1/2m²'                 },
      // Main d'œuvre
      { ref: 'p_pose_carrelage_sol', calc:(d)=>+d.sol.toFixed(2),                note: t('piece_note_sol')      },
      { ref: 'p_pose_peinture',      calc:(d)=>+(d.murs+d.plafond).toFixed(2),   note: t('piece_note_peinture') },
      { ref: 'p_plombier',           calc:()=>8,                                 note: '8h'                     },
      { ref: 'p_electricien',        calc:()=>4,                                 note: '4h'                     },
    ]
  },
  {
    key: 'chambre', labelKey: 'piece_chambre', label: t('piece_chambre'), icon: '🛏', group: 0,
    lignes: [
      // Sol (calculé)
      { ref: 'p_parquet',            calc:(d)=>+(d.sol*1.08).toFixed(2),         note: t('piece_note_parquet')  },
      { ref: 'p_sous_couche_parquet',calc:(d)=>+(d.sol*1.05).toFixed(2),         note: t('piece_note_parquet')  },
      { ref: 'p_plinthe_mdf',        calc:(d)=>Math.ceil(d.perim),               note: 'périmètre'              },
      // Peinture (calculée)
      { ref: 'p_peinture',           calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs'                   },
      { ref: 'p_peinture_plafond',   calc:(d)=>+(d.plafond*1.05).toFixed(2),     note: t('piece_note_plafond')  },
      { ref: 'p_sous_couche',        calc:(d)=>+((d.murs+d.plafond)*1.05).toFixed(2), note: 'murs+plafond'      },
      { ref: 'p_enduit',             calc:(d)=>+(d.murs*0.5).toFixed(2),         note: 'rebouchage partiel'     },
      // Menuiserie (unités fixes)
      { ref: 'p_porte',              calc:()=>1,                                 note: '1 u'                    },
      { ref: 'p_huisserie',          calc:()=>1,                                 note: '1 u'                    },
      // Main d'œuvre
      { ref: 'p_pose_parquet',       calc:(d)=>+d.sol.toFixed(2),                note: t('piece_note_parquet')  },
      { ref: 'p_pose_peinture',      calc:(d)=>+(d.murs+d.plafond).toFixed(2),   note: t('piece_note_peinture') },
      { ref: 'p_pose_porte',         calc:()=>1,                                 note: '1 u'                    },
    ]
  },
  {
    key: 'sejour', labelKey: 'piece_sejour', label: t('piece_sejour'), icon: '🛋', group: 0,
    lignes: [
      // Sol (calculé)
      { ref: 'p_parquet',            calc:(d)=>+(d.sol*1.08).toFixed(2),         note: t('piece_note_parquet')  },
      { ref: 'p_sous_couche_parquet',calc:(d)=>+(d.sol*1.05).toFixed(2),         note: t('piece_note_parquet')  },
      { ref: 'p_plinthe_mdf',        calc:(d)=>Math.ceil(d.perim),               note: 'périmètre'              },
      // Peinture (calculée)
      { ref: 'p_peinture',           calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs'                   },
      { ref: 'p_peinture_plafond',   calc:(d)=>+(d.plafond*1.05).toFixed(2),     note: t('piece_note_plafond')  },
      { ref: 'p_sous_couche',        calc:(d)=>+((d.murs+d.plafond)*1.05).toFixed(2), note: 'murs+plafond'      },
      { ref: 'p_enduit',             calc:(d)=>+(d.murs*0.5).toFixed(2),         note: 'rebouchage partiel'     },
      // Main d'œuvre
      { ref: 'p_pose_parquet',       calc:(d)=>+d.sol.toFixed(2),                note: t('piece_note_parquet')  },
      { ref: 'p_pose_peinture',      calc:(d)=>+(d.murs+d.plafond).toFixed(2),   note: t('piece_note_peinture') },
    ]
  },

  // ── PAR TRAVAUX ──────────────────────────────────────────────────────
  {
    key: 'peinture', labelKey: 'tpl_peinture', label: t('tpl_peinture'), icon: '🖌', group: 1,
    lignes: [
      { ref: 'p_peinture',           calc:(d)=>+(d.murs*1.05).toFixed(2),             note: 'murs' },
      { ref: 'p_peinture_plafond',   calc:(d)=>+(d.plafond*1.05).toFixed(2),          note: 'plafond' },
      { ref: 'p_sous_couche',        calc:(d)=>+((d.murs+d.plafond)*1.05).toFixed(2), note: 'murs+plafond' },
      { ref: 'p_enduit',             calc:(d)=>+(d.murs*0.5).toFixed(2),              note: 'rebouchage' },
      { ref: 'p_rebouchage',         calc:()=>2,                                       note: '2 u' },
      { ref: 'p_bande_joint',        calc:(d)=>Math.ceil(d.perim*0.3),                note: 'joints angles' },
      { ref: 'p_pose_peinture',      calc:(d)=>+(d.murs+d.plafond).toFixed(2),        note: 'murs+plafond' },
    ]
  },
  {
    key: 'carrelage', labelKey: 'tpl_carrelage', label: t('tpl_carrelage'), icon: '🔲', group: 1,
    lignes: [
      { ref: 'p_carrelage_sol',      calc:(d)=>+(d.sol*1.12).toFixed(2),         note: 'sol +12%' },
      { ref: 'p_carrelage_mur',      calc:(d)=>+(d.murs*1.12).toFixed(2),        note: 'murs +12%' },
      { ref: 'p_colle',              calc:(d)=>Math.ceil((d.sol+d.murs)*1.1/5),  note: 'sacs 25kg' },
      { ref: 'p_joint',              calc:(d)=>Math.ceil((d.sol+d.murs)*1.1/8),  note: 'sacs 5kg' },
      { ref: 'p_primaire_accrochage',calc:(d)=>+(d.murs).toFixed(2),             note: 'murs' },
      { ref: 'p_profil_seuil',       calc:()=>1,                                 note: '1 ml' },
      { ref: 'p_baguette_angle',     calc:()=>4,                                 note: '4 ml' },
      { ref: 'p_pose_carrelage_sol', calc:(d)=>+d.sol.toFixed(2),                note: 'sol' },
      { ref: 'p_pose_carrelage_mur', calc:(d)=>+d.murs.toFixed(2),               note: 'murs' },
    ]
  },
  {
    key: 'isolation', labelKey: 'tpl_isolation', label: t('tpl_isolation'), icon: '🧱', group: 1,
    lignes: [
      { ref: 'p_doublage_lv',        calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs' },
      { ref: 'p_laine_verre_200',    calc:(d)=>+(d.plafond*1.05).toFixed(2),     note: 'combles' },
      { ref: 'p_pare_vapeur',        calc:(d)=>+(d.plafond*1.05).toFixed(2),     note: 'combles' },
      { ref: 'p_placo',              calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs' },
      { ref: 'p_bande_joint',        calc:(d)=>Math.ceil(d.perim*0.5),           note: 'joints placo' },
      { ref: 'p_mousse_expansive',   calc:()=>2,                                 note: '2 u' },
      { ref: 'p_pose_isolation',     calc:(d)=>+(d.murs+d.plafond).toFixed(2),   note: 'murs+combles' },
      { ref: 'p_pose_placo',         calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs' },
    ]
  },
  {
    key: 'elec', labelKey: 'tpl_elec', label: t('tpl_elec'), icon: '⚡', group: 1,
    lignes: [
      { ref: 'p_tableau_24',         calc:()=>1,                                 note: '1 u' },
      { ref: 'p_diff_30ma',          calc:()=>2,                                 note: '2 u' },
      { ref: 'p_disjoncteur',        calc:(d)=>Math.max(6, Math.ceil(d.sol/4)),  note: '1/4m²' },
      { ref: 'p_cable',              calc:(d)=>Math.ceil(d.sol*6),               note: '~6ml/m²' },
      { ref: 'p_cable_15',           calc:(d)=>Math.ceil(d.sol*4),               note: '~4ml/m²' },
      { ref: 'p_gaine_icta',         calc:(d)=>Math.ceil(d.sol*5),               note: '~5ml/m²' },
      { ref: 'p_prise',              calc:(d)=>Math.max(4, Math.ceil(d.sol/2)),  note: '1/2m²' },
      { ref: 'p_inter',              calc:()=>3,                                 note: '3 u' },
      { ref: 'p_spot_led',           calc:(d)=>Math.ceil(d.sol/2),               note: '1/2m²' },
      { ref: 'p_detecteur_fumee',    calc:()=>1,                                 note: '1 u' },
      { ref: 'p_electricien',        calc:(d)=>Math.ceil(d.sol/2),               note: '~1h/2m²' },
    ]
  },
  {
    key: 'chauffage', labelKey: 'tpl_chauffage', label: t('tpl_chauffage'), icon: '🔥', group: 1,
    lignes: [
      { ref: 'p_radiateur_eau',        calc:(d)=>Math.max(1, Math.ceil(d.sol/12)), note: '1/12m²' },
      { ref: 'p_robinet_thermostat_r', calc:(d)=>Math.max(1, Math.ceil(d.sol/12)), note: 'par rad.' },
      { ref: 'p_thermostat',           calc:()=>1,                                  note: '1 u' },
      { ref: 'p_robinet_arret',        calc:(d)=>Math.max(2, Math.ceil(d.sol/6)),  note: '2 par circuit' },
      { ref: 'p_tuyau_per',            calc:(d)=>Math.ceil(d.perim*2),              note: 'distribution' },
      { ref: 'p_pose_radiateur',       calc:(d)=>Math.max(1, Math.ceil(d.sol/12)), note: 'par rad.' },
      { ref: 'p_chauffagiste',         calc:(d)=>Math.ceil(d.sol/5),               note: '~1h/5m²' },
    ]
  },
  {
    key: 'toiture', labelKey: 'tpl_toiture', label: t('tpl_toiture'), icon: '🏠', group: 1,
    lignes: [
      { ref: 'p_depose_toiture',     calc:(d)=>+(d.sol*1.2).toFixed(2),          note: 'surface ×1.2' },
      { ref: 'p_tuile_tc',           calc:(d)=>+(d.sol*1.2).toFixed(2),          note: 'surface ×1.2' },
      { ref: 'p_ecran_hpv',          calc:(d)=>+(d.sol*1.2).toFixed(2),          note: 'sous-toiture' },
      { ref: 'p_liteau',             calc:(d)=>Math.ceil(d.sol*1.2*3),           note: '~3ml/m²' },
      { ref: 'p_faitiere',           calc:(d)=>Math.ceil(d.perim/2),             note: 'faîte estimé' },
      { ref: 'p_closoir',            calc:()=>6,                                  note: '6 ml' },
      { ref: 'p_goutiere_pvc',       calc:(d)=>Math.ceil(d.perim),               note: 'périmètre' },
      { ref: 'p_descente_ep_pvc',    calc:(d)=>Math.ceil(d.perim/4)*3,           note: 'descentes ×3m' },
      { ref: 'p_isolation_rampant',  calc:(d)=>+(d.sol*1.2).toFixed(2),          note: 'rampants' },
      { ref: 'p_bande_solin',        calc:()=>5,                                  note: '5 ml' },
      { ref: 'p_pose_tuile',         calc:(d)=>+(d.sol*1.2).toFixed(2),          note: 'surface ×1.2' },
      { ref: 'p_pose_goutiere',      calc:(d)=>Math.ceil(d.perim),               note: 'périmètre' },
      { ref: 'p_echafaudage',        calc:(d)=>Math.ceil(d.perim*3),             note: 'périm×3m haut.' },
      { ref: 'p_couvreur',           calc:(d)=>Math.ceil(d.sol*1.2*0.8),         note: '~0.8h/m²' },
    ]
  },
  {
    key: 'renovation', labelKey: 'tpl_renovation', label: t('tpl_renovation'), icon: '🏗', group: 1,
    lignes: [
      { ref: 'p_demolition',         calc:(d)=>+(d.murs*0.1).toFixed(2),         note: '~10% murs' },
      { ref: 'p_placo',              calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs' },
      { ref: 'p_peinture',           calc:(d)=>+(d.murs*1.05).toFixed(2),        note: 'murs' },
      { ref: 'p_carrelage_sol',      calc:(d)=>+(d.sol*1.10).toFixed(2),         note: 'sol +10%' },
      { ref: 'p_colle',              calc:(d)=>Math.ceil(d.sol*1.1/5),           note: 'sacs' },
      { ref: 'p_joint',              calc:(d)=>Math.ceil(d.sol*1.1/8),           note: 'sacs' },
      { ref: 'p_prise',              calc:(d)=>Math.max(4, Math.ceil(d.sol/3)),  note: '1/3m²' },
      { ref: 'p_inter',              calc:()=>3,                                  note: '3 u' },
      { ref: 'p_porte',              calc:()=>2,                                  note: '2 u' },
      { ref: 'p_huisserie',          calc:()=>2,                                  note: '2 u' },
      { ref: 'p_laine_verre',        calc:(d)=>+(d.murs*0.5).toFixed(2),         note: '50% murs' },
      { ref: 'p_evacuation_dechets', calc:()=>1,                                  note: '1 benne' },
      { ref: 'p_macon',              calc:(d)=>Math.ceil(d.murs*0.3),            note: '~0.3h/m²' },
      { ref: 'p_peintre',            calc:(d)=>Math.ceil(d.murs*0.5),            note: '~0.5h/m²' },
      { ref: 'p_carreleur',          calc:(d)=>Math.ceil(d.sol*0.5),             note: '~0.5h/m²' },
      { ref: 'p_electricien',        calc:(d)=>Math.ceil(d.sol/3),               note: '~1h/3m²' },
    ]
  },
])

const fmt  = (n) => (+n).toFixed(2).replace('.',',') + ' €'
const fmtQ = (n) => (+n) % 1 === 0 ? (+n).toFixed(0) : (+n).toFixed(2)

const DEFAULT_DIMS = { L:'3', l:'2', h:'2.5', portes:'1', portesH:'2.04', portesL:'0.83', fenetres:'1', fenetresH:'1.15', fenetresL:'1.0' }

const readPc = (projetId) => {
  try {
    const raw = localStorage.getItem(`pc-${projetId}`)
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

const writePc = (projetId, data) => {
  try { localStorage.setItem(`pc-${projetId}`, JSON.stringify(data)) } catch { /* quota */ }
}

export default function PieceCalculator({ basePrix, onAddLines, projetId }) {
  const { t } = useLang()
  const prevId = useRef(projetId)

  const [typeIndex, setTypeIndex_] = useState(() => readPc(projetId).typeIndex ?? 0)
  const [dims,      setDims_]      = useState(() => readPc(projetId).dims ?? DEFAULT_DIMS)

  useEffect(() => {
    if (prevId.current === projetId) return
    prevId.current = projetId
    const saved = readPc(projetId)
    setTypeIndex_(saved.typeIndex ?? 0)
    setDims_(saved.dims ?? DEFAULT_DIMS)
  }, [projetId])

  const setTypeIndex = (v) => {
    setTypeIndex_(v)
    writePc(projetId, { typeIndex: v, dims })
  }

  const setDims = (newDims) => {
    setDims_(newDims)
    writePc(projetId, { typeIndex, dims: newDims })
  }

  const setDim = (key, val) => setDims({ ...dims, [key]: val })
  const pf = (v) => Math.max(0, parseFloat(String(v).replace(',', '.')) || 0)

  const types = PIECE_DEFS(t)
  const def   = types[typeIndex]

  const calcDims = () => {
    const L = pf(dims.L), l = pf(dims.l), h = pf(dims.h)
    const portes = pf(dims.portes), portesH = pf(dims.portesH), portesL = pf(dims.portesL)
    const fenetres = pf(dims.fenetres), fenetresH = pf(dims.fenetresH), fenetresL = pf(dims.fenetresL)
    const sol     = +(L * l).toFixed(2)
    const plafond = sol
    const perim   = +(2*(L+l)).toFixed(2)
    const brut    = +(perim * h).toFixed(2)
    const ouv     = +(portes * portesH * portesL + fenetres * fenetresH * fenetresL).toFixed(2)
    const murs    = +(Math.max(0, brut - ouv)).toFixed(2)
    return { sol, plafond, murs, perim }
  }

  const d = calcDims()

  const lignesCalc = def.lignes.map(ld => {
    const art = basePrix.find(p => p.key === ld.ref)
    if (!art) return null
    const qte = ld.calc(d)
    return { ...art, qte, note: ld.note, total: qte * art.pu }
  }).filter(Boolean)

  const lignesMat = lignesCalc.filter(l => !l.isMO)
  const lignesMO  = lignesCalc.filter(l => l.isMO)

  const totalMat   = lignesMat.reduce((s,l) => s + l.total, 0)
  const totalMO    = lignesMO.reduce((s,l)  => s + l.total, 0)
  const grandTotal = totalMat + totalMO

  const handleAdd = () => {
    onAddLines(lignesCalc.map(l => ({
      key:           l.key,
      catRaw:        l.catRaw,
      nom:           l.nom,
      cat:           l.cat,
      unite:         l.unite,
      pu:            l.pu,
      qte:           l.qte,
      notePieceKey:  def.labelKey,
      notePieceDims: `${dims.L}×${dims.l}`,
    })))
  }

  const renderLignes = (lignes, color) => lignes.map((l,i) => (
    <div key={i} className="preview-line">
      <div>
        <div className="pl-name">{l.nom}</div>
        <div className="pl-calc">{fmtQ(l.qte)} {l.unite} · {l.note}</div>
      </div>
      <div style={{textAlign:'right'}}>
        <div className="pl-price">{l.pu.toFixed(2).replace('.',',')} €/{l.unite}</div>
        <div className="pl-total" style={{color}}>{fmt(l.total)}</div>
      </div>
    </div>
  ))

  const typesRoom   = types.filter(tp => tp.group === 0)
  const typesWork   = types.filter(tp => tp.group === 1)

  return (
    <div className="piece-calc">
      <div className="piece-calc-title">{t('piece_titre')}</div>

      {/* PAR PIÈCE */}
      <div className="piece-type-group-label">{t('piece_group_piece')}</div>
      <div className="piece-type-row">
        {typesRoom.map((tp) => {
          const i = types.indexOf(tp)
          return (
            <button
              key={tp.key}
              className={`piece-type-btn ${typeIndex===i?'active':''}`}
              onClick={() => setTypeIndex(i)}
            >
              {tp.icon} {tp.label}
            </button>
          )
        })}
      </div>

      {/* PAR TRAVAUX */}
      <div className="piece-type-group-label">{t('piece_group_travaux')}</div>
      <div className="piece-type-row" style={{marginBottom:20}}>
        {typesWork.map((tp) => {
          const i = types.indexOf(tp)
          return (
            <button
              key={tp.key}
              className={`piece-type-btn ${typeIndex===i?'active':''}`}
              onClick={() => setTypeIndex(i)}
            >
              {tp.icon} {tp.label}
            </button>
          )
        })}
      </div>

      {/* DIMENSIONS */}
      <div className="pc-section-label">{t('piece_longueur')} / {t('piece_largeur')} / {t('piece_hauteur')}</div>
      <div className="pc-dims-grid">
        <div className="form-group">
          <label>{t('piece_longueur')}</label>
          <input type="text" inputMode="decimal" value={dims.L}
            onChange={e=>setDim('L', e.target.value)} />
        </div>
        <div className="form-group">
          <label>{t('piece_largeur')}</label>
          <input type="text" inputMode="decimal" value={dims.l}
            onChange={e=>setDim('l', e.target.value)} />
        </div>
        <div className="form-group">
          <label>{t('piece_hauteur')}</label>
          <input type="text" inputMode="decimal" value={dims.h}
            onChange={e=>setDim('h', e.target.value)} />
        </div>
      </div>

      {/* OUVERTURES */}
      <div className="pc-section-label">{t('piece_portes')} &amp; {t('piece_fenetres')}</div>
      <div className="pc-ouvertures">

        <div className="pc-ouv-group">
          <div className="pc-ouv-title">{t('piece_portes')}</div>
          <div className="form-group">
            <label>{t('piece_portes')}</label>
            <input type="text" inputMode="numeric" value={dims.portes}
              onChange={e=>setDim('portes', e.target.value)} />
          </div>
          <div className="pc-ouv-row">
            <div className="form-group">
              <label>{t('piece_porte_h')}</label>
              <div className="pc-std-hint">std 2.04 m</div>
              <input type="text" inputMode="decimal" value={dims.portesH}
                onChange={e=>setDim('portesH', e.target.value)} />
            </div>
            <div className="form-group">
              <label>{t('piece_porte_l')}</label>
              <div className="pc-std-hint">std 0.83 m</div>
              <input type="text" inputMode="decimal" value={dims.portesL}
                onChange={e=>setDim('portesL', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="pc-ouv-group">
          <div className="pc-ouv-title">{t('piece_fenetres')}</div>
          <div className="form-group">
            <label>{t('piece_fenetres')}</label>
            <input type="text" inputMode="numeric" value={dims.fenetres}
              onChange={e=>setDim('fenetres', e.target.value)} />
          </div>
          <div className="pc-ouv-row">
            <div className="form-group">
              <label>{t('piece_fenetre_h')}</label>
              <div className="pc-std-hint">std 1.15 m</div>
              <input type="text" inputMode="decimal" value={dims.fenetresH}
                onChange={e=>setDim('fenetresH', e.target.value)} />
            </div>
            <div className="form-group">
              <label>{t('piece_fenetre_l')}</label>
              <div className="pc-std-hint">std 1.00 m</div>
              <input type="text" inputMode="decimal" value={dims.fenetresL}
                onChange={e=>setDim('fenetresL', e.target.value)} />
            </div>
          </div>
        </div>

      </div>

      {/* SURFACES CALCULÉES */}
      <div className="dim-grid">
        <div className="dim-box">
          <div className="dim-label">{t('piece_sol')}</div>
          <div className="dim-val">{d.sol}</div>
          <div className="dim-unit">m²</div>
        </div>
        <div className="dim-box">
          <div className="dim-label">{t('piece_murs')}</div>
          <div className="dim-val">{d.murs}</div>
          <div className="dim-unit">m²</div>
        </div>
        <div className="dim-box">
          <div className="dim-label">{t('piece_plafond')}</div>
          <div className="dim-val">{d.plafond}</div>
          <div className="dim-unit">m²</div>
        </div>
        <div className="dim-box">
          <div className="dim-label">{t('piece_perimetre')}</div>
          <div className="dim-val">{d.perim}</div>
          <div className="dim-unit">ml</div>
        </div>
      </div>

      {/* MATÉRIAUX */}
      <div className="pc-group-label text-brand">{t('pc_materiaux')}</div>
      {renderLignes(lignesMat, '#10b981')}
      <div className="pc-subtotal">
        <span>{t('pc_st_mat')}</span>
        <span className="text-brand" style={{fontWeight:700}}>{fmt(totalMat)}</span>
      </div>

      {/* MAIN D'ŒUVRE */}
      <div className="pc-group-label" style={{color:'var(--clr-brand-dk,#059669)'}}>{t('pc_mo')}</div>
      {renderLignes(lignesMO, '#059669')}
      <div className="pc-subtotal">
        <span>{t('pc_st_mo')}</span>
        <span style={{color:'var(--clr-brand-dk,#059669)', fontWeight:700}}>{fmt(totalMO)}</span>
      </div>

      {/* TOTAL */}
      <div className="pc-grand-total">
        <span style={{fontSize:13, fontWeight:700, color:'#e2e8f0'}}>{t('piece_total')}</span>
        <span className="mono" style={{fontSize:22, fontWeight:700, color:'var(--clr-brand,#10b981)'}}>{fmt(grandTotal)}</span>
      </div>

      <button
        className="btn btn-green"
        style={{width:'100%', justifyContent:'center', marginTop:4}}
        onClick={handleAdd}
      >
        {t('piece_ajouter')}
      </button>
    </div>
  )
}
