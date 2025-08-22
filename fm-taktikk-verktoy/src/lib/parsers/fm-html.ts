import * as cheerio from 'cheerio'
import { z } from 'zod'

// Definer spillerdata schema
const PlayerDataSchema = z.object({
  name: z.string(),
  age: z.number().optional(),
  foot: z.string().optional(),
  positions: z.array(z.string()),
  naturalPosition: z.string().optional(),
  club: z.string().optional(),
  nationality: z.string().optional(),
  value: z.string().optional(),
  wage: z.string().optional(),
  formRating: z.number().optional(),
  injuryStatus: z.string().optional(),
  attributes: z.record(z.union([z.number(), z.string()])).optional(),
})

export type PlayerData = z.infer<typeof PlayerDataSchema>

// Mapping av FM attributt-navn til våre interne navn
const attributeMapping: Record<string, string> = {
  'acceleration': 'acceleration',
  'aggression': 'aggression',
  'agility': 'agility',
  'anticipation': 'anticipation',
  'bravery': 'bravery',
  'composure': 'composure',
  'concentration': 'concentration',
  'corners': 'corners',
  'crossing': 'crossing',
  'decisions': 'decisions',
  'determination': 'determination',
  'dribbling': 'dribbling',
  'finishing': 'finishing',
  'first touch': 'firstTouch',
  'flair': 'flair',
  'free kick taking': 'freeKickTaking',
  'heading': 'heading',
  'jumping reach': 'jumpingReach',
  'leadership': 'leadership',
  'long shots': 'longShots',
  'long throws': 'longThrows',
  'marking': 'marking',
  'natural fitness': 'naturalFitness',
  'off the ball': 'offTheBall',
  'pace': 'pace',
  'passing': 'passing',
  'penalty taking': 'penaltyTaking',
  'positioning': 'positioning',
  'stamina': 'stamina',
  'strength': 'strength',
  'tackling': 'tackling',
  'teamwork': 'teamwork',
  'technique': 'technique',
  'vision': 'vision',
  'work rate': 'workRate',
  // Keeper attributter
  'aerial reach': 'aerialReach',
  'command of area': 'commandOfArea',
  'communication': 'communication',
  'eccentricity': 'eccentricity',
  'handling': 'handling',
  'kicking': 'kicking',
  'one on ones': 'oneOnOnes',
  'reflexes': 'reflexes',
  'rushing out': 'rushingOut',
  'throwing': 'throwing',
}

// Mapping av posisjoner
const positionMapping: Record<string, string> = {
  'GK': 'GK',
  'D (L)': 'LB',
  'D (C)': 'CB',
  'D (R)': 'RB',
  'DM': 'DM',
  'M (L)': 'LM',
  'M (C)': 'CM',
  'M (R)': 'RM',
  'AM (L)': 'LAM',
  'AM (C)': 'CAM',
  'AM (R)': 'RAM',
  'ST': 'ST',
}

export async function parseHtmlExport(htmlContent: string): Promise<PlayerData[]> {
  const $ = cheerio.load(htmlContent)
  const players: PlayerData[] = []

  // Finn hovedtabellen med spillerdata
  const tables = $('table')
  let mainTable = null

  // Søk etter tabellen med spillere (vanligvis inneholder "Name" eller "Player" i header)
  tables.each((_, table) => {
    const headers = $(table).find('thead tr th, thead tr td, tr:first-child th, tr:first-child td')
    const headerText = headers.text().toLowerCase()
    
    if (headerText.includes('name') || headerText.includes('player') || 
        headerText.includes('navn') || headerText.includes('spiller')) {
      mainTable = table
      return false // Break loop
    }
  })

  if (!mainTable) {
    throw new Error('Kunne ikke finne spillertabell i HTML-filen')
  }

  // Hent header-informasjon for å identifisere kolonner
  const headerRow = $(mainTable).find('thead tr, tr:first-child').first()
  const headers: string[] = []
  
  headerRow.find('th, td').each((_, cell) => {
    headers.push($(cell).text().trim().toLowerCase())
  })

  // Map header-indekser
  const columnMap: Record<string, number> = {}
  headers.forEach((header, index) => {
    const cleanHeader = header.replace(/[^\w\s]/g, '').trim()
    
    // Basis informasjon
    if (cleanHeader.includes('name') || cleanHeader.includes('navn')) {
      columnMap.name = index
    } else if (cleanHeader.includes('age') || cleanHeader.includes('alder')) {
      columnMap.age = index
    } else if (cleanHeader.includes('position') || cleanHeader.includes('pos')) {
      columnMap.position = index
    } else if (cleanHeader.includes('foot') || cleanHeader.includes('fot')) {
      columnMap.foot = index
    } else if (cleanHeader.includes('club') || cleanHeader.includes('klubb')) {
      columnMap.club = index
    } else if (cleanHeader.includes('nat') || cleanHeader.includes('nationality')) {
      columnMap.nationality = index
    } else if (cleanHeader.includes('value') || cleanHeader.includes('verdi')) {
      columnMap.value = index
    } else if (cleanHeader.includes('wage') || cleanHeader.includes('lønn')) {
      columnMap.wage = index
    } else if (cleanHeader.includes('form') || cleanHeader.includes('form rating')) {
      columnMap.form = index
    } else if (cleanHeader.includes('injury') || cleanHeader.includes('skade')) {
      columnMap.injury = index
    }
    
    // Attributter - sjekk mot vårt mapping
    Object.keys(attributeMapping).forEach(fmAttr => {
      if (cleanHeader.includes(fmAttr.toLowerCase()) || 
          cleanHeader === fmAttr.toLowerCase().replace(/\s+/g, '')) {
        columnMap[attributeMapping[fmAttr]] = index
      }
    })
  })

  // Parse hver rad med spillerdata
  const dataRows = $(mainTable).find('tbody tr, tr').slice(1) // Skip header row
  
  dataRows.each((_, row) => {
    const cells = $(row).find('td, th')
    
    if (cells.length === 0) return
    
    try {
      const playerData: Partial<PlayerData> = {
        attributes: {}
      }

      // Hent grunnleggende informasjon
      if (columnMap.name !== undefined) {
        const nameCell = cells.eq(columnMap.name)
        playerData.name = nameCell.text().trim()
        
        if (!playerData.name) return // Skip tomme rader
      }

      if (columnMap.age !== undefined) {
        const ageText = cells.eq(columnMap.age).text().trim()
        const age = parseInt(ageText)
        if (!isNaN(age)) playerData.age = age
      }

      if (columnMap.position !== undefined) {
        const posText = cells.eq(columnMap.position).text().trim()
        const positions = posText.split(',').map(p => p.trim()).filter(Boolean)
        playerData.positions = positions.map(pos => positionMapping[pos] || pos)
        playerData.naturalPosition = playerData.positions[0]
      }

      if (columnMap.foot !== undefined) {
        playerData.foot = cells.eq(columnMap.foot).text().trim().toLowerCase()
      }

      if (columnMap.club !== undefined) {
        playerData.club = cells.eq(columnMap.club).text().trim()
      }

      if (columnMap.nationality !== undefined) {
        playerData.nationality = cells.eq(columnMap.nationality).text().trim()
      }

      if (columnMap.value !== undefined) {
        playerData.value = cells.eq(columnMap.value).text().trim()
      }

      if (columnMap.wage !== undefined) {
        playerData.wage = cells.eq(columnMap.wage).text().trim()
      }

      if (columnMap.form !== undefined) {
        const formText = cells.eq(columnMap.form).text().trim()
        const form = parseInt(formText)
        if (!isNaN(form)) playerData.formRating = form
      }

      if (columnMap.injury !== undefined) {
        const injuryText = cells.eq(columnMap.injury).text().trim()
        if (injuryText && injuryText !== '-') {
          playerData.injuryStatus = injuryText.toLowerCase().includes('fit') ? 'fit' : 'injured'
        } else {
          playerData.injuryStatus = 'fit'
        }
      }

      // Hent attributter
      Object.values(attributeMapping).forEach(attrKey => {
        if (columnMap[attrKey] !== undefined) {
          const attrText = cells.eq(columnMap[attrKey]).text().trim()
          const attrValue = parseInt(attrText)
          if (!isNaN(attrValue) && attrValue >= 1 && attrValue <= 20) {
            playerData.attributes![attrKey] = attrValue
          }
        }
      })

      // Valider og legg til spilleren
      if (playerData.name) {
        const validatedPlayer = PlayerDataSchema.parse({
          ...playerData,
          positions: playerData.positions || [],
        })
        players.push(validatedPlayer)
      }

    } catch (error) {
      console.warn('Kunne ikke parse spillerrad:', error)
      // Fortsett med neste rad
    }
  })

  if (players.length === 0) {
    throw new Error('Ingen gyldige spillere funnet i filen')
  }

  return players
}
