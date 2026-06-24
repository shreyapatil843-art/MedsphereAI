/**
 * Overpass API — free public read access to OpenStreetMap.
 * Fetches raw amenity tags (phone, contact:phone) that Nominatim search often does not return.
 * https://wiki.openstreetmap.org/wiki/Overpass_API
 */

function interpreterUrl(): string {
  return import.meta.env.DEV ? "/api/overpass" : "https://overpass-api.de/api/interpreter"
}

function haversineM(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371000
  const dLat = ((bLat - aLat) * Math.PI) / 180
  const dLng = ((bLng - aLng) * Math.PI) / 180
  const s1 = Math.sin(dLat / 2) ** 2
  const s2 = Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s1 + s2)))
}

function phoneFromTags(tags: Record<string, string> | undefined): string | null {
  if (!tags) return null
  const keys = ["contact:phone", "phone", "contact:mobile", "mobile", "tel"] as const
  for (const k of keys) {
    const v = tags[k]
    if (v != null && String(v).trim()) {
      return String(v).split(/[;/]/)[0]?.trim() || String(v).trim()
    }
  }
  return null
}

export type OverpassCarePoi = {
  lat: number
  lng: number
  amenity: string
  name: string
  phone: string | null
}

type OvElement = {
  type: string
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

function elementToPoi(el: OvElement): OverpassCarePoi | null {
  const tags = el.tags
  if (!tags) return null
  const amenity = tags.amenity?.toLowerCase()
  if (!amenity) return null
  const lat = el.lat ?? el.center?.lat
  const lng = el.lon ?? el.center?.lon
  if (lat == null || lng == null) return null
  const phone = phoneFromTags(tags)
  const name = tags.name || tags["name:en"] || tags.operator || "Unnamed facility"
  return { lat, lng, amenity, name, phone }
}

/** Query OSM for care amenities with tags around ref point (single request). */
export async function fetchOverpassCareAround(
  refLat: number,
  refLng: number,
  radiusM: number,
  signal: AbortSignal,
): Promise<OverpassCarePoi[]> {
  const r = Math.min(Math.max(radiusM, 800), 12000)
  const q = `[out:json][timeout:28];
(
  node["amenity"~"^(hospital|clinic|pharmacy|doctors|dentist|blood_bank)$"](around:${r},${refLat},${refLng});
  way["amenity"~"^(hospital|clinic|pharmacy|doctors|dentist|blood_bank)$"](around:${r},${refLat},${refLng});
);
out center tags;`

  const res = await fetch(interpreterUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(q)}`,
    signal,
  })

  if (!res.ok) return []
  const data = (await res.json()) as { elements?: OvElement[] }
  const els = data.elements
  if (!Array.isArray(els)) return []

  const out: OverpassCarePoi[] = []
  for (const el of els) {
    const poi = elementToPoi(el)
    if (poi) out.push(poi)
  }
  return out
}

function osmAmenitiesForDisplayTag(tag: string): Set<string> {
  switch (tag) {
    case "Hospital":
      return new Set(["hospital"])
    case "Pharmacy":
      return new Set(["pharmacy"])
    case "Clinic":
      return new Set(["clinic", "doctors"])
    case "Doctor":
      return new Set(["doctors", "clinic"])
    case "Dentist":
      return new Set(["dentist"])
    case "Blood bank":
      return new Set(["blood_bank"])
    default:
      return new Set(["hospital", "clinic", "pharmacy", "doctors", "dentist", "blood_bank"])
  }
}

const MATCH_SAME_TYPE_M = 700
const MATCH_ANY_PHONE_M = 280

export type CarePlaceWithPhoneFlag = {
  id: string
  title: string
  meta: string
  tag: string
  lat: number
  lng: number
  phone: string | null
  /** Filled from raw OSM via Overpass when Nominatim had no phone */
  phoneFromOverpass?: boolean
}

/** Merge Overpass phone numbers into Nominatim-derived places (same free OSM data, fuller tags). */
export function mergeOverpassPhones<T extends CarePlaceWithPhoneFlag>(
  places: T[],
  pois: OverpassCarePoi[],
): T[] {
  if (!pois.length) return places

  return places.map((p) => {
    if (p.phone) return p

    const want = osmAmenitiesForDisplayTag(p.tag)
    let best: OverpassCarePoi | null = null
    let bestM = Infinity

    for (const o of pois) {
      if (!o.phone) continue
      if (!want.has(o.amenity)) continue
      const m = haversineM(p.lat, p.lng, o.lat, o.lng)
      if (m <= MATCH_SAME_TYPE_M && m < bestM) {
        bestM = m
        best = o
      }
    }

    if (!best) {
      for (const o of pois) {
        if (!o.phone) continue
        const m = haversineM(p.lat, p.lng, o.lat, o.lng)
        if (m <= MATCH_ANY_PHONE_M && m < bestM) {
          bestM = m
          best = o
        }
      }
    }

    if (!best?.phone) return p
    return { ...p, phone: best.phone, phoneFromOverpass: true }
  })
}
