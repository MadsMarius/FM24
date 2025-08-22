'use client'

import { useAuth } from '@/app/providers'
import Link from 'next/link'
import { 
  DocumentArrowUpIcon, 
  UsersIcon, 
  ChartBarSquareIcon,
  ClockIcon,
  TrophyIcon,
  StarIcon
} from '@heroicons/react/24/outline'

const quickActions = [
  {
    name: 'Last opp spillerdata',
    description: 'Import HTML-eksport fra Football Manager',
    href: '/upload',
    icon: DocumentArrowUpIcon,
    color: 'bg-blue-500',
  },
  {
    name: 'Se spillere',
    description: 'Bla gjennom og analyser spillertroppen',
    href: '/players',
    icon: UsersIcon,
    color: 'bg-green-500',
  },
  {
    name: 'Bygg formasjon',
    description: 'Opprett og tilpass taktiske formasjoner',
    href: '/formations',
    icon: ChartBarSquareIcon,
    color: 'bg-purple-500',
  },
  {
    name: 'Planlegg rotasjon',
    description: 'Optimaliser spillerrotasjon for kommende kamper',
    href: '/rotation',
    icon: ClockIcon,
    color: 'bg-orange-500',
    pro: true,
  },
]

const stats = [
  { name: 'Spillere importert', value: '0', change: '+0', changeType: 'increase' },
  { name: 'Formasjoner opprettet', value: '0', change: '+0', changeType: 'increase' },
  { name: 'Oppstillinger lagret', value: '0', change: '+0', changeType: 'increase' },
  { name: 'Kamper planlagt', value: '0', change: '+0', changeType: 'increase' },
]

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Velkommen tilbake!
        </h1>
        <p className="mt-1 text-sm leading-6 text-gray-500">
          Her er en oversikt over dine Football Manager-verktøy
        </p>
      </div>

      {/* Stats */}
      <div className="mb-8">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => (
            <div key={item.name} className="relative overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6 sm:py-6">
              <dt className="truncate text-sm font-medium text-gray-500">{item.name}</dt>
              <dd className="mt-1 flex items-baseline">
                <div className="flex items-baseline text-2xl font-semibold text-gray-900">
                  {item.value}
                  <span className="ml-2 text-sm font-medium text-gray-500">total</span>
                </div>
                <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                  {item.change}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-base font-semibold leading-6 text-gray-900 mb-4">Hurtighandlinger</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span className={`rounded-lg inline-flex p-3 ${action.color} text-white`}>
                  <action.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                {action.pro && (
                  <span className="absolute top-2 right-2">
                    <StarIcon className="h-5 w-5 text-amber-500" />
                  </span>
                )}
              </div>
              <div className="mt-4">
                <h3 className="text-base font-semibold leading-6 text-gray-900">
                  <span className="absolute inset-0" aria-hidden="true" />
                  {action.name}
                  {action.pro && (
                    <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                      PRO
                    </span>
                  )}
                </h3>
                <p className="mt-2 text-sm text-gray-500">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">
              Siste aktivitet
            </h3>
            <div className="text-center py-8">
              <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900">Ingen aktivitet ennå</h3>
              <p className="mt-1 text-sm text-gray-500">
                Kom i gang ved å laste opp spillerdata fra Football Manager.
              </p>
              <div className="mt-6">
                <Link
                  href="/upload"
                  className="inline-flex items-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  <DocumentArrowUpIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Last opp data
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-base font-semibold leading-6 text-gray-900 mb-4">
              Kommende kamper
            </h3>
            <div className="text-center py-8">
              <TrophyIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900">Ingen kamper planlagt</h3>
              <p className="mt-1 text-sm text-gray-500">
                Legg til kamper for å få rotasjonsforslag og taktiske anbefalinger.
              </p>
              <div className="mt-6">
                <button
                  disabled
                  className="inline-flex items-center rounded-md bg-gray-300 px-3 py-2 text-sm font-semibold text-gray-500 cursor-not-allowed"
                >
                  <ClockIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Planlegg kamper (kommer snart)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade CTA */}
      <div className="mt-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
        <div className="px-6 py-8 sm:px-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <StarIcon className="h-8 w-8 text-white" />
            </div>
            <div className="ml-4 flex-1">
              <h3 className="text-lg font-semibold text-white">
                Oppgrader til Pro for full funksjonalitet
              </h3>
              <p className="mt-1 text-blue-100">
                Få ubegrensede opplastinger, avanserte formasjoner, rotasjonsplanlegging og mer.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link
                href="/pricing"
                className="inline-flex items-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm hover:bg-blue-50"
              >
                Se priser
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
