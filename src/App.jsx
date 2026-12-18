import { useState, useMemo, useEffect } from 'react'
import { useLang } from './context/useLang'
import { initialBasePrix, CATALOG_VERSION } from './data/basePrix'
import { translatePrix } from './data/utils'
import { useLocalStorage } from './hooks/useLocalStorage'
import BasePrix from './components/BasePrix'
import Estimation from './components/Estimation'
import Devis from './components/Devis'
import ProjectsList from './components/ProjectsList'
import './index.css'

const LANGS = [
  { code:'fr', label:'🇫🇷 FR' },
  { code:'en', label:'🇬🇧 EN' },
  { code:'pl', label:'🇵🇱 PL' },
]

const makeProjet = () => ({
  id: Date.now(),
  ref: Date.now().toString().slice(-6),
  nom: 'Nouveau projet',
  client: '',
  clientId: null,
  date: new Date().toISOString().split('T')[0],
  tva: 10,
  marge: 0,
  lignes: [],
  variantes: [],
  activeVarianteId: null,
  notes: '',
  signature: null,
})

export default function App() {
  const [tab, setTab] = useState('projets')
  const [basePrix, setBasePrix] = useLocalStorage('estim-btp-prix', initialBasePrix, CATALOG_VERSION)
  const [projets, setProjets] = useLocalStorage('estim-btp-projets', [], 1)
  const [clients, setClients] = useLocalStorage('estim-btp-clients', [], 1)
  const [activeProjetId, setActiveProjetId] = useLocalStorage('estim-btp-active', null)
  const { lang, setLang, t } = useLang()

  // Migration depuis l'ancien format (single projet)
  useEffect(() => {
    try {
      const oldRaw = localStorage.getItem('estim-btp-projet')
      if (oldRaw && projets.length === 0) {
        const old = JSON.parse(oldRaw)
        const migrated = {
          ...makeProjet(),
          nom: old.nom || 'Projet importé',
          client: old.client || '',
          date: old.date || new Date().toISOString().split('T')[0],
          tva: old.tva || 10,
          lignes: (old.lignes || []).map(l => ({ ...l, piece: l.piece || '' })),
        }
        setProjets([migrated])
        setActiveProjetId(migrated.id)
        localStorage.removeItem('estim-btp-projet')
      }
    } catch { /* ignore bad stored data */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const basePrixTraduit = useMemo(() => translatePrix(basePrix, t), [basePrix, t])

  const activeProjet = useMemo(
    () => projets.find(p => p.id === activeProjetId) || null,
    [projets, activeProjetId]
  )

  const setActiveProjet = (updater) => {
    setProjets(prev => prev.map(p => {
      if (p.id !== activeProjetId) return p
      return typeof updater === 'function' ? updater(p) : updater
    }))
  }

  const handleCreateProject = () => {
    const p = makeProjet()
    setProjets(prev => [p, ...prev])
    setActiveProjetId(p.id)
    setTab('projet')
  }

  const handleSelectProject = (id) => {
    setActiveProjetId(id)
    setTab('projet')
  }

  const handleDeleteProject = (id) => {
    setProjets(prev => prev.filter(p => p.id !== id))
    if (activeProjetId === id) {
      const remaining = projets.filter(p => p.id !== id)
      setActiveProjetId(remaining.length > 0 ? remaining[0].id : null)
      if (remaining.length === 0) setTab('projets')
    }
  }

  const handleDuplicateProject = (id) => {
    const src = projets.find(p => p.id === id)
    if (!src) return
    const copy = {
      ...src,
      id: Date.now(),
      ref: Date.now().toString().slice(-6),
      nom: src.nom + ' (copie)',
    }
    setProjets(prev => [copy, ...prev])
    setActiveProjetId(copy.id)
    setTab('projet')
  }

  const canViewProjet = !!activeProjet

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">🪚</span>
          <span className="sidebar-brand-name">ARTMARD</span>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`sidebar-btn ${tab==='projets'?'active':''}`}
            onClick={() => setTab('projets')}
          >
            <span className="sidebar-num">01</span>
            {t('nav_projets')}
          </button>
          <button
            className={`sidebar-btn ${tab==='prix'?'active':''}`}
            onClick={() => setTab('prix')}
          >
            <span className="sidebar-num">02</span>
            {t('nav_prix')}
          </button>
          <button
            className={`sidebar-btn ${tab==='projet'?'active':''} ${!canViewProjet?'sidebar-btn--disabled':''}`}
            onClick={() => canViewProjet && setTab('projet')}
          >
            <span className="sidebar-num">03</span>
            {t('nav_estimation')}
          </button>
          <button
            className={`sidebar-btn ${tab==='devis'?'active':''} ${!canViewProjet?'sidebar-btn--disabled':''}`}
            onClick={() => canViewProjet && setTab('devis')}
          >
            <span className="sidebar-num">04</span>
            {t('nav_devis')}
          </button>
        </nav>

        <div className="sidebar-footer">
          {activeProjet && (
            <div className="sidebar-project">
              <div className="sidebar-proj-label">PROJET ACTIF</div>
              <div className="sidebar-proj-name">{activeProjet.nom}</div>
            </div>
          )}
          <div className="lang-switcher">
            {LANGS.map(l => (
              <button
                key={l.code}
                className={`lang-btn ${lang===l.code?'active':''}`}
                onClick={() => setLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="content">
          {tab==='projets' && (
            <ProjectsList
              projets={projets}
              clients={clients}
              activeProjetId={activeProjetId}
              onSelectProject={handleSelectProject}
              onCreateProject={handleCreateProject}
              onDeleteProject={handleDeleteProject}
              onDuplicateProject={handleDuplicateProject}
              setClients={setClients}
            />
          )}
          {tab==='prix' && <BasePrix basePrix={basePrixTraduit} setBasePrix={setBasePrix} />}
          {tab==='projet' && activeProjet && (
            <Estimation
              basePrix={basePrixTraduit}
              projet={activeProjet}
              setProjet={setActiveProjet}
              clients={clients}
              onDevis={() => setTab('devis')}
            />
          )}
          {tab==='devis' && activeProjet && (
            <Devis
              projet={activeProjet}
              clients={clients}
              setProjet={setActiveProjet}
            />
          )}
          {(tab==='projet' || tab==='devis') && !activeProjet && (
            <div className="empty">
              {t('proj_aucun')} —{' '}
              <button className="btn btn-sm" onClick={handleCreateProject}>{t('proj_nouveau')}</button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
