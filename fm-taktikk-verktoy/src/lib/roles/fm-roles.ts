// Football Manager roller og vekter for attributter

export interface Role {
  id: string
  name: string
  displayName: string
  position: 'GK' | 'DEF' | 'MID' | 'ATT'
  description: string
  mentalAttributes: Record<string, number>
  physicalAttributes: Record<string, number>
  technicalAttributes: Record<string, number>
  positionBonus: string[] // Posisjoner som gir bonus
}

// Keeper-roller
export const keeperRoles: Role[] = [
  {
    id: 'gk_sweeper',
    name: 'SK',
    displayName: 'Sweeper Keeper',
    position: 'GK',
    description: 'Aktiv keeper som kommer ut fra målet',
    mentalAttributes: {
      anticipation: 8,
      decisions: 7,
      concentration: 8,
      positioning: 6,
      vision: 5,
    },
    physicalAttributes: {
      acceleration: 4,
      agility: 6,
      jumpingReach: 5,
      pace: 4,
      reflexes: 9,
    },
    technicalAttributes: {
      aerialReach: 7,
      commandOfArea: 8,
      communication: 6,
      handling: 9,
      kicking: 7,
      oneOnOnes: 8,
      rushingOut: 9,
      throwing: 6,
    },
    positionBonus: ['GK'],
  },
  {
    id: 'gk_defend',
    name: 'GK',
    displayName: 'Goalkeeper (Defend)',
    position: 'GK',
    description: 'Tradisjonell keeper som holder seg på linja',
    mentalAttributes: {
      anticipation: 9,
      decisions: 8,
      concentration: 9,
      positioning: 8,
      vision: 3,
    },
    physicalAttributes: {
      acceleration: 3,
      agility: 7,
      jumpingReach: 6,
      pace: 2,
      reflexes: 10,
    },
    technicalAttributes: {
      aerialReach: 8,
      commandOfArea: 7,
      communication: 7,
      handling: 10,
      kicking: 5,
      oneOnOnes: 7,
      rushingOut: 4,
      throwing: 7,
    },
    positionBonus: ['GK'],
  },
]

// Forsvarere
export const defenderRoles: Role[] = [
  {
    id: 'cb_defend',
    name: 'CD',
    displayName: 'Central Defender',
    position: 'DEF',
    description: 'Solid og pålitelig midtstopper',
    mentalAttributes: {
      anticipation: 8,
      bravery: 8,
      composure: 7,
      concentration: 9,
      decisions: 7,
      positioning: 9,
      teamwork: 7,
    },
    physicalAttributes: {
      acceleration: 5,
      agility: 5,
      jumpingReach: 8,
      pace: 5,
      strength: 8,
      stamina: 6,
    },
    technicalAttributes: {
      heading: 8,
      marking: 9,
      passing: 6,
      tackling: 8,
      technique: 5,
    },
    positionBonus: ['CB'],
  },
  {
    id: 'bpd_defend',
    name: 'BPD',
    displayName: 'Ball Playing Defender',
    position: 'DEF',
    description: 'Ballspillende midtstopper med gode pasninger',
    mentalAttributes: {
      anticipation: 8,
      composure: 8,
      concentration: 8,
      decisions: 8,
      positioning: 8,
      teamwork: 7,
      vision: 7,
    },
    physicalAttributes: {
      acceleration: 6,
      agility: 6,
      jumpingReach: 7,
      pace: 6,
      strength: 7,
      stamina: 6,
    },
    technicalAttributes: {
      firstTouch: 7,
      heading: 7,
      marking: 8,
      passing: 9,
      tackling: 7,
      technique: 8,
    },
    positionBonus: ['CB'],
  },
  {
    id: 'fb_support',
    name: 'FB',
    displayName: 'Full Back (Support)',
    position: 'DEF',
    description: 'Balansert ytreback som bidrar i angrep',
    mentalAttributes: {
      anticipation: 7,
      composure: 6,
      concentration: 7,
      decisions: 7,
      positioning: 7,
      teamwork: 8,
      workRate: 8,
    },
    physicalAttributes: {
      acceleration: 7,
      agility: 6,
      jumpingReach: 6,
      pace: 7,
      stamina: 8,
      strength: 6,
    },
    technicalAttributes: {
      crossing: 7,
      dribbling: 6,
      firstTouch: 6,
      marking: 7,
      passing: 7,
      tackling: 7,
    },
    positionBonus: ['LB', 'RB'],
  },
  {
    id: 'wb_attack',
    name: 'WB',
    displayName: 'Wing Back (Attack)',
    position: 'DEF',
    description: 'Offensiv ytreback som løper opp kantene',
    mentalAttributes: {
      anticipation: 6,
      composure: 6,
      decisions: 7,
      flair: 6,
      offTheBall: 7,
      teamwork: 7,
      workRate: 9,
    },
    physicalAttributes: {
      acceleration: 8,
      agility: 7,
      pace: 8,
      stamina: 9,
      strength: 5,
    },
    technicalAttributes: {
      crossing: 8,
      dribbling: 7,
      firstTouch: 6,
      marking: 6,
      passing: 7,
      tackling: 6,
    },
    positionBonus: ['LB', 'RB', 'LM', 'RM'],
  },
]

// Midtbane
export const midfielderRoles: Role[] = [
  {
    id: 'dm_defend',
    name: 'DM',
    displayName: 'Defensive Midfielder',
    position: 'MID',
    description: 'Defensiv midtbanespiller som bryter opp spill',
    mentalAttributes: {
      anticipation: 8,
      composure: 7,
      concentration: 8,
      decisions: 8,
      positioning: 8,
      teamwork: 8,
      workRate: 8,
    },
    physicalAttributes: {
      acceleration: 6,
      agility: 6,
      pace: 6,
      stamina: 7,
      strength: 7,
    },
    technicalAttributes: {
      firstTouch: 7,
      marking: 8,
      passing: 7,
      tackling: 9,
      technique: 6,
    },
    positionBonus: ['DM', 'CM'],
  },
  {
    id: 'dlp_support',
    name: 'DLP',
    displayName: 'Deep Lying Playmaker',
    position: 'MID',
    description: 'Dyptliggende spillefordeler med utmerket passning',
    mentalAttributes: {
      anticipation: 8,
      composure: 9,
      decisions: 9,
      flair: 7,
      teamwork: 7,
      vision: 9,
    },
    physicalAttributes: {
      acceleration: 5,
      agility: 6,
      pace: 5,
      stamina: 7,
    },
    technicalAttributes: {
      firstTouch: 9,
      longShots: 6,
      passing: 10,
      technique: 9,
    },
    positionBonus: ['DM', 'CM'],
  },
  {
    id: 'cm_support',
    name: 'CM',
    displayName: 'Central Midfielder',
    position: 'MID',
    description: 'Allsidig midtbanespiller',
    mentalAttributes: {
      anticipation: 7,
      composure: 7,
      decisions: 7,
      positioning: 7,
      teamwork: 8,
      vision: 7,
      workRate: 7,
    },
    physicalAttributes: {
      acceleration: 6,
      agility: 6,
      pace: 6,
      stamina: 8,
      strength: 6,
    },
    technicalAttributes: {
      firstTouch: 7,
      longShots: 6,
      passing: 8,
      tackling: 6,
      technique: 7,
    },
    positionBonus: ['CM', 'DM', 'CAM'],
  },
  {
    id: 'ap_support',
    name: 'AP',
    displayName: 'Advanced Playmaker',
    position: 'MID',
    description: 'Kreativ spillefordeler i fremskutt posisjon',
    mentalAttributes: {
      anticipation: 7,
      composure: 8,
      decisions: 8,
      flair: 8,
      offTheBall: 7,
      teamwork: 6,
      vision: 9,
    },
    physicalAttributes: {
      acceleration: 6,
      agility: 7,
      pace: 6,
      stamina: 7,
    },
    technicalAttributes: {
      dribbling: 8,
      firstTouch: 9,
      longShots: 7,
      passing: 9,
      technique: 9,
    },
    positionBonus: ['CAM', 'CM'],
  },
]

// Angrep
export const attackerRoles: Role[] = [
  {
    id: 'iw_support',
    name: 'IW',
    displayName: 'Inverted Winger',
    position: 'ATT',
    description: 'Kantspiller som drar innover',
    mentalAttributes: {
      anticipation: 7,
      composure: 7,
      decisions: 7,
      flair: 8,
      offTheBall: 7,
      vision: 7,
    },
    physicalAttributes: {
      acceleration: 8,
      agility: 8,
      pace: 8,
      stamina: 7,
    },
    technicalAttributes: {
      dribbling: 9,
      finishing: 7,
      firstTouch: 8,
      longShots: 7,
      passing: 7,
      technique: 8,
    },
    positionBonus: ['LAM', 'RAM', 'LM', 'RM'],
  },
  {
    id: 'af_attack',
    name: 'AF',
    displayName: 'Advanced Forward',
    position: 'ATT',
    description: 'Avansert spissmidtspiller',
    mentalAttributes: {
      anticipation: 9,
      composure: 8,
      decisions: 8,
      flair: 7,
      offTheBall: 9,
    },
    physicalAttributes: {
      acceleration: 8,
      agility: 7,
      pace: 8,
      stamina: 7,
      strength: 7,
    },
    technicalAttributes: {
      dribbling: 7,
      finishing: 9,
      firstTouch: 8,
      technique: 7,
    },
    positionBonus: ['ST'],
  },
  {
    id: 'f9_support',
    name: 'F9',
    displayName: 'False 9',
    position: 'ATT',
    description: 'Dyptrekkende spiss som skaper rom',
    mentalAttributes: {
      anticipation: 8,
      composure: 8,
      decisions: 8,
      flair: 8,
      offTheBall: 7,
      teamwork: 8,
      vision: 8,
    },
    physicalAttributes: {
      acceleration: 7,
      agility: 8,
      pace: 7,
      stamina: 8,
    },
    technicalAttributes: {
      dribbling: 8,
      finishing: 7,
      firstTouch: 9,
      passing: 8,
      technique: 9,
    },
    positionBonus: ['ST', 'CAM'],
  },
]

// Alle roller samlet
export const allRoles: Role[] = [
  ...keeperRoles,
  ...defenderRoles,
  ...midfielderRoles,
  ...attackerRoles,
]

// Hjelper-funksjoner
export function getRolesByPosition(position: string): Role[] {
  return allRoles.filter(role => role.positionBonus.includes(position))
}

export function getRoleById(roleId: string): Role | undefined {
  return allRoles.find(role => role.id === roleId)
}
