'use client'

import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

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
  x: number // 0-100 (prosent av bane bredde)
  y: number // 0-100 (prosent av bane lengde)
  role?: string
  player?: Player
}

interface FormationPitchProps {
  formation: FormationSlot[]
  availablePlayers: Player[]
  onFormationChange: (formation: FormationSlot[]) => void
  onPlayerAssignment: (slotId: string, player: Player | null) => void
}

// Predefinerte formasjoner
export const formations: Record<string, FormationSlot[]> = {
  '4-3-3': [
    // Keeper
    { id: 'gk', x: 50, y: 10, role: 'GK' },
    // Forsvar
    { id: 'lb', x: 20, y: 25, role: 'FB' },
    { id: 'lcb', x: 40, y: 25, role: 'CD' },
    { id: 'rcb', x: 60, y: 25, role: 'CD' },
    { id: 'rb', x: 80, y: 25, role: 'FB' },
    // Midtbane
    { id: 'cm1', x: 30, y: 50, role: 'CM' },
    { id: 'cm2', x: 50, y: 50, role: 'DLP' },
    { id: 'cm3', x: 70, y: 50, role: 'CM' },
    // Angrep
    { id: 'lw', x: 25, y: 75, role: 'IW' },
    { id: 'st', x: 50, y: 80, role: 'AF' },
    { id: 'rw', x: 75, y: 75, role: 'IW' },
  ],
  '4-2-3-1': [
    // Keeper
    { id: 'gk', x: 50, y: 10, role: 'GK' },
    // Forsvar
    { id: 'lb', x: 20, y: 25, role: 'FB' },
    { id: 'lcb', x: 40, y: 25, role: 'CD' },
    { id: 'rcb', x: 60, y: 25, role: 'CD' },
    { id: 'rb', x: 80, y: 25, role: 'FB' },
    // Defensive midtbane
    { id: 'dm1', x: 40, y: 45, role: 'DM' },
    { id: 'dm2', x: 60, y: 45, role: 'DLP' },
    // Offensive midtbane
    { id: 'lam', x: 25, y: 65, role: 'IW' },
    { id: 'cam', x: 50, y: 65, role: 'AP' },
    { id: 'ram', x: 75, y: 65, role: 'IW' },
    // Angrep
    { id: 'st', x: 50, y: 80, role: 'AF' },
  ],
  '3-5-2': [
    // Keeper
    { id: 'gk', x: 50, y: 10, role: 'GK' },
    // Forsvar
    { id: 'lcb', x: 30, y: 25, role: 'CD' },
    { id: 'cb', x: 50, y: 25, role: 'BPD' },
    { id: 'rcb', x: 70, y: 25, role: 'CD' },
    // Midtbane
    { id: 'lwb', x: 15, y: 50, role: 'WB' },
    { id: 'cm1', x: 35, y: 50, role: 'CM' },
    { id: 'cm2', x: 50, y: 50, role: 'DLP' },
    { id: 'cm3', x: 65, y: 50, role: 'CM' },
    { id: 'rwb', x: 85, y: 50, role: 'WB' },
    // Angrep
    { id: 'st1', x: 40, y: 75, role: 'AF' },
    { id: 'st2', x: 60, y: 75, role: 'F9' },
  ],
}

// Sortable slot component
function SortableSlot({ slot, onClick }: { slot: FormationSlot; onClick: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slot.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        position: 'absolute',
        left: `${slot.x}%`,
        top: `${slot.y}%`,
        transform: 'translate(-50%, -50%)',
        ...style,
      }}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="w-12 h-12 rounded-full border-2 border-white bg-blue-600 text-white flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors shadow-lg"
    >
      {slot.player ? (
        <div className="text-center">
          <div className="text-xs font-bold leading-tight">
            {slot.player.name.split(' ').map(n => n.charAt(0)).join('').slice(0, 2)}
          </div>
        </div>
      ) : (
        <div className="text-xs font-bold">{slot.role}</div>
      )}
    </div>
  )
}

// Draggable player component
function DraggablePlayer({ player }: { player: Player }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `player-${player.id}` })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const isInjured = player.injuryStatus && player.injuryStatus !== 'fit'

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`p-3 rounded-lg border cursor-grab active:cursor-grabbing transition-colors ${
        isInjured 
          ? 'bg-red-50 border-red-200 text-red-700' 
          : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-sm">{player.name}</p>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <span>{player.naturalPosition}</span>
            {player.formRating && (
              <span className="text-green-600">Form: {player.formRating}/10</span>
            )}
          </div>
        </div>
        {isInjured && (
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
        )}
      </div>
    </div>
  )
}

export function FormationPitch({ 
  formation, 
  availablePlayers, 
  onFormationChange, 
  onPlayerAssignment 
}: FormationPitchProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over) {
      const activeId = active.id as string
      const overId = over.id as string

      // Hvis vi drar en spiller til en slot
      if (activeId.startsWith('player-') && !overId.startsWith('player-')) {
        const playerId = activeId.replace('player-', '')
        const player = availablePlayers.find(p => p.id === playerId)
        if (player) {
          onPlayerAssignment(overId, player)
        }
      }
      // Hvis vi drar en spiller fra en slot til en annen slot
      else if (!activeId.startsWith('player-') && !overId.startsWith('player-')) {
        const activeSlot = formation.find(s => s.id === activeId)
        const overSlot = formation.find(s => s.id === overId)
        
        if (activeSlot && overSlot) {
          // Bytt spillere mellom slots
          const newFormation = formation.map(slot => {
            if (slot.id === activeId) {
              return { ...slot, player: overSlot.player }
            }
            if (slot.id === overId) {
              return { ...slot, player: activeSlot.player }
            }
            return slot
          })
          onFormationChange(newFormation)
        }
      }
    }

    setActiveId(null)
  }

  const handleSlotClick = (slotId: string) => {
    if (selectedSlot === slotId) {
      setSelectedSlot(null)
    } else {
      setSelectedSlot(slotId)
      // Fjern spiller fra slot ved dobbeltklikk
      const slot = formation.find(s => s.id === slotId)
      if (slot?.player) {
        onPlayerAssignment(slotId, null)
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Spillerliste */}
        <div className="lg:col-span-1">
          <h3 className="text-lg font-semibold mb-4">Tilgjengelige spillere</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            <SortableContext items={availablePlayers.map(p => `player-${p.id}`)}>
              {availablePlayers.map((player) => (
                <DraggablePlayer key={player.id} player={player} />
              ))}
            </SortableContext>
          </div>
        </div>

        {/* Fotballbane */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Formasjon</h3>
          <div className="relative w-full" style={{ height: '600px' }}>
            {/* SVG Bane */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {/* Bane bakgrunn */}
              <rect
                width="100"
                height="100"
                fill="#2D7D32"
                stroke="#1B5E20"
                strokeWidth="0.5"
              />
              
              {/* Midtlinje */}
              <line
                x1="0"
                y1="50"
                x2="100"
                y2="50"
                stroke="white"
                strokeWidth="0.3"
              />
              
              {/* Midtsirkel */}
              <circle
                cx="50"
                cy="50"
                r="8"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              
              {/* Midtpunkt */}
              <circle cx="50" cy="50" r="0.5" fill="white" />
              
              {/* Straffebokser */}
              <rect
                x="20"
                y="0"
                width="60"
                height="15"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              <rect
                x="20"
                y="85"
                width="60"
                height="15"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              
              {/* Små bokser */}
              <rect
                x="35"
                y="0"
                width="30"
                height="8"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              <rect
                x="35"
                y="92"
                width="30"
                height="8"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              
              {/* Mål */}
              <rect
                x="45"
                y="-2"
                width="10"
                height="4"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              <rect
                x="45"
                y="98"
                width="10"
                height="4"
                fill="none"
                stroke="white"
                strokeWidth="0.3"
              />
              
              {/* Straffepunkter */}
              <circle cx="50" cy="10" r="0.5" fill="white" />
              <circle cx="50" cy="90" r="0.5" fill="white" />
            </svg>

            {/* Spillerpositioner */}
            <SortableContext items={formation.map(s => s.id)}>
              {formation.map((slot) => (
                <SortableSlot
                  key={slot.id}
                  slot={slot}
                  onClick={() => handleSlotClick(slot.id)}
                />
              ))}
            </SortableContext>
          </div>
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activeId ? (
          activeId.startsWith('player-') ? (
            <div className="p-3 rounded-lg border bg-white border-blue-300 shadow-lg opacity-90">
              <p className="font-medium text-sm">
                {availablePlayers.find(p => p.id === activeId.replace('player-', ''))?.name}
              </p>
            </div>
          ) : (
            <div className="w-12 h-12 rounded-full border-2 border-white bg-blue-600 text-white flex items-center justify-center shadow-lg">
              <div className="text-xs font-bold">
                {formation.find(s => s.id === activeId)?.role}
              </div>
            </div>
          )
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
