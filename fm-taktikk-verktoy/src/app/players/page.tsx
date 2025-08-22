'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/app/providers'
import { MagnifyingGlassIcon, FunnelIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import Link from 'next/link'

interface Player {
  id: string
  name: string
  age?: number
  positions: string[]
  naturalPosition?: string
  club?: string
  nationality?: string
  formRating?: number
  injuryStatus?: string
  attributes?: Record<string, number>
}

const positionColors: Record<string, string> = {
  'GK': 'bg-yellow-100 text-yellow-800',
  'CB': 'bg-blue-100 text-blue-800',
  'LB': 'bg-blue-100 text-blue-800',
  'RB': 'bg-blue-100 text-blue-800',
  'DM': 'bg-purple-100 text-purple-800',
  'CM': 'bg-green-100 text-green-800',
  'LM': 'bg-green-100 text-green-800',
  'RM': 'bg-green-100 text-green-800',
  'CAM': 'bg-orange-100 text-orange-800',
  'LAM': 'bg-orange-100 text-orange-800',
  'RAM': 'bg-orange-100 text-orange-800',
  'ST': 'bg-red-100 text-red-800',
}

export default function PlayersPage() {
  const { user } = useAuth()
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [positionFilter, setPositionFilter] = useState('')
  const [sortBy, setSortBy] = useState('name')

  useEffect(() => {
    if (user) {
      fetchPlayers()
    }
  }, [user])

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

  const filteredPlayers = players
    .filter(player => 
      player.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (positionFilter === '' || player.positions.includes(positionFilter))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'age':
          return (a.age || 0) - (b.age || 0)
        case 'position':
          return (a.naturalPosition || '').localeCompare(b.naturalPosition || '')
        case 'form':
          return (b.formRating || 0) - (a.formRating || 0)
        default:
          return a.name.localeCompare(b.name)
      }
    })

  const positions = Array.from(new Set(players.flatMap(p => p.positions)))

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
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (players.length === 0) {
    return (
      <div className="p-6 lg:p-8">
        <h1 className="text-2xl font-bold mb-6">Spillere</h1>
        <div className="text-center py-12">
          <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">Ingen spillere funnet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Last opp spillerdata fra Football Manager for å komme i gang.
          </p>
          <div className="mt-6">
            <Link
              href="/upload"
              className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
            >
              Last opp data
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Spillere
        </h1>
        <p className="mt-1 text-sm leading-6 text-gray-500">
          {players.length} spillere importert
        </p>
      </div>

      {/* Filtrering og søk */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Søk spillere..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="relative">
            <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
            >
              <option value="">Alle posisjoner</option>
              {positions.map(pos => (
                <option key={pos} value={pos}>{pos}</option>
              ))}
            </select>
          </div>

          <select
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Sorter: Navn</option>
            <option value="age">Sorter: Alder</option>
            <option value="position">Sorter: Posisjon</option>
            <option value="form">Sorter: Form</option>
          </select>

          <Link
            href="/formations"
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Bygg formasjon
          </Link>
        </div>
      </div>

      {/* Spillerliste */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredPlayers.map((player) => (
            <li key={player.id}>
              <div className="px-4 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-700">
                        {player.name.charAt(0)}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <div className="flex items-center">
                      <p className="text-sm font-medium text-gray-900">{player.name}</p>
                      {player.injuryStatus && player.injuryStatus !== 'fit' && (
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Skadet
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {player.age && <span>Alder: {player.age}</span>}
                      {player.club && <span>Klubb: {player.club}</span>}
                      {player.nationality && <span>Land: {player.nationality}</span>}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex flex-wrap gap-1">
                    {player.positions.slice(0, 3).map((pos, index) => (
                      <span
                        key={index}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          positionColors[pos] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {pos}
                      </span>
                    ))}
                    {player.positions.length > 3 && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        +{player.positions.length - 3}
                      </span>
                    )}
                  </div>
                  
                  {player.formRating && (
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Form</p>
                      <p className="text-lg font-semibold text-gray-900">{player.formRating}/10</p>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {filteredPlayers.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">Ingen spillere matcher dine filtre.</p>
        </div>
      )}
    </div>
  )
}
