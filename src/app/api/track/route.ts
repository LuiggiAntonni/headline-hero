import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const trackEventSchema = z.object({
  token: z.string(),
  experimentId: z.string(),
  variationId: z.string(),
  type: z.enum(['impression', 'conversion']),
  sessionId: z.string().optional(),
  userId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = trackEventSchema.parse(body)

    // Verify API token
    const apiToken = await db.apiToken.findUnique({
      where: { token: data.token },
      include: {
        experiments: {
          where: { id: data.experimentId },
        },
      },
    })

    if (!apiToken || apiToken.experiments.length === 0) {
      return NextResponse.json({ error: 'Invalid token or experiment' }, { status: 401 })
    }

    // Update token last used
    await db.apiToken.update({
      where: { id: apiToken.id },
      data: { lastUsed: new Date() },
    })

    // Create event
    const event = await db.event.create({
      data: {
        experimentId: data.experimentId,
        variationId: data.variationId,
        type: data.type,
        sessionId: data.sessionId,
        userId: data.userId,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    })

    return NextResponse.json({ success: true, eventId: event.id })
  } catch (error) {
    console.error('Track error:', error)
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    )
  }
}

// Handle preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
