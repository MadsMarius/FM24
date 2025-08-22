import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { parseHtmlExport } from '@/lib/parsers/fm-html'
import sanitizeHtml from 'sanitize-html'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    // Hent bruker fra Supabase
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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

    // Hent form data
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'Ingen fil mottatt' },
        { status: 400 }
      )
    }

    // Valider filtype og størrelse
    if (!file.type.includes('html') && !file.type.includes('zip')) {
      return NextResponse.json(
        { success: false, message: 'Ugyldig filtype. Kun HTML og ZIP støttes.' },
        { status: 400 }
      )
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB
      return NextResponse.json(
        { success: false, message: 'Filen er for stor. Maksimal størrelse er 10MB.' },
        { status: 400 }
      )
    }

    // Les filinnhold
    const arrayBuffer = await file.arrayBuffer()
    const content = Buffer.from(arrayBuffer).toString('utf-8')
    
    // Sanitiser HTML
    const sanitizedContent = sanitizeHtml(content, {
      allowedTags: ['table', 'tr', 'td', 'th', 'thead', 'tbody', 'span', 'div', 'p'],
      allowedAttributes: {
        '*': ['class', 'id', 'data-*']
      }
    })

    // Generer hash for duplikatsjekk
    const hash = crypto.createHash('md5').update(content).digest('hex')

    // Sjekk om filen allerede er lastet opp
    const existingUpload = await prisma.upload.findFirst({
      where: {
        userId: user.id,
        hash: hash
      }
    })

    if (existingUpload) {
      return NextResponse.json({
        success: false,
        message: 'Denne filen har allerede blitt lastet opp.'
      })
    }

    // Opprett upload-record
    const upload = await prisma.upload.create({
      data: {
        userId: user.id,
        filename: file.name,
        path: `uploads/${user.id}/${Date.now()}-${file.name}`,
        source: 'fm_html',
        fileSize: file.size,
        hash: hash,
        status: 'processing'
      }
    })

    try {
      // Parse HTML og hent spillerdata
      const players = await parseHtmlExport(sanitizedContent)

      if (players.length === 0) {
        await prisma.upload.update({
          where: { id: upload.id },
          data: { status: 'failed' }
        })

        return NextResponse.json({
          success: false,
          message: 'Ingen spillerdata funnet i filen. Kontroller at HTML-eksporten inneholder spillerinformasjon.'
        })
      }

      // Lagre spillere i database
      const createdPlayers = await Promise.all(
        players.map(async (playerData) => {
          const player = await prisma.player.create({
            data: {
              userId: user.id,
              uploadId: upload.id,
              name: playerData.name,
              age: playerData.age,
              foot: playerData.foot,
              positions: playerData.positions,
              naturalPosition: playerData.naturalPosition,
              club: playerData.club,
              nationality: playerData.nationality,
              value: playerData.value,
              wage: playerData.wage,
              formRating: playerData.formRating,
              injuryStatus: playerData.injuryStatus,
            }
          })

          // Lagre attributter
          if (playerData.attributes) {
            await prisma.playerAttribute.createMany({
              data: Object.entries(playerData.attributes).map(([key, value]) => ({
                playerId: player.id,
                key,
                value: typeof value === 'number' ? value : parseInt(value as string) || 0
              }))
            })
          }

          return player
        })
      )

      // Oppdater upload status
      await prisma.upload.update({
        where: { id: upload.id },
        data: { status: 'completed' }
      })

      // Logg aktivitet
      await prisma.event.create({
        data: {
          userId: user.id,
          type: 'upload',
          metadata: {
            uploadId: upload.id,
            playersCount: createdPlayers.length,
            filename: file.name
          }
        }
      })

      return NextResponse.json({
        success: true,
        message: `Filen ble lastet opp og ${createdPlayers.length} spillere ble importert.`,
        playersCount: createdPlayers.length,
        uploadId: upload.id
      })

    } catch (parseError) {
      // Oppdater upload status ved feil
      await prisma.upload.update({
        where: { id: upload.id },
        data: { status: 'failed' }
      })

      console.error('Parse error:', parseError)
      
      return NextResponse.json({
        success: false,
        message: 'Kunne ikke parse filen. Kontroller at det er en gyldig Football Manager HTML-eksport.'
      })
    }

  } catch (error) {
    console.error('Upload error:', error)
    
    return NextResponse.json(
      { success: false, message: 'Intern serverfeil. Prøv igjen senere.' },
      { status: 500 }
    )
  }
}
