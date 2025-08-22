'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { DocumentArrowUpIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { useAuth } from '@/app/providers'

interface UploadResult {
  success: boolean
  message: string
  playersCount?: number
  uploadId?: string
}

export default function UploadPage() {
  const { user } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setUploading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data: UploadResult = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: 'Noe gikk galt under opplastingen. Prøv igjen.',
      })
    } finally {
      setUploading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/html': ['.html'],
      'application/zip': ['.zip'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Last opp spillerdata
        </h1>
        <p className="mt-1 text-sm leading-6 text-gray-500">
          Import spillerinformasjon fra Football Manager HTML-eksporter
        </p>
      </div>

      {/* Instructions */}
      <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Hvordan eksportere data fra Football Manager</h3>
        <div className="space-y-3 text-sm text-blue-800">
          <div className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3 mt-0.5">1</span>
            <p>Gå til «Squad» → «Players» i Football Manager</p>
          </div>
          <div className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3 mt-0.5">2</span>
            <p>Velg «All Players» og sørg for at alle relevante kolonner er synlige (attributter, posisjon, alder, etc.)</p>
          </div>
          <div className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3 mt-0.5">3</span>
            <p>Høyreklikk på tabellen og velg «Export Table» → «Web Page (HTML)»</p>
          </div>
          <div className="flex items-start">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3 mt-0.5">4</span>
            <p>Lagre filen og last den opp her</p>
          </div>
        </div>
      </div>

      {/* Upload area */}
      <div className="mb-8">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          {uploading ? (
            <div>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-lg font-medium text-gray-900">Laster opp og analyserer...</p>
              <p className="text-sm text-gray-500">Dette kan ta noen sekunder</p>
            </div>
          ) : isDragActive ? (
            <div>
              <p className="text-lg font-medium text-blue-600">Slipp filen her</p>
              <p className="text-sm text-gray-500">HTML eller ZIP-filer støttes</p>
            </div>
          ) : (
            <div>
              <p className="text-lg font-medium text-gray-900">
                Dra og slipp en fil her, eller klikk for å velge
              </p>
              <p className="text-sm text-gray-500">HTML eller ZIP-filer opptil 10MB</p>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className={`rounded-lg p-6 ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <div className="flex items-center">
            {result.success ? (
              <CheckCircleIcon className="h-6 w-6 text-green-600 mr-3" />
            ) : (
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3" />
            )}
            <div className="flex-1">
              <h3 className={`text-lg font-semibold ${result.success ? 'text-green-900' : 'text-red-900'}`}>
                {result.success ? 'Opplasting fullført!' : 'Opplasting feilet'}
              </h3>
              <p className={`text-sm ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                {result.message}
              </p>
              {result.success && result.playersCount && (
                <p className="text-sm text-green-800 mt-1">
                  {result.playersCount} spillere ble importert
                </p>
              )}
            </div>
          </div>
          {result.success && (
            <div className="mt-4">
              <a
                href="/players"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
              >
                Se importerte spillere
              </a>
            </div>
          )}
        </div>
      )}

      {/* Supported formats */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Støttede formater</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Football Manager HTML</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Squad oversikt eksportert som HTML</li>
              <li>• Må inneholde spillerattributter</li>
              <li>• Støtter alle FM-versjoner fra FM20+</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Kommende støtte</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• FBRef spillerstatistikk</li>
              <li>• CSV-eksporter</li>
              <li>• Flere Football Manager-rapporter</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
