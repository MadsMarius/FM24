import Link from 'next/link'
import { ChartBarSquareIcon, UsersIcon, DocumentArrowUpIcon } from '@heroicons/react/24/outline'

const features = [
  {
    name: 'Smart spilleranalyse',
    description: 'Last opp HTML-eksporter fra Football Manager og få automatisk analyse av spillernes egenskaper og rolle-egnethet.',
    icon: DocumentArrowUpIcon,
  },
  {
    name: 'Interaktive formasjoner',
    description: 'Bygg og test formasjoner med drag-and-drop. Se hvordan spillerne passer til hver posisjon.',
    icon: ChartBarSquareIcon,
  },
  {
    name: 'Intelligent rotasjon',
    description: 'Få forslag til oppstillinger basert på kampers viktighet, spilleres form og restitusjonsbehov.',
    icon: UsersIcon,
  },
]

const pricing = [
  {
    name: 'Gratis',
    price: 'Kr 0',
    description: 'Perfekt for å komme i gang',
    features: [
      '3 opplastinger per måned',
      '1 lag/prosjekt',
      '1 lagret "Best 11"',
      'Grunnleggende formasjoner',
    ],
    cta: 'Kom i gang gratis',
    href: '/auth/signup',
  },
  {
    name: 'Pro',
    price: 'Kr 99',
    description: 'For seriøse managere',
    features: [
      'Ubegrensede opplastinger',
      'Ubegrensede lag/prosjekter', 
      'Avansert rotasjonsmotor',
      'Kamp-viktighet analyse',
      'Rolle-vekter konfigurasjon',
      'Eksport og utskrift',
      'Prioritert support',
    ],
    cta: 'Oppgrader til Pro',
    href: '/auth/signup?plan=pro',
    featured: true,
  },
]

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* Hero section */}
      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>
        
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Mester Football Manager med{' '}
              <span className="text-blue-600">smart taktikk</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Analyser spillere, bygg optimale formasjoner og planlegg rotasjoner som en proff. 
              Få det beste ut av laget ditt med avanserte verktøy for Football Manager.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/auth/signup"
                className="rounded-md bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Kom i gang gratis
              </Link>
              <Link
                href="/demo"
                className="text-sm font-semibold leading-6 text-gray-900"
              >
                Se demo <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
        
        <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]">
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
        </div>
      </div>

      {/* Features section */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-24 sm:py-32">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-blue-600">Alt du trenger</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Gjør Football Manager enklere
          </p>
          <p className="mt-6 text-lg leading-8 text-gray-600">
            Fra spilleranalyse til taktisk planlegging - få profesjonelle verktøy som hjelper deg 
            ta bedre beslutninger i Football Manager.
          </p>
        </div>
        
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3 lg:gap-y-16">
            {features.map((feature) => (
              <div key={feature.name} className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-gray-900">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                    <feature.icon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  {feature.name}
                </dt>
                <dd className="mt-2 text-base leading-7 text-gray-600">{feature.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Pricing section */}
      <div className="bg-gray-50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl sm:text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Velg din plan</h2>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Start gratis og oppgrader når du trenger mer kraft
            </p>
          </div>
          
          <div className="mx-auto mt-16 max-w-2xl lg:max-w-4xl lg:flex lg:gap-x-8">
            {pricing.map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-3xl bg-white p-8 ring-1 ring-gray-200 xl:p-10 ${
                  tier.featured ? 'lg:z-10 lg:rounded-b-none' : 'lg:mt-8'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-x-4">
                    <h3 className="text-lg font-semibold leading-8 text-gray-900">{tier.name}</h3>
                    {tier.featured && (
                      <p className="rounded-full bg-blue-600/10 px-2.5 py-1 text-xs font-semibold leading-5 text-blue-600">
                        Mest populær
                      </p>
                    )}
                  </div>
                  <p className="mt-4 text-sm leading-6 text-gray-600">{tier.description}</p>
                  <p className="mt-6 flex items-baseline gap-x-1">
                    <span className="text-4xl font-bold tracking-tight text-gray-900">{tier.price}</span>
                    {tier.price !== 'Kr 0' && <span className="text-sm font-semibold leading-6 text-gray-600">/måned</span>}
                  </p>
                  <ul role="list" className="mt-8 space-y-3 text-sm leading-6 text-gray-600">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex gap-x-3">
                        <svg className="h-6 w-5 flex-none text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={tier.href}
                  className={`mt-8 block rounded-md px-3.5 py-2 text-center text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    tier.featured
                      ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-500 focus-visible:outline-blue-600'
                      : 'text-blue-600 ring-1 ring-inset ring-blue-200 hover:ring-blue-300'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}