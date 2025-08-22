import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    // Skip database query if Prisma is not configured
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        success: true,
        players: [],
        message: 'Database not configured'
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

      // Hent spillere for brukeren
      const players = await prisma.player.findMany({
        where: {
          userId: user.id
        },
        include: {
          attributes: true
        },
        orderBy: {
          name: 'asc'
        }
      })

      // Transformer data for frontend
      const transformedPlayers = players.map(player => ({
        id: player.id,
        name: player.name,
        age: player.age,
        positions: player.positions,
        naturalPosition: player.naturalPosition,
        club: player.club,
        nationality: player.nationality,
        formRating: player.formRating,
        injuryStatus: player.injuryStatus,
        attributes: player.attributes.reduce((acc, attr) => {
          acc[attr.key] = attr.value
          return acc
        }, {} as Record<string, number>)
      }))

      return NextResponse.json({
        success: true,
        players: transformedPlayers
      })
    }

    // Fallback for development without Supabase
    return NextResponse.json({
      success: true,
      players: []
    })

  } catch (error) {
    console.error('Feil ved henting av spillere:', error)
    
    return NextResponse.json(
      { success: false, message: 'Intern serverfeil' },
      { status: 500 }
    )
  }
}
