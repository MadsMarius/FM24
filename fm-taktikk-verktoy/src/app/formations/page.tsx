'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/app/providers'
import { FormationPitch, formations } from '@/components/formation-pitch'
import { ChevronDownIcon, BookmarkIcon, SparklesIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { SuggestXIEngine } from '@/lib/engines/suggest-xi'

interface Player {
  id: string
  name: string
  positions: string[]
  naturalPosition?: string
  formRating?: number
  injuryStatus?: string
}

interface FormationSlot {
  id: string
  x: number
  y: number
  role?: string
  player?: Player
}

export default function FormationsPage() {
  const { user } = useAuth()
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFormation, setSelectedFormation] = useState('4-3-3')
  const [currentFormation, setCurrentFormation] = useState<FormationSlot[]>(formations['4-3-3'])
  const [formationName, setFormationName] = useState('')
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [suggestionMode, setSuggestionMode] = useState<'best_xi' | 'rotation' | 'cup_low'>('best_xi')
  const [analysis, setAnalysis] = useState<{
    overallScore: number
    averageForm: number
    injuries: number
    weakPositions: string[]
    recommendations: string[]
  } | null>(null)

  useEffect(() => {
    if (user) {
      fetchPlayers()
    }
  }, [user])

  useEffect(() => {
    setCurrentFormation(formations[selectedFormation] || formations['4-3-3'])
  }, [selectedFormation])

  const fetchPlayers = async () => {
    try {
      const response = await fetch('/api/players')
      if (response.ok) {
        const data = await response.json()
        setPlayers(data.players || [])
      }
    } catch (error) {
      console.error('Feil ved henting av spillere:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFormationChange = (newFormation: FormationSlot[]) => {
    setCurrentFormation(newFormation)
  }

  const handlePlayerAssignment = (slotId: string, player: Player | null) => {
    setCurrentFormation(prev => prev.map(slot => {
      if (slot.id === slotId) {
        return { ...slot, player }
      }
      // Fjern spilleren fra andre slots hvis den blir flyttet
      if (player && slot.player?.id === player.id) {
        return { ...slot, player: undefined }
      }
      return slot
    }))
  }

  const handleSaveFormation = async () => {
    if (!formationName.trim()) {
      alert('Vennligst skriv inn et navn for formasjonen')
      return
    }

    try {
      const response = await fetch('/api/formations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formationName,
          shape: selectedFormation,
          slots: currentFormation,
        }),
      })

      if (response.ok) {
        alert('Formasjon lagret!')
        setShowSaveDialog(false)
        setFormationName('')
      } else {
        alert('Feil ved lagring av formasjon')
      }
    } catch (error) {
      console.error('Feil ved lagring:', error)
      alert('Feil ved lagring av formasjon')
    }
  }

  const clearFormation = () => {
    setCurrentFormation(prev => prev.map(slot => ({ ...slot, player: undefined })))
    setAnalysis(null)
  }

  const suggestXI = () => {
    if (players.length === 0) return

    const engine = new SuggestXIEngine(players)
    const suggested = engine.suggestXI(currentFormation, { mode: suggestionMode })
    setCurrentFormation(suggested)

    // Generer analyse
    const formationAnalysis = engine.analyzeFormationStrength(suggested)
    setAnalysis(formationAnalysis)
  }

  const generateAlternatives = () => {
    if (players.length === 0) return

    const engine = new SuggestXIEngine(players)
    const alternatives = engine.generateAlternatives(currentFormation, 3)
    
    // For nå, bruk første alternativ
    if (alternatives.length > 0) {
      setCurrentFormation(alternatives[0])
      const formationAnalysis = engine.analyzeFormationStrength(alternatives[0])
      setAnalysis(formationAnalysis)
    }
  }

  const analyzeCurrentFormation = () => {
    if (players.length === 0) return

    const engine = new SuggestXIEngine(players)
    const formationAnalysis = engine.analyzeFormationStrength(currentFormation)
    setAnalysis(formationAnalysis)
  }

  const getAvailablePlayers = () => {
    const assignedPlayerIds = currentFormation
      .filter(slot => slot.player)
      .map(slot => slot.player!.id)
    
    return players.filter(player => !assignedPlayerIds.includes(player.id))
  }

  const getFormationStats = () => {
    const assignedPlayers = currentFormation.filter(slot => slot.player)
    const totalSlots = currentFormation.length
    const averageForm = assignedPlayers.length > 0 
      ? assignedPlayers.reduce((sum, slot) => sum + (slot.player?.formRating || 0), 0) / assignedPlayers.length
      : 0
    const injuredPlayers = assignedPlayers.filter(slot => 
      slot.player?.injuryStatus && slot.player.injuryStatus !== 'fit'
    ).length

    return {
      assigned: assignedPlayers.length,
      total: totalSlots,
      averageForm: Math.round(averageForm * 10) / 10,
      injured: injuredPlayers
    }
  }

  const stats = getFormationStats()

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Formasjoner
        </h1>
        <p className="mt-1 text-sm leading-6 text-gray-500">
          Bygg og test taktiske formasjoner med drag-and-drop
        </p>
      </div>

      {/* Kontroller */}
      <div className="mb-6 bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Velg formasjon
            </label>
            <div className="relative">
              <select
                value={selectedFormation}
                onChange={(e) => setSelectedFormation(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                {Object.keys(formations).map(formation => (
                  <option key={formation} value={formation}>
                    {formation}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Forslag-modus
            </label>
            <select
              value={suggestionMode}
              onChange={(e) => setSuggestionMode(e.target.value as 'best_xi' | 'rotation' | 'cup_low')}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="best_xi">Beste XI</option>
              <option value="rotation">Rotasjon</option>
              <option value="cup_low">Cup (lavere lag)</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-sm text-gray-500">Besatt</p>
              <p className="text-lg font-semibold text-gray-900">
                {stats.assigned}/{stats.total}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Snitt form</p>
              <p className="text-lg font-semibold text-green-600">
                {stats.averageForm}/10
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Skadde</p>
              <p className={`text-lg font-semibold ${stats.injured > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                {stats.injured}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={suggestXI}
              disabled={players.length === 0}
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <SparklesIcon className="h-4 w-4 mr-2" />
              Foreslå XI
            </button>
            <button
              onClick={generateAlternatives}
              disabled={players.length === 0}
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <ArrowPathIcon className="h-4 w-4 mr-2" />
              Alternativ
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={clearFormation}
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Tøm formasjon
            </button>
            <button
              onClick={() => setShowSaveDialog(true)}
              disabled={stats.assigned === 0}
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <BookmarkIcon className="h-4 w-4 mr-2" />
              Lagre
            </button>
          </div>
        </div>
      </div>

      {/* Analyse */}
      {analysis && (
        <div className="mb-6 bg-white rounded-lg shadow">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Formasjonsanalyse</h3>
              <button
                onClick={analyzeCurrentFormation}
                className="text-sm text-blue-600 hover:text-blue-500"
              >
                Oppdater analyse
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <p className="text-sm text-gray-500">Samlet score</p>
                <p className={`text-2xl font-bold ${
                  analysis.overallScore >= 70 ? 'text-green-600' :
                  analysis.overallScore >= 50 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {Math.round(analysis.overallScore)}/100
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Snitt form</p>
                <p className="text-2xl font-bold text-blue-600">
                  {analysis.averageForm.toFixed(1)}/10
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Skadde</p>
                <p className={`text-2xl font-bold ${analysis.injuries > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {analysis.injuries}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Svake posisjoner</p>
                <p className={`text-2xl font-bold ${analysis.weakPositions.length > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {analysis.weakPositions.length}
                </p>
              </div>
            </div>

            {analysis.recommendations.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-amber-800 mb-2">Anbefalinger</h4>
                <ul className="text-sm text-amber-700 space-y-1">
                  {analysis.recommendations.slice(0, 3).map((rec: string, index: number) => (
                    <li key={index}>• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Formasjonspitch */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <FormationPitch
            formation={currentFormation}
            availablePlayers={getAvailablePlayers()}
            onFormationChange={handleFormationChange}
            onPlayerAssignment={handlePlayerAssignment}
          />
        </div>
      </div>

      {/* Instruksjoner */}
      {players.length === 0 && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Ingen spillere funnet</h3>
          <p className="text-blue-800">
            Du må først laste opp spillerdata fra Football Manager for å kunne bygge formasjoner.
          </p>
          <a
            href="/upload"
            className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Last opp spillerdata
          </a>
        </div>
      )}

      {players.length > 0 && (
        <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Hvordan bruke formasjonsbyggeren</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Drag og drop</h4>
              <ul className="space-y-1">
                <li>• Dra spillere fra listen til posisjonene på banen</li>
                <li>• Dra spillere mellom posisjoner for å bytte</li>
                <li>• Dobbeltklikk på en posisjon for å fjerne spilleren</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Tips</h4>
              <ul className="space-y-1">
                <li>• Skadde spillere vises med rød markering</li>
                <li>• Form-rating vises for hver spiller</li>
                <li>• Lagre formasjoner for senere bruk</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Lagre dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Lagre formasjon</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formasjonsnavn
                </label>
                <input
                  type="text"
                  value={formationName}
                  onChange={(e) => setFormationName(e.target.value)}
                  placeholder="F.eks. 'Hjemmekamp vs sterke lag'"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowSaveDialog(false)}
                  className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Avbryt
                </button>
                <button
                  onClick={handleSaveFormation}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Lagre
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
