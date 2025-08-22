'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/app/providers'
import { 
  HomeIcon,
  UsersIcon,
  DocumentArrowUpIcon,
  ChartBarSquareIcon,
  CogIcon,
  ArrowRightOnRectangleIcon,
  StarIcon
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Last opp data', href: '/upload', icon: DocumentArrowUpIcon },
  { name: 'Spillere', href: '/players', icon: UsersIcon },
  { name: 'Formasjoner', href: '/formations', icon: ChartBarSquareIcon },
  { name: 'Oppstillinger', href: '/lineups', icon: ChartBarSquareIcon },
  { name: 'Innstillinger', href: '/settings', icon: CogIcon },
]

const proFeatures = [
  { name: 'Avanserte formasjoner', href: '/formations/advanced' },
  { name: 'Analytikk', href: '/analytics' },
  { name: 'Eksporter', href: '/export' },
]

export function Navigation() {
  const { user, signOut } = useAuth()
  const pathname = usePathname()

  if (!user) return null

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center">
          <h1 className="text-xl font-bold text-gray-900">FM Taktikk</h1>
        </div>
        
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={`${
                          isActive
                            ? 'bg-gray-50 text-blue-700'
                            : 'text-gray-700 hover:text-blue-700 hover:bg-gray-50'
                        } group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold`}
                      >
                        <item.icon
                          className={`${
                            isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-blue-700'
                          } h-6 w-6 shrink-0`}
                          aria-hidden="true"
                        />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>
            
            <li>
              <div className="text-xs font-semibold leading-6 text-gray-400 flex items-center gap-2">
                <StarIcon className="h-4 w-4" />
                PRO FUNKSJONER
              </div>
              <ul role="list" className="-mx-2 mt-2 space-y-1">
                {proFeatures.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={`${
                          isActive
                            ? 'bg-amber-50 text-amber-700'
                            : 'text-gray-700 hover:text-amber-700 hover:bg-amber-50'
                        } group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold`}
                      >
                        <StarIcon
                          className={`${
                            isActive ? 'text-amber-700' : 'text-gray-400 group-hover:text-amber-700'
                          } h-6 w-6 shrink-0`}
                          aria-hidden="true"
                        />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>

            <li className="mt-auto">
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center gap-x-4 px-2 py-3 text-sm font-semibold leading-6 text-gray-900">
                  <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center">
                    {user.email?.charAt(0).toUpperCase()}
                  </div>
                  <span className="sr-only">Din profil</span>
                  <span aria-hidden="true" className="truncate">{user.email}</span>
                </div>
                <button
                  onClick={signOut}
                  className="group -mx-2 flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-700 hover:bg-gray-50 hover:text-red-700"
                >
                  <ArrowRightOnRectangleIcon
                    className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-red-700"
                    aria-hidden="true"
                  />
                  Logg ut
                </button>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  )
}
