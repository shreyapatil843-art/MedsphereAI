/**
 * Nearby practitioners from OpenStreetMap (Nominatim) around a selected facility.
 * OSM rarely lists doctors inside a specific hospital building — results are nearby mapped clinics/offices.
 */

function nominatimBase(): string {
  return import.meta.env.DEV ? "/api/nominatim" : "https://nominatim.openstreetmap.org"
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms))
}

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371
  const dLat = ((bLat - aLat) * Math.PI) / 180
  const dLng = ((bLng - aLng) * Math.PI) / 180
  const s1 = Math.sin(dLat / 2) ** 2
  const s2 = Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s1 + s2)))
}

function shortTitle(displayName: string) {
  const parts = displayName.split(",").map((s) => s.trim())
  return parts.slice(0, 3).join(" · ") || displayName
}

type NominatimHit = {
  lat: string
  lon: string
  display_name: string
  class?: string
  type?: string
  place_id?: number
  extratags?: Record<string, string>
}

function specializationFromHit(h: NominatimHit): string {
  const ext = h.extratags ?? {}
  const raw =
    ext.speciality ||
    ext.specialty ||
    ext["healthcare:speciality"] ||
    ext["healthcare:specialty"] ||
    ext["healthcare:physician"]
  if (raw) return String(raw).split(";")[0].trim()

  const t = `${h.class ?? ""}/${h.type ?? ""}`.toLowerCase()
  if (t.includes("cardio")) return "Cardiology"
  if (t.includes("dent")) return "Dental"
  if (t.includes("psychiat")) return "Psychiatry"
  if (t.includes("pediatr")) return "Paediatrics"
  if (t.includes("dermat")) return "Dermatology"
  if (t.includes("ortho")) return "Orthopaedics"
  if (t.includes("gyna") || t.includes("gynec")) return "Gynaecology"
  if (t.includes("doctor") || t.includes("physician")) return "Physician / clinic (see OSM)"
  return "See OpenStreetMap listing"
}

const MAX_KM_FROM_FACILITY = 1.25
const NOMINATIM_GAP_MS = 1100

export type CareFacilityDoctor = {
  id: string
  name: string
  specialization: string
}

export async function fetchDoctorsNearFacility(
  facilityLat: number,
  facilityLng: number,
  signal: AbortSignal,
): Promise<CareFacilityDoctor[]> {
  const delta = 0.007
  const vb = `${facilityLng - delta},${facilityLat + delta},${facilityLng + delta},${facilityLat - delta}`
  const queries = ["doctor", "physician"] as const
  const hits: NominatimHit[] = []

  for (let i = 0; i < queries.length; i++) {
    if (signal.aborted) break
    const url = `${nominatimBase()}/search?format=json&q=${encodeURIComponent(queries[i])}&limit=18&bounded=1&viewbox=${encodeURIComponent(vb)}&extratags=1`
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" }, signal })
      if (res.ok) {
        const data = (await res.json()) as NominatimHit[]
        if (Array.isArray(data)) hits.push(...data)
      }
    } catch {
      /* skip */
    }
    if (i < queries.length - 1) await delay(NOMINATIM_GAP_MS)
  }

  const seen = new Set<string>()
  const rows: CareFacilityDoctor[] = []

  for (const h of hits) {
    const lat = Number.parseFloat(h.lat)
    const lng = Number.parseFloat(h.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
    const d = haversineKm(facilityLat, facilityLng, lat, lng)
    if (d > MAX_KM_FROM_FACILITY) continue

    const lowerName = h.display_name.toLowerCase()
    if (lowerName.includes("hospital") && !lowerName.includes("doctor") && h.type === "hospital") continue

    const key = h.place_id != null ? `p-${h.place_id}` : `${lat.toFixed(5)},${lng.toFixed(5)}`
    if (seen.has(key)) continue
    seen.add(key)

    rows.push({
      id: key,
      name: shortTitle(h.display_name),
      specialization: specializationFromHit(h),
    })
  }

  rows.sort((a, b) => a.name.localeCompare(b.name))
  return rows.slice(0, 24)
}
