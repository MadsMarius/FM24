import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    // Skip database operations if not configured
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        success: true,
        message: 'Database not configured - formation saved locally'
      })
    }

    // Hent bruker fra Supabase (hvis konfigurert)
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const cookieStore = cookies()
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
          cookies: {
            get(name: string) {
              return cookieStore.get(name)?.value
            },
            set() {},
            remove() {},
          },
        }
      )

      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        return NextResponse.json(
          { success: false, message: 'Ikke autorisert' },
          { status: 401 }
        )
      }

      const { name, shape, slots } = await request.json()

      if (!name || !shape || !slots) {
        return NextResponse.json(
          { success: false, message: 'Manglende påkrevde felter' },
          { status: 400 }
        )
      }

      // Opprett formasjon
      const formation = await prisma.formation.create({
        data: {
          userId: user.id,
          name,
          shape,
        }
      })

      // Opprett formasjonslots
      const formationSlots = await Promise.all(
        slots.map(async (slot: any, index: number) => {
          return prisma.formationSlot.create({
            data: {
              formationId: formation.id,
              slotIndex: index,
              x: slot.x,
              y: slot.y,
              roleId: null, // Vi kan koble til roller senere
            }
          })
        })
      )

      // Logg aktivitet
      await prisma.event.create({
        data: {
          userId: user.id,
          type: 'create_formation',
          metadata: {
            formationId: formation.id,
            name,
            shape,
            slotsCount: slots.length
          }
        }
      })

      return NextResponse.json({
        success: true,
        message: 'Formasjon lagret!',
        formationId: formation.id
      })
    }

    // Fallback for development
    return NextResponse.json({
      success: true,
      message: 'Formation saved (development mode)'
    })

  } catch (error) {
    console.error('Feil ved lagring av formasjon:', error)
    
    return NextResponse.json(
      { success: false, message: 'Intern serverfeil' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Skip database query if not configured
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        success: true,
        formations: []
      })
    }

    // Hent bruker fra Supabase (hvis konfigurert)
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const cookieStore = cookies()
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
          cookies: {
            get(name: string) {
              return cookieStore.get(name)?.value
            },
            set() {},
            remove() {},
          },
        }
      )

      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        return NextResponse.json(
          { success: false, message: 'Ikke autorisert' },
          { status: 401 }
        )
      }

      // Hent formasjoner for brukeren
      const formations = await prisma.formation.findMany({
        where: {
          userId: user.id
        },
        include: {
          slots: {
            orderBy: {
              slotIndex: 'asc'
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json({
        success: true,
        formations
      })
    }

    // Fallback for development
    return NextResponse.json({
      success: true,
      formations: []
    })

  } catch (error) {
    console.error('Feil ved henting av formasjoner:', error)
    
    return NextResponse.json(
      { success: false, message: 'Intern serverfeil' },
      { status: 500 }
    )
  }
}
