import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react"
import L from "leaflet"
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import iconRetina from "leaflet/dist/images/marker-icon-2x.png"
import icon from "leaflet/dist/images/marker-icon.png"
import iconShadow from "leaflet/dist/images/marker-shadow.png"
import { fetchOverpassCareAround, mergeOverpassPhones } from "./overpassCare"
import { getSpeechRecognitionCtor, speechRecognitionSupported } from "./speechRecognition"

export type CareMapPlace = {
  id: string
  title: string
  meta: string
  tag: string
  lat: number
  lng: number
  /** From OpenStreetMap (Nominatim extratags and/or Overpass raw tags) */
  phone: string | null
  /** True when phone was filled from a direct Overpass OSM query (often has contact:phone Nominatim skipped) */
  phoneFromOverpass?: boolean
}

export type FindCareNearbyState = {
  places: CareMapPlace[]
  loading: boolean
  error: string | null
  areaLabel: string | null
  /** How the reference pin was set */
  anchorKind: "none" | "gps" | "map" | "city"
  locationStatus: "idle" | "locating" | "fetching" | "ready" | "denied" | "unsupported"
  userPos: [number, number] | null
}

type NominatimHit = {
  lat: string
  lon: string
  display_name: string
  class?: string
  type?: string
  osm_type?: string
  osm_id?: number
  place_id?: number
  extratags?: Record<string, string>
}

/** OSM phone-related keys (first match wins) */
const EXTRA_PHONE_KEYS = ["contact:phone", "phone", "contact:mobile", "mobile", "tel"] as const

export function phoneFromExtratags(ext?: Record<string, string>): string | null {
  if (!ext) return null
  for (const k of EXTRA_PHONE_KEYS) {
    const v = ext[k]
    if (v != null && String(v).trim()) {
      const first = String(v)
        .split(/[;/]/)[0]
        ?.trim()
      return first || String(v).trim()
    }
  }
  return null
}

/** Safe href for tel: links (strip junk, keep + and digits) */
export function carePlaceTelHref(phone: string): string {
  const t = phone.trim()
  if (!t) return "#"
  if (t.startsWith("+")) return `tel:${t.replace(/\s/g, "")}`
  const digits = t.replace(/[^\d+]/g, "")
  return digits ? `tel:${digits}` : `tel:${t.replace(/\s/g, "")}`
}

const OSM_TILE = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
const OSM_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

const DEFAULT_CENTER: [number, number] = [12.9716, 77.5946]

const fixedIcon = L.icon({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function nominatimUrl(pathWithQuery: string) {
  const base = import.meta.env.DEV ? "/api/nominatim" : "https://nominatim.openstreetmap.org"
  return `${base}${pathWithQuery}`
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

function viewboxAround(lat: number, lng: number, delta = 0.085) {
  return `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`
}

function shortTitle(displayName: string) {
  const parts = displayName.split(",").map((s) => s.trim())
  return parts.slice(0, 2).join(" · ") || displayName
}

function tagFromHit(h: NominatimHit): string {
  const t = `${h.class ?? ""} ${h.type ?? ""}`.toLowerCase()
  if (t.includes("pharmacy")) return "Pharmacy"
  if (t.includes("hospital")) return "Hospital"
  if (t.includes("clinic")) return "Clinic"
  if (t.includes("doctors") || t.includes("doctor")) return "Doctor"
  if (t.includes("dentist")) return "Dentist"
  if (t.includes("blood")) return "Blood bank"
  return "Care"
}

function mergeHitsToPlaces(
  hits: NominatimHit[],
  refLat: number,
  refLng: number,
  distanceLabel: string,
): CareMapPlace[] {
  const seen = new Set<string>()
  const out: CareMapPlace[] = []
  for (const h of hits) {
    const lat = Number.parseFloat(h.lat)
    const lng = Number.parseFloat(h.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
    const key =
      h.place_id != null ? `p-${h.place_id}` : `${lat.toFixed(4)},${lng.toFixed(4)}`
    if (seen.has(key)) continue
    seen.add(key)
    const dist = haversineKm(refLat, refLng, lat, lng)
    const phone = phoneFromExtratags(h.extratags)
    out.push({
      id: key,
      title: shortTitle(h.display_name),
      meta: `${dist.toFixed(1)} km ${distanceLabel} · OpenStreetMap`,
      tag: tagFromHit(h),
      lat,
      lng,
      phone,
    })
  }
  out.sort((a, b) => haversineKm(refLat, refLng, a.lat, a.lng) - haversineKm(refLat, refLng, b.lat, b.lng))
  return out.slice(0, 24)
}

async function nominatimSearchInViewbox(
  query: string,
  viewbox: string,
  signal: AbortSignal,
): Promise<NominatimHit[]> {
  const url = nominatimUrl(
    `/search?format=json&q=${encodeURIComponent(query)}&limit=12&bounded=1&viewbox=${encodeURIComponent(viewbox)}&extratags=1`,
  )
  const res = await fetch(url, { headers: { Accept: "application/json" }, signal })
  if (!res.ok) return []
  const data = (await res.json()) as NominatimHit[]
  return Array.isArray(data) ? data : []
}

async function geocodePlaceName(
  query: string,
  signal: AbortSignal,
): Promise<{ lat: number; lng: number; displayName: string } | null> {
  const q = query.trim()
  if (!q) return null
  const url = nominatimUrl(`/search?format=json&q=${encodeURIComponent(q)}&limit=5`)
  const res = await fetch(url, { headers: { Accept: "application/json" }, signal })
  if (!res.ok) return null
  const data = (await res.json()) as NominatimHit[]
  if (!Array.isArray(data) || data.length === 0) return null
  for (const hit of data) {
    const lat = Number.parseFloat(hit.lat)
    const lng = Number.parseFloat(hit.lon)
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng, displayName: hit.display_name }
    }
  }
  return null
}

async function reverseAreaLabel(lat: number, lng: number, signal: AbortSignal): Promise<string | null> {
  const url = nominatimUrl(`/reverse?lat=${lat}&lon=${lng}&format=json`)
  const res = await fetch(url, { headers: { Accept: "application/json" }, signal })
  if (!res.ok) return null
  const data = (await res.json()) as { address?: Record<string, string> }
  const a = data.address
  if (!a) return null
  const line =
    [a.suburb, a.neighbourhood, a.city_district].find(Boolean) ||
    a.city ||
    a.town ||
    a.village ||
    a.county ||
    null
  const region = a.state || ""
  return line ? (region ? `${line}, ${region}` : line) : region || null
}

async function fetchNearbyCarePlaces(
  refLat: number,
  refLng: number,
  distanceLabel: string,
  signal: AbortSignal,
): Promise<CareMapPlace[]> {
  const vb = viewboxAround(refLat, refLng)
  const queries = ["hospital", "pharmacy", "clinic", "doctor"] as const
  const hits: NominatimHit[] = []
  for (let i = 0; i < queries.length; i++) {
    if (signal.aborted) break
    const chunk = await nominatimSearchInViewbox(queries[i], vb, signal)
    hits.push(...chunk)
    if (i < queries.length - 1) await delay(1100)
  }
  let places = mergeHitsToPlaces(hits, refLat, refLng, distanceLabel)

  if (signal.aborted) return places

  try {
    const pois = await fetchOverpassCareAround(refLat, refLng, 5200, signal)
    if (!signal.aborted && pois.length) {
      places = mergeOverpassPhones(places, pois)
    }
  } catch {
    /* Overpass optional; list still valid from Nominatim */
  }

  return places
}

function MapResize() {
  const map = useMap()
  useEffect(() => {
    const t = window.setTimeout(() => map.invalidateSize(), 120)
    return () => window.clearTimeout(t)
  }, [map])
  return null
}

function MapInstanceCapture({ mapRef }: { mapRef: MutableRefObject<L.Map | null> }) {
  const map = useMap()
  useEffect(() => {
    mapRef.current = map
    return () => {
      mapRef.current = null
    }
  }, [map, mapRef])
  return null
}

function FlyToPlace({ focusId, places }: { focusId: string | null; places: CareMapPlace[] }) {
  const map = useMap()
  useEffect(() => {
    if (!focusId) return
    const p = places.find((x) => x.id === focusId)
    if (!p) return
    map.flyTo([p.lat, p.lng], 15, { duration: 0.75 })
  }, [focusId, places, map])
  return null
}

function MapPickClickLayer({
  enabled,
  onPick,
}: {
  enabled: boolean
  onPick: (lat: number, lng: number) => void
}) {
  useMapEvents({
    click(e) {
      if (!enabled) return
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

type FindCareMapProps = {
  nearby: FindCareNearbyState
  onNearbyChange: Dispatch<SetStateAction<FindCareNearbyState>>
  focusId: string | null
}

function distanceLabelFor(anchor: "gps" | "map" | "city") {
  if (anchor === "gps") return "from your device location"
  if (anchor === "map") return "from your chosen spot on the map"
  return "from your searched city or place"
}

export function FindCareMap({ nearby, onNearbyChange, focusId }: FindCareMapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const loadAbortRef = useRef<AbortController | null>(null)
  const speechRef = useRef<SpeechRecognition | null>(null)
  const [mounted, setMounted] = useState(false)
  const [mapPickMode, setMapPickMode] = useState(false)
  const [cityQuery, setCityQuery] = useState("")
  const [voiceListening, setVoiceListening] = useState(false)

  useEffect(() => {
    return () => {
      try {
        speechRef.current?.stop()
      } catch {
        /* noop */
      }
      speechRef.current = null
    }
  }, [])

  const newLoadRun = useCallback(() => {
    loadAbortRef.current?.abort()
    const ac = new AbortController()
    loadAbortRef.current = ac
    return ac
  }, [])

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const flyToUser = useCallback((lat: number, lng: number) => {
    window.setTimeout(() => {
      mapRef.current?.flyTo([lat, lng], 14, { duration: 0.85 })
    }, 200)
  }, [])

  const loadFromPosition = useCallback(
    async (lat: number, lng: number, anchor: "gps" | "map" | "city", signal: AbortSignal) => {
      const distLabel = distanceLabelFor(anchor)
      onNearbyChange((prev) => ({
        ...prev,
        userPos: [lat, lng],
        anchorKind: anchor,
        locationStatus: "fetching",
        loading: true,
        error: null,
      }))
      flyToUser(lat, lng)

      let areaLabel: string | null = null
      try {
        areaLabel = await reverseAreaLabel(lat, lng, signal)
      } catch {
        /* ignore */
      }
      if (signal.aborted) return
      onNearbyChange((prev) => ({ ...prev, areaLabel }))

      try {
        const places = await fetchNearbyCarePlaces(lat, lng, distLabel, signal)
        if (signal.aborted) return

        onNearbyChange((prev) => ({
          ...prev,
          places,
          loading: false,
          locationStatus: "ready",
          error:
            places.length === 0
              ? "No hospitals or pharmacies were returned for this area in OpenStreetMap. Data varies by region."
              : null,
        }))
      } catch {
        if (signal.aborted) return
        onNearbyChange((prev) => ({
          ...prev,
          places: [],
          loading: false,
          locationStatus: "ready",
          error: "Could not load suggestions. Check your network or try again.",
        }))
      }
    },
    [flyToUser, onNearbyChange],
  )

  const useDeviceLocation = useCallback(() => {
    setMapPickMode(false)
    const ac = newLoadRun()
    void (async () => {
      if (!navigator.geolocation) {
        onNearbyChange((prev) => ({
          ...prev,
          locationStatus: "unsupported",
          loading: false,
          error: 'This browser does not support GPS. Use "Choose on map" or city search instead.',
        }))
        return
      }

      onNearbyChange((prev) => ({
        ...prev,
        locationStatus: "locating",
        loading: true,
        error: null,
      }))

      const pos = await new Promise<GeolocationPosition | null>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (p) => resolve(p),
          () => resolve(null),
          { enableHighAccuracy: true, maximumAge: 60_000, timeout: 18_000 },
        )
      })

      if (ac.signal.aborted) return

      if (!pos) {
        onNearbyChange((prev) => ({
          ...prev,
          locationStatus: "denied",
          loading: false,
          userPos: null,
          anchorKind: "none",
          places: [],
          error:
            'Could not read GPS. Allow location, type a city above, or use "Choose on map".',
        }))
        return
      }

      await loadFromPosition(pos.coords.latitude, pos.coords.longitude, "gps", ac.signal)
    })()
  }, [loadFromPosition, newLoadRun, onNearbyChange])

  const onMapPicked = useCallback(
    (lat: number, lng: number) => {
      setMapPickMode(false)
      const ac = newLoadRun()
      void loadFromPosition(lat, lng, "map", ac.signal)
    },
    [loadFromPosition, newLoadRun],
  )

  const togglePickMode = useCallback(() => {
    setMapPickMode((v) => !v)
  }, [])

  const submitCitySearch = useCallback(
    (queryRaw: string) => {
      const query = queryRaw.trim()
      if (!query) return
      setCityQuery(query)
      setMapPickMode(false)
      const ac = newLoadRun()
      void (async () => {
        onNearbyChange((prev) => ({
          ...prev,
          loading: true,
          error: null,
          locationStatus: "fetching",
        }))
        try {
          const geo = await geocodePlaceName(query, ac.signal)
          if (ac.signal.aborted) return
          if (!geo) {
            onNearbyChange((prev) => ({
              ...prev,
              loading: false,
              locationStatus: "idle",
              error:
                "No place matched that name. Try another spelling or add a region (e.g. Bengaluru, India).",
            }))
            return
          }
          await loadFromPosition(geo.lat, geo.lng, "city", ac.signal)
        } catch {
          if (ac.signal.aborted) return
          onNearbyChange((prev) => ({
            ...prev,
            loading: false,
            locationStatus: "idle",
            error: "Could not look up that place. Check your connection and try again.",
          }))
        }
      })()
    },
    [loadFromPosition, newLoadRun, onNearbyChange],
  )

  const startVoiceCity = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor()
    if (!Ctor || nearby.loading) return
    try {
      speechRef.current?.stop()
    } catch {
      /* noop */
    }
    const r = new Ctor()
    speechRef.current = r
    r.lang = "en-IN"
    r.interimResults = false
    r.maxAlternatives = 1
    r.continuous = false
    r.onstart = () => setVoiceListening(true)
    r.onend = () => {
      setVoiceListening(false)
      speechRef.current = null
    }
    r.onerror = () => setVoiceListening(false)
    r.onresult = (ev: SpeechRecognitionEvent) => {
      const text = ev.results[0]?.[0]?.transcript?.trim()
      if (text) {
        setCityQuery(text)
        submitCitySearch(text)
      }
    }
    try {
      r.start()
    } catch {
      setVoiceListening(false)
    }
  }, [nearby.loading, submitCitySearch])

  const mapCenter = nearby.userPos ?? DEFAULT_CENTER

  const careMarkers = useMemo(() => {
    return nearby.places.map((p) => (
      <Marker key={p.id} position={[p.lat, p.lng]} icon={fixedIcon}>
        <Popup>
          <div className="hsFindCarePopup">
            <strong>{p.title}</strong>
            <p className="hsFindCarePopupMeta">{p.meta}</p>
            <span className="hsTag">{p.tag}</span>
            {p.phone ? (
              <p className="hsFindCarePopupPhone">
                <a href={carePlaceTelHref(p.phone)} rel="noopener noreferrer">
                  Call {p.phone}
                </a>
                <span className="hsFindCareSourcePill hsFindCareSourcePillOsm">
                  OpenStreetMap{p.phoneFromOverpass ? " · Overpass" : ""}
                </span>
              </p>
            ) : (
              <p className="hsFindCarePopupPhoneMissing">No phone in OpenStreetMap for this place</p>
            )}
          </div>
        </Popup>
      </Marker>
    ))
  }, [nearby.places])

  if (!mounted) {
    return <div className="hsFindCareMapShell hsFindCareMapShellLoading" aria-hidden="true" />
  }

  const pickHint =
    mapPickMode && !nearby.loading ? (
      <span className="hsFindCarePickHint">Click anywhere on the map to set your spot and load nearby care.</span>
    ) : null

  const refPopup =
    nearby.anchorKind === "gps"
      ? "Your device location (approx.)"
      : nearby.anchorKind === "map"
        ? "Spot you chose — hospitals & pharmacies are searched around here."
        : nearby.anchorKind === "city"
          ? "Centre of your searched city or place — care listings are nearby."
          : ""

  const voiceAvailable = speechRecognitionSupported()

  return (
    <div className="hsFindCareMapBlock">
      <form
        className="hsFindCareCityForm"
        onSubmit={(e) => {
          e.preventDefault()
          submitCitySearch(cityQuery)
        }}
      >
        <label className="hsFindCareCityLabel" htmlFor="find-care-city-input">
          City or place
        </label>
        <div className="hsFindCareCityRow">
          <input
            id="find-care-city-input"
            type="text"
            className="hsFindCareCityInput"
            placeholder="e.g. Mysuru, Chennai, Mumbai"
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            disabled={nearby.loading}
            autoComplete="address-level2"
          />
          <button type="submit" className="hsButton hsButtonPrimary" disabled={nearby.loading || !cityQuery.trim()}>
            Show on map
          </button>
          <button
            type="button"
            className={`hsButton hsFindCareMicBtn${voiceListening ? " hsFindCareMicActive" : ""}`}
            disabled={nearby.loading || !voiceAvailable}
            onClick={startVoiceCity}
            title={
              voiceAvailable
                ? "Speak a city or place name (uses your browser microphone)"
                : "Voice input is not supported in this browser"
            }
            aria-label="Speak city name"
          >
            {voiceListening ? "Listening…" : "Speak"}
          </button>
        </div>
        {!voiceAvailable ? (
          <span className="hsFindCareVoiceHint">Voice search needs Chrome, Edge, or Safari.</span>
        ) : null}
      </form>
      <div className="hsFindCareModeRow" role="group" aria-label="How to set your reference location">
        <button
          type="button"
          className="hsButton hsButtonPrimary hsFindCareLocateBtn"
          disabled={nearby.loading}
          onClick={useDeviceLocation}
          title="Use GPS from this device"
        >
          Use device location
        </button>
        <button
          type="button"
          className={`hsButton hsFindCareLocateBtn${mapPickMode ? " hsFindCareModeActive" : ""}`}
          disabled={nearby.loading}
          onClick={togglePickMode}
          title="Then click the map to drop your pin"
        >
          {mapPickMode ? "Cancel map selection" : "Choose on map"}
        </button>
      </div>
      <div className="hsFindCareMapToolbar">
        {pickHint}
        {nearby.loading ? <span className="hsFindCareSearchStatus">Finding nearby hospitals, clinics & pharmacies…</span> : null}
        {!nearby.loading && nearby.places.length > 0 ? (
          <span className="hsFindCareSearchStatus">{nearby.places.length} suggestions nearby</span>
        ) : null}
      </div>
      <div className={`hsFindCareMapShell${mapPickMode ? " hsFindCareMapShellPick" : ""}`}>
        <MapContainer
          center={mapCenter}
          zoom={nearby.userPos ? 14 : 13}
          className="hsFindCareLeaflet"
          scrollWheelZoom
        >
          <TileLayer attribution={OSM_ATTR} url={OSM_TILE} />
          <MapInstanceCapture mapRef={mapRef} />
          <MapResize />
          <MapPickClickLayer enabled={mapPickMode && !nearby.loading} onPick={onMapPicked} />
          <FlyToPlace focusId={focusId} places={nearby.places} />
          {nearby.userPos ? (
            <CircleMarker
              center={nearby.userPos}
              radius={12}
              pathOptions={{
                color:
                  nearby.anchorKind === "map"
                    ? "#047857"
                    : nearby.anchorKind === "city"
                      ? "#6d28d9"
                      : "#1d4ed8",
                weight: 3,
                fillColor:
                  nearby.anchorKind === "map"
                    ? "#10b981"
                    : nearby.anchorKind === "city"
                      ? "#a78bfa"
                      : "#3b82f6",
                fillOpacity: 0.4,
              }}
            >
              <Popup>{refPopup}</Popup>
            </CircleMarker>
          ) : null}
          {careMarkers}
        </MapContainer>
      </div>
      <p className="hsFindCareMapFoot">
        Map tiles and search use free OpenStreetMap services (Nominatim + Overpass). Phones come from mapped OSM
        tags; Overpass often finds contact:phone that search APIs omit. Use lightly and follow OSM / Overpass fair-use
        guidelines.
      </p>
    </div>
  )
}

export const initialFindCareNearbyState: FindCareNearbyState = {
  places: [],
  loading: false,
  error: null,
  areaLabel: null,
  anchorKind: "none",
  locationStatus: "idle",
  userPos: null,
}
