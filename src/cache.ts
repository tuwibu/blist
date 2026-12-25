import { mkdirSync } from 'node:fs'
import { PrismaClient } from '@prisma/client'

mkdirSync('data', { recursive: true })

const prisma = new PrismaClient()

export async function cacheGet(bin: string): Promise<unknown | null> {
  const record = await prisma.binCache.findUnique({ where: { bin } })
  if (!record) return null
  try {
    return JSON.parse(record.data)
  } catch {
    return null
  }
}

export async function cacheSet(bin: string, data: unknown): Promise<void> {
  await prisma.binCache.upsert({
    where: { bin },
    update: { data: JSON.stringify(data) },
    create: { bin, data: JSON.stringify(data) },
  })
}

export async function cacheSize(): Promise<number> {
  return prisma.binCache.count()
}
