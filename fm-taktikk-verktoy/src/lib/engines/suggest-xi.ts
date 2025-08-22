import { allRoles, getRolesByPosition, type Role } from '../roles/fm-roles'

interface Player {
  id: string
  name: string
  positions: string[]
  naturalPosition?: string
  formRating?: number
  injuryStatus?: string
  attributes?: Record<string, number>
}

interface FormationSlot {
  id: string
  x: number
  y: number
  role?: string
  player?: Player
}

interface PlayerRoleScore {
  playerId: string
  roleId: string
  score: number
  breakdown: {
    attributeScore: number
    positionBonus: number
    formBonus: number
    injuryPenalty: number
  }
}

interface SuggestionMode {
  mode: 'best_xi' | 'rotation' | 'cup_low' | 'rest_players'
  restPlayerIds?: string[]
  maxRiskPlayers?: number
  prioritizeForm?: boolean
}

export class SuggestXIEngine {
  private players: Player[]
  private roles: Role[]

  constructor(players: Player[]) {
    this.players = players
    this.roles = allRoles
  }

  /**
   * Beregner hvordan en spiller passer til en bestemt rolle
   */
  calculatePlayerRoleScore(player: Player, role: Role): PlayerRoleScore {
    const attributes = player.attributes || {}
    
    let attributeScore = 0
    let totalWeight = 0

    // Beregn mental attributt-score
    Object.entries(role.mentalAttributes).forEach(([attr, weight]) => {
      const playerValue = attributes[attr] || 0
      attributeScore += playerValue * weight
      totalWeight += weight
    })

    // Beregn fysisk attributt-score
    Object.entries(role.physicalAttributes).forEach(([attr, weight]) => {
      const playerValue = attributes[attr] || 0
      attributeScore += playerValue * weight
      totalWeight += weight
    })

    // Beregn teknisk attributt-score
    Object.entries(role.technicalAttributes).forEach(([attr, weight]) => {
      const playerValue = attributes[attr] || 0
      attributeScore += playerValue * weight
      totalWeight += weight
    })

    // Normaliser til 0-100 skala
    const normalizedAttributeScore = totalWeight > 0 ? (attributeScore / totalWeight) * 5 : 0

    // Posisjonsbonus
    let positionBonus = 0
    if (player.naturalPosition && role.positionBonus.includes(player.naturalPosition)) {
      positionBonus = 15 // Stor bonus for naturlig posisjon
    } else if (player.positions.some(pos => role.positionBonus.includes(pos))) {
      positionBonus = 8 // Mindre bonus for sekundær posisjon
    }

    // Form-bonus
    const formBonus = player.formRating ? (player.formRating - 5) * 2 : 0

    // Skade-straff
    const injuryPenalty = player.injuryStatus && player.injuryStatus !== 'fit' ? -25 : 0

    const totalScore = Math.max(0, normalizedAttributeScore + positionBonus + formBonus + injuryPenalty)

    return {
      playerId: player.id,
      roleId: role.id,
      score: totalScore,
      breakdown: {
        attributeScore: normalizedAttributeScore,
        positionBonus,
        formBonus,
        injuryPenalty,
      }
    }
  }

  /**
   * Finn beste spillere for hver rolle
   */
  getBestPlayersForRole(role: Role, excludePlayerIds: string[] = []): PlayerRoleScore[] {
    const availablePlayers = this.players.filter(p => !excludePlayerIds.includes(p.id))
    
    const scores = availablePlayers
      .map(player => this.calculatePlayerRoleScore(player, role))
      .sort((a, b) => b.score - a.score)

    return scores
  }

  /**
   * Foreslå beste mulige XI for en gitt formasjon
   */
  suggestXI(formation: FormationSlot[], mode: SuggestionMode = { mode: 'best_xi' }): FormationSlot[] {
    const suggestedFormation = [...formation]
    const usedPlayerIds = new Set<string>()

    // Sorter slots etter viktighet (keeper først, så forsvar, etc.)
    const sortedSlots = [...suggestedFormation].sort((a, b) => {
      const aY = a.y || 0
      const bY = b.y || 0
      return aY - bY // Keeper (lavest y) først
    })

    for (const slot of sortedSlots) {
      if (slot.role) {
        const role = this.roles.find(r => r.name === slot.role)
        if (role) {
          const candidates = this.getBestPlayersForRole(role, Array.from(usedPlayerIds))
          
          let selectedCandidate = null

          if (mode.mode === 'rest_players' && mode.restPlayerIds) {
            // Finn beste spiller som IKKE er i hvilelista
            selectedCandidate = candidates.find(c => 
              !mode.restPlayerIds!.includes(c.playerId) && 
              c.score > 50 // Minimum kvalitetskrav
            )
          } else if (mode.mode === 'cup_low') {
            // Prioriter yngre spillere eller de med lavere form for å spare toppspillerne
            const lowRiskCandidates = candidates.filter(c => {
              const player = this.players.find(p => p.id === c.playerId)
              return player && (player.formRating || 0) < 7 // Lavere form = mindre risiko
            })
            selectedCandidate = lowRiskCandidates[0] || candidates[0]
          } else if (mode.mode === 'rotation') {
            // Balansér mellom kvalitet og hvile
            const filteredCandidates = candidates.filter(c => c.score > 60)
            selectedCandidate = filteredCandidates[Math.floor(Math.random() * Math.min(3, filteredCandidates.length))]
          } else {
            // Best XI - velg beste tilgjengelige
            selectedCandidate = candidates[0]
          }

          if (selectedCandidate && selectedCandidate.score > 30) { // Minimum terskel
            const player = this.players.find(p => p.id === selectedCandidate.playerId)
            if (player) {
              slot.player = player
              usedPlayerIds.add(player.id)
            }
          }
        }
      }
    }

    return suggestedFormation
  }

  /**
   * Analyser formasjonsstyrke
   */
  analyzeFormationStrength(formation: FormationSlot[]): {
    overallScore: number
    positionStrengths: Record<string, number>
    weakPositions: string[]
    injuries: number
    averageForm: number
    recommendations: string[]
  } {
    let totalScore = 0
    let totalForm = 0
    let injuries = 0
    let filledPositions = 0
    const positionStrengths: Record<string, number> = {}
    const recommendations: string[] = []

    formation.forEach(slot => {
      if (slot.player && slot.role) {
        const role = this.roles.find(r => r.name === slot.role)
        if (role) {
          const score = this.calculatePlayerRoleScore(slot.player, role)
          totalScore += score.score
          filledPositions++
          
          positionStrengths[slot.id] = score.score
          
          if (slot.player.formRating) {
            totalForm += slot.player.formRating
          }
          
          if (slot.player.injuryStatus && slot.player.injuryStatus !== 'fit') {
            injuries++
          }

          // Anbefalinger
          if (score.score < 50) {
            recommendations.push(`${slot.player.name} på ${slot.role} har lav score (${Math.round(score.score)})`)
          }
          
          if (score.breakdown.positionBonus < 10) {
            recommendations.push(`${slot.player.name} spiller utenfor naturlig posisjon`)
          }
        }
      }
    })

    const overallScore = filledPositions > 0 ? totalScore / filledPositions : 0
    const averageForm = filledPositions > 0 ? totalForm / filledPositions : 0
    
    // Finn svake posisjoner
    const weakPositions = Object.entries(positionStrengths)
      .filter(([_, score]) => score < 60)
      .map(([position, _]) => position)

    if (injuries > 0) {
      recommendations.push(`${injuries} spillere er skadet`)
    }

    if (averageForm < 6) {
      recommendations.push('Lav gjennomsnittlig form i laget')
    }

    return {
      overallScore,
      positionStrengths,
      weakPositions,
      injuries,
      averageForm,
      recommendations
    }
  }

  /**
   * Generer alternative oppstillinger
   */
  generateAlternatives(formation: FormationSlot[], count: number = 3): FormationSlot[][] {
    const alternatives: FormationSlot[][] = []
    
    for (let i = 0; i < count; i++) {
      const alternative = this.suggestXI(formation, { 
        mode: 'rotation',
        prioritizeForm: i === 0 // Første alternativ prioriterer form
      })
      alternatives.push(alternative)
    }

    return alternatives
  }

  /**
   * Eksporter laguttak for kamp
   */
  exportMatchSquad(formation: FormationSlot[], benchSize: number = 7): {
    startingXI: FormationSlot[]
    bench: Player[]
    captain?: Player
    freekickTaker?: Player
    penaltyTaker?: Player
  } {
    const startingXI = formation.filter(slot => slot.player)
    const usedPlayerIds = new Set(startingXI.map(slot => slot.player!.id))
    
    // Finn benk - beste tilgjengelige spillere
    const availablePlayers = this.players.filter(p => !usedPlayerIds.has(p.id))
    const bench = availablePlayers
      .sort((a, b) => {
        const aScore = (a.formRating || 0) + (a.attributes?.determination || 0) / 4
        const bScore = (b.formRating || 0) + (b.attributes?.determination || 0) / 4
        return bScore - aScore
      })
      .slice(0, benchSize)

    // Finn kaptein (høyest leadership)
    const captain = startingXI
      .map(slot => slot.player!)
      .sort((a, b) => (b.attributes?.leadership || 0) - (a.attributes?.leadership || 0))[0]

    // Finn frisparktaker (beste freeKickTaking)
    const freekickTaker = [...startingXI.map(s => s.player!), ...bench]
      .sort((a, b) => (b.attributes?.freeKickTaking || 0) - (a.attributes?.freeKickTaking || 0))[0]

    // Finn straffesparktaker (beste penaltyTaking)
    const penaltyTaker = [...startingXI.map(s => s.player!), ...bench]
      .sort((a, b) => (b.attributes?.penaltyTaking || 0) - (a.attributes?.penaltyTaking || 0))[0]

    return {
      startingXI,
      bench,
      captain,
      freekickTaker,
      penaltyTaker
    }
  }
}
