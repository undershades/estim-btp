const CAT_KEYS = {
  'Plomberie':     'cat_key_Plomberie',
  'Électricité':   'cat_key_Electricite',
  'Peinture':      'cat_key_Peinture',
  'Carrelage':     'cat_key_Carrelage',
  'Menuiserie':    'cat_key_Menuiserie',
  'Maçonnerie':    'cat_key_Maçonnerie',
  'Isolation':     'cat_key_Isolation',
  'Chauffage':     'cat_key_Chauffage',
  'Toiture':       'cat_key_Toiture',
  'Main-d\'œuvre': 'cat_key_MO',
}

export function translatePrix(basePrix, t) {
  return basePrix.map(p => ({
    ...p,
    nom: p.key ? t(p.key) : p.nom,
    catRaw: p.cat,
    cat: CAT_KEYS[p.cat] ? t(CAT_KEYS[p.cat]) : p.cat,
    isMO: p.isMO || false,
  }))
}

export function getCatKey(cat) {
  return CAT_KEYS[cat] || cat
}

export function translateLigne(ligne, t) {
  const note = ligne.notePieceKey
    ? `${t(ligne.notePieceKey)} (${ligne.notePieceDims}m)`
    : ligne.note
  return {
    ...ligne,
    nom: ligne.key ? t(ligne.key) : ligne.nom,
    cat: ligne.catRaw
      ? (CAT_KEYS[ligne.catRaw] ? t(CAT_KEYS[ligne.catRaw]) : ligne.catRaw)
      : ligne.cat,
    note,
  }
}