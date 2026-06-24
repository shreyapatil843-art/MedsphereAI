import { useEffect, useMemo, useState } from "react"
import { fetchDoctorsNearFacility, type CareFacilityDoctor } from "./findCareDoctors"
import {
  carePlaceTelHref,
  FindCareMap,
  initialFindCareNearbyState,
  type FindCareNearbyState,
} from "./FindCareMap"
import { IconAdminShield, IconReceiptPaid, IconWallet } from "./icons"
import type {
  AppointmentItem,
  AppointmentPaymentMethod,
  AppointmentRequestItem,
  ExpenseItem,
  LoginHistoryItem,
  Profile,
  TimelineEvent,
  WalletTransactionItem,
} from "./types"
import { analyzeSymptoms, type SymptomAnalysis, type SymptomLanguage } from "./symptomAnalysis"

export function SymptomCheckerView({
  onResult,
}: {
  onResult: (symptoms: string, result: SymptomAnalysis) => void
}) {
  const [text, setText] = useState("Fever and headache for 2 days")
  const [last, setLast] = useState<SymptomAnalysis | null>(null)
  const [guidanceLang, setGuidanceLang] = useState<SymptomLanguage>("en")

  function run() {
    const r = analyzeSymptoms(text)
    setLast(r)
    onResult(text, r)
  }

  const guidanceCardClass =
    last == null ? "" : last.severity === "critical" ? "hsSymptomGuidanceCardCritical" : "hsSymptomGuidanceCardReady"
  const analyzeBtnClass =
    last == null ? "" : last.severity === "critical" ? "hsAnalyzeDoneCritical" : "hsAnalyzeDone"

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>AI Symptom Checker</h2>
            <small>
              Type one or more symptoms together (e.g. fever, cough, sore throat). You get matched care steps, home remedies for comfort, and
              when to see a doctor — demo guidance only; not a diagnosis.
            </small>
          </div>
          <span className="hsPill">
            <span
              className={`hsPillDot ${
                last?.severity === "critical" ? "hsPillDotDanger" : last?.severity === "medium" ? "hsPillDotWarn" : ""
              }`}
            />
            {last ? `${last.severity} severity` : "Ready"}
          </span>
        </div>
        <div className="hsList">
          <div className="hsField">
            <label>Symptoms</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Fever, cough, sore throat and body ache for 2 days" rows={5} />
          </div>
          <button className={`hsButton hsButtonPrimary ${analyzeBtnClass}`} type="button" onClick={run}>
            Analyze with AI rules
          </button>
          <div className="hsFooterHint">Demo logic only - not a medical diagnosis. Always consult a licensed doctor.</div>
        </div>
      </div>
        <div className={`hsCard hsSymptomGuidanceCard ${guidanceCardClass}`}>
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>AI guidance</h2>
            <small>Pick English, Kannada, or Hindi — summary and lists match your choice (demo rules only).</small>
          </div>
        </div>
        {!last && <div className="hsFooterHint">Run an analysis to see structured output here.</div>}
        {last && (
          <div className="hsList">
            {last.matchedTopics.length > 0 ? (
              <div className="hsRow hsSymptomTopicsRow">
                <div className="hsRowTop">
                  <strong>Matched to your symptoms</strong>
                  <small className="hsTag hsSymptomTopicsTag">Personalized packs</small>
                </div>
                <div className="hsSymptomTopicChips" aria-label="Matched symptom topics">
                  {last.matchedTopics.map((t) => (
                    <span key={t} className="hsSymptomTopicChip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="hsRow">
              <div className="hsRowTop">
                <strong>Suggested specialty</strong>
                <small>{last.specialty}</small>
              </div>
              <small>Possible focus: {last.possibleConditions.join(" | ") || "n/a"}</small>
            </div>
            <div className="hsRow">
              <div className="hsRowTop">
                <strong>Guidance language</strong>
                <small className="hsTag">Display</small>
              </div>
              <div className="hsInputRow" style={{ flexWrap: "wrap", gap: 8 }}>
                {(
                  [
                    { code: "en" as const, label: "English" },
                    { code: "kn" as const, label: "ಕನ್ನಡ" },
                    { code: "hi" as const, label: "हिन्दी" },
                  ] as const
                ).map(({ code, label }) => (
                  <button
                    key={code}
                    type="button"
                    className={`hsButton ${guidanceLang === code ? "hsButtonPrimary" : ""}`}
                    onClick={() => setGuidanceLang(code)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {(() => {
              const block = last.byLang[guidanceLang]
              return (
                <>
                  <div className="hsRow">
                    <div className="hsRowTop">
                      <strong>Summary</strong>
                      <small>AI assistant</small>
                    </div>
                    <small>{block.message}</small>
                  </div>
                  {block.solutions.length > 0 ? (
                    <div className="hsRow hsGuidanceBlock">
                      <div className="hsRowTop">
                        <strong>What to do (solutions & care steps)</strong>
                        <small className="hsTag">Checklist</small>
                      </div>
                      <ul className="hsGuidanceList">
                        {block.solutions.map((line, i) => (
                          <li key={`sol-${i}`}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {block.homeRemedies.length > 0 ? (
                    <div className="hsRow hsGuidanceBlock">
                      <div className="hsRowTop">
                        <strong>Home remedies (comfort & recovery support)</strong>
                        <small className="hsTag">Traditional / self-care</small>
                      </div>
                      <ul className="hsGuidanceList">
                        {block.homeRemedies.map((line, i) => (
                          <li key={`hr-${i}`}>{line}</li>
                        ))}
                      </ul>
                      <small className="hsFooterHint" style={{ marginTop: 6 }}>
                        Home remedies support comfort only — they do not replace medical treatment, especially if symptoms are severe or worsening.
                      </small>
                    </div>
                  ) : null}
                  {block.followUpCare.length > 0 ? (
                    <div className="hsRow hsGuidanceBlock">
                      <div className="hsRowTop">
                        <strong>When to see a doctor / red flags</strong>
                        <small className="hsTag">Safety</small>
                      </div>
                      <ul className="hsGuidanceList">
                        {block.followUpCare.map((line, i) => (
                          <li key={`fu-${i}`}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </>
              )
            })()}
          </div>
        )}
      </div>
    </div>
  )
}

export function NearbyCareView() {
  const [focusPlaceId, setFocusPlaceId] = useState<string | null>(null)
  const [nearby, setNearby] = useState<FindCareNearbyState>(initialFindCareNearbyState)
  const [doctorPanel, setDoctorPanel] = useState<{
    loading: boolean
    doctors: CareFacilityDoctor[]
    error: string | null
  }>({ loading: false, doctors: [], error: null })

  const selectedPlace = useMemo(
    () => nearby.places.find((p) => p.id === focusPlaceId) ?? null,
    [nearby.places, focusPlaceId],
  )

  useEffect(() => {
    if (focusPlaceId && !nearby.places.some((p) => p.id === focusPlaceId)) {
      setFocusPlaceId(null)
    }
  }, [nearby.places, focusPlaceId])

  /** Doctors / clinics mapped near the selected hospital or clinic (OpenStreetMap). */
  useEffect(() => {
    if (!focusPlaceId || !selectedPlace) {
      setDoctorPanel({ loading: false, doctors: [], error: null })
      return
    }
    if (selectedPlace.tag !== "Hospital" && selectedPlace.tag !== "Clinic") {
      setDoctorPanel({ loading: false, doctors: [], error: null })
      return
    }

    const ac = new AbortController()
    setDoctorPanel({ loading: true, doctors: [], error: null })

    void fetchDoctorsNearFacility(selectedPlace.lat, selectedPlace.lng, ac.signal)
      .then((doctors) => {
        if (ac.signal.aborted) return
        setDoctorPanel({
          loading: false,
          doctors,
          error: null,
        })
      })
      .catch(() => {
        if (ac.signal.aborted) return
        setDoctorPanel({
          loading: false,
          doctors: [],
          error: "Could not load nearby practitioners. Try again later.",
        })
      })

    return () => ac.abort()
  }, [focusPlaceId, selectedPlace?.id, selectedPlace?.tag, selectedPlace?.lat, selectedPlace?.lng])

  const areaLine =
    nearby.areaLabel && nearby.userPos
      ? `Near ${nearby.areaLabel} (${nearby.userPos[0].toFixed(4)}°, ${nearby.userPos[1].toFixed(4)}°)${
          nearby.anchorKind === "map"
            ? " · pin from map"
            : nearby.anchorKind === "gps"
              ? " · GPS"
              : nearby.anchorKind === "city"
                ? " · city / place search"
                : ""
        }`
      : nearby.areaLabel
        ? `Near ${nearby.areaLabel}`
        : null

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Nearby hospitals and pharmacies</h2>
            <small>
              Set where to search from: city, Speak, GPS, or map. Places come from Nominatim; contact numbers are merged
              from raw OSM via the free Overpass API when available — verify before calling.
            </small>
            {areaLine ? <small className="hsFindCareAreaLine">{areaLine}</small> : null}
          </div>
        </div>
        <FindCareMap nearby={nearby} onNearbyChange={setNearby} focusId={focusPlaceId} />
        {nearby.anchorKind === "none" && !nearby.loading && !nearby.error ? (
          <div className="hsFooterHint" style={{ marginTop: 8 }}>
            Start by entering a <strong>city or place</strong> above, <strong>Speak</strong>,{" "}
            <strong>Use device location</strong>, or <strong>Choose on map</strong>.
          </div>
        ) : null}
        {nearby.error ? <div className="hsFooterHint" style={{ marginTop: 8 }}>{nearby.error}</div> : null}
        {!nearby.loading && nearby.locationStatus === "ready" && nearby.places.length === 0 && !nearby.error ? (
          <div className="hsFooterHint" style={{ marginTop: 8 }}>
            No mapped care locations were found in this radius. Pan the map, pick a different spot, or try device
            location — OpenStreetMap coverage varies by area.
          </div>
        ) : null}
        <div className="hsList" style={{ marginTop: 12 }}>
          {nearby.places.map((x) => (
            <div key={x.id} className="hsFindCarePlaceCard">
              <button
                type="button"
                className={`hsRow hsRowAsButton hsFindCarePlaceTap${
                  focusPlaceId === x.id ? " hsRowAsButtonActive" : ""
                }`}
                onClick={() => setFocusPlaceId(x.id)}
              >
                <div className="hsRowTop">
                  <strong>{x.title}</strong>
                  <span className="hsTag">{x.tag}</span>
                </div>
                <small>{x.meta}</small>
              </button>
              <div className="hsFindCarePhoneRow">
                {x.phone ? (
                  <>
                    <a className="hsFindCarePhoneLink" href={carePlaceTelHref(x.phone)} rel="noopener noreferrer">
                      Call · {x.phone}
                    </a>
                    <span className="hsFindCareSourcePill hsFindCareSourcePillOsm">
                      OpenStreetMap{x.phoneFromOverpass ? " · Overpass" : ""}
                    </span>
                    <span className="hsFindCarePhoneHint">Tap to dial for appointments</span>
                  </>
                ) : (
                  <span className="hsFindCarePhoneMissing">
                    No phone in OpenStreetMap — check the facility website or directory.
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {selectedPlace && (selectedPlace.tag === "Hospital" || selectedPlace.tag === "Clinic") ? (
          <div className="hsFindCareDoctorsPanel">
            <div className="hsFindCareDoctorsHead">
              <h3 className="hsFindCareDoctorsTitle">
                Doctors &amp; clinics near {selectedPlace.title}
              </h3>
              <small className="hsFindCareDoctorsSub">
                Mapped in OpenStreetMap within ~1 km (same campus listings are rare — verify department reception).
              </small>
            </div>
            {doctorPanel.loading ? (
              <p className="hsFooterHint">Loading nearby practitioners…</p>
            ) : doctorPanel.error ? (
              <p className="hsFooterHint">{doctorPanel.error}</p>
            ) : doctorPanel.doctors.length === 0 ? (
              <p className="hsFooterHint">
                No individual doctors mapped this close in OSM. Call the hospital main line above for appointments.
              </p>
            ) : (
              <ul className="hsFindCareDoctorList">
                {doctorPanel.doctors.map((d) => (
                  <li key={d.id} className="hsFindCareDoctorRow">
                    <strong>{d.name}</strong>
                    <span className="hsFindCareDoctorSpec">{d.specialization}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Emergency flow</h2>
            <small>When AI marks symptoms as critical</small>
          </div>
        </div>
        <div className="hsList">
          {[
            "Show nearest hospital with ICU status",
            "One-tap ambulance booking and live tracking",
            "SMS / push to emergency contacts",
            "Share live location with responder",
          ].map((t) => (
            <div key={t} className="hsRow">
              <strong>{t}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

type AppointmentRequestDraft = Omit<
  AppointmentRequestItem,
  "id" | "createdAt" | "status" | "bookingFeeRupees" | "paymentMethod"
>

type AppointmentRequestUpdateFields = Partial<
  Pick<
    AppointmentRequestItem,
    | "preferredAt"
    | "doctorName"
    | "specialty"
    | "hospital"
    | "mode"
    | "notes"
    | "userName"
    | "userEmail"
    | "userPhone"
  >
>

type AppointmentVisitUpdateFields = Partial<
  Pick<AppointmentItem, "at" | "doctorName" | "specialty" | "hospital" | "mode" | "token" | "queueMins">
>

export function AppointmentsView({
  profile,
  items,
  requests,
  walletBalanceRupees,
  bookingFeeRupees,
  demoUpiVpa,
  onSubmitRequest,
  onCancelRequest,
  onUpdateRequest,
  onCancelVisit,
  onUpdateVisit,
}: {
  profile: Profile
  items: AppointmentItem[]
  requests: AppointmentRequestItem[]
  walletBalanceRupees: number
  bookingFeeRupees: number
  demoUpiVpa: string
  onSubmitRequest: (
    r: AppointmentRequestDraft,
    paymentMethod: AppointmentPaymentMethod,
  ) => {
    ok: boolean
    error?: string
    newBalance?: number
    paidAmount?: number
    paymentMethod?: AppointmentPaymentMethod
  }
  onCancelRequest: (requestId: string) => { ok: boolean; error?: string }
  onUpdateRequest: (requestId: string, patch: AppointmentRequestUpdateFields) => { ok: boolean; error?: string }
  onCancelVisit: (appointmentId: string) => void
  onUpdateVisit: (appointmentId: string, patch: AppointmentVisitUpdateFields) => void
}) {
  type NearbyDoctor = {
    id: string
    doctorName: string
    specialty: string
    hospital: string
    distanceKm: number
  }

  const [nearbyDoctors, setNearbyDoctors] = useState<NearbyDoctor[]>([])
  const [loadingNearby, setLoadingNearby] = useState(false)
  const [nearbyError, setNearbyError] = useState<string | null>(null)
  const [cityQuery, setCityQuery] = useState("Bengaluru")
  const [resolvedCityLabel, setResolvedCityLabel] = useState<string | null>(null)

  const [doctorName, setDoctorName] = useState("Dr. Kumar")
  const [specialty, setSpecialty] = useState("General physician")
  const [hospital, setHospital] = useState("City Hospital OPD")
  const [mode, setMode] = useState<AppointmentItem["mode"]>("video")
  const [when, setWhen] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 16))
  const [userName, setUserName] = useState(profile.name || "User")
  const [userEmail, setUserEmail] = useState("")
  const [userPhone, setUserPhone] = useState("")
  const [userNotes, setUserNotes] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<AppointmentPaymentMethod>("wallet")
  const [bookingFeedback, setBookingFeedback] = useState<string | null>(null)
  const [paymentDoneModal, setPaymentDoneModal] = useState<{
    paid: number
    balance: number
    method: AppointmentPaymentMethod
  } | null>(null)
  const [requestEdit, setRequestEdit] = useState<AppointmentRequestItem | null>(null)
  const [visitEdit, setVisitEdit] = useState<AppointmentItem | null>(null)
  const [reqForm, setReqForm] = useState<AppointmentRequestUpdateFields>({})
  const [visitForm, setVisitForm] = useState<AppointmentVisitUpdateFields>({})

  useEffect(() => {
    if (!requestEdit) return
    setReqForm({
      preferredAt: requestEdit.preferredAt,
      doctorName: requestEdit.doctorName,
      specialty: requestEdit.specialty,
      hospital: requestEdit.hospital,
      mode: requestEdit.mode,
      notes: requestEdit.notes,
      userName: requestEdit.userName,
      userEmail: requestEdit.userEmail,
      userPhone: requestEdit.userPhone,
    })
  }, [requestEdit])

  useEffect(() => {
    if (!visitEdit) return
    setVisitForm({
      at: visitEdit.at,
      doctorName: visitEdit.doctorName,
      specialty: visitEdit.specialty,
      hospital: visitEdit.hospital,
      mode: visitEdit.mode,
      token: visitEdit.token,
      queueMins: visitEdit.queueMins,
    })
  }, [visitEdit])
  const visitsScheduled = items.filter((a) => a.status !== "cancelled")
  const visitsCancelled = items.filter((a) => a.status === "cancelled")

  function trySubmit(req: AppointmentRequestDraft) {
    setBookingFeedback(null)
    const res = onSubmitRequest(req, paymentMethod)
    if (!res.ok) {
      setBookingFeedback(res.error ?? "Could not complete booking.")
      return
    }
    setPaymentDoneModal({
      paid: res.paidAmount ?? bookingFeeRupees,
      balance: res.newBalance ?? walletBalanceRupees,
      method: res.paymentMethod ?? paymentMethod,
    })
  }

  function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
    const R = 6371
    const dLat = ((bLat - aLat) * Math.PI) / 180
    const dLng = ((bLng - aLng) * Math.PI) / 180
    const s1 = Math.sin(dLat / 2) ** 2
    const s2 = Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s1 + s2)))
  }

  function overpassUrl() {
    return import.meta.env.DEV ? "/api/overpass" : "https://overpass-api.de/api/interpreter"
  }

  function nominatimUrl(pathWithQuery: string) {
    const base = import.meta.env.DEV ? "/api/nominatim" : "https://nominatim.openstreetmap.org"
    return `${base}${pathWithQuery}`
  }

  async function loadNearbyDoctorsByCity() {
    const city = cityQuery.trim()
    if (!city) {
      setNearbyError("Please enter a city name.")
      return
    }
    setLoadingNearby(true)
    setNearbyError(null)
    setResolvedCityLabel(null)

    let lat = 0
    let lng = 0
    try {
      const geoRes = await fetch(
        nominatimUrl(`/search?format=json&limit=1&q=${encodeURIComponent(city)}`),
        { headers: { Accept: "application/json" } },
      )
      if (!geoRes.ok) throw new Error(String(geoRes.status))
      const geo = (await geoRes.json()) as Array<{ lat: string; lon: string; display_name?: string }>
      if (!Array.isArray(geo) || !geo[0]) {
        setNearbyDoctors([])
        setNearbyError("City not found. Try a more specific name like 'Mysuru, Karnataka'.")
        setLoadingNearby(false)
        return
      }
      lat = Number.parseFloat(geo[0].lat)
      lng = Number.parseFloat(geo[0].lon)
      setResolvedCityLabel(geo[0].display_name ?? city)
    } catch {
      setNearbyDoctors([])
      setNearbyError("Could not resolve city location from OpenStreetMap.")
      setLoadingNearby(false)
      return
    }

    const query = `[out:json][timeout:25];
(
  node["amenity"~"^(doctors|clinic|hospital)$"](around:9000,${lat},${lng});
  way["amenity"~"^(doctors|clinic|hospital)$"](around:9000,${lat},${lng});
);
out center tags;`

    try {
      const res = await fetch(overpassUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
      })

      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as {
        elements?: Array<{
          id: number
          lat?: number
          lon?: number
          center?: { lat: number; lon: number }
          tags?: Record<string, string>
        }>
      }

      const rows = (data.elements ?? [])
        .map((el) => {
          const tags = el.tags ?? {}
          const dLat = el.lat ?? el.center?.lat
          const dLng = el.lon ?? el.center?.lon
          if (dLat == null || dLng == null) return null

          const amenity = (tags.amenity ?? "").toLowerCase()
          const name = tags.name || tags["name:en"] || tags.operator || "Nearby doctor"
          const spec =
            tags.speciality ||
            tags.specialty ||
            tags["healthcare:speciality"] ||
            tags["healthcare:specialty"] ||
            (amenity === "hospital" ? "Hospital OPD" : amenity === "clinic" ? "Clinic" : "General physician")

          return {
            id: `near_${el.id}`,
            doctorName: amenity === "doctors" ? name : `Dr. at ${name}`,
            specialty: spec,
            hospital: name,
            distanceKm: haversineKm(lat, lng, dLat, dLng),
          } as NearbyDoctor
        })
        .filter((x): x is NearbyDoctor => Boolean(x))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 12)

      setNearbyDoctors(rows)
      if (!rows.length) {
        setNearbyError("No doctors/clinics were found in OpenStreetMap for this city area.")
      }
    } catch {
      setNearbyError("Could not load available doctors right now. Try again.")
      setNearbyDoctors([])
    } finally {
      setLoadingNearby(false)
    }
  }

  return (
    <>
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Book appointment</h2>
            <small>Token, queue ETA, reminders - backend in production</small>
          </div>
        </div>
        <div className="hsList" style={{ marginBottom: 12 }}>
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>Wallet balance</strong>
              <small>Rs.{walletBalanceRupees}</small>
            </div>
            <small>Each booking request charges Rs.{bookingFeeRupees} from this profile&apos;s wallet.</small>
          </div>
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>Payment method</strong>
            </div>
            <div className="hsInputRow" style={{ flexWrap: "wrap", gap: 12 }}>
              <label className="hsCheck">
                <input
                  type="radio"
                  name="apptPay"
                  checked={paymentMethod === "wallet"}
                  onChange={() => setPaymentMethod("wallet")}
                />
                Wallet (instant)
              </label>
              <label className="hsCheck">
                <input
                  type="radio"
                  name="apptPay"
                  checked={paymentMethod === "upi"}
                  onChange={() => setPaymentMethod("upi")}
                />
                UPI (demo)
              </label>
            </div>
            {paymentMethod === "upi" ? (
              <small>
                Pay to VPA <strong>{demoUpiVpa}</strong> in your UPI app if you use a real gateway later. In this demo the fee is still taken from
                your in-app wallet so you can test the flow without API keys.
              </small>
            ) : null}
          </div>
          {bookingFeedback ? <small className="hsWarnText">{bookingFeedback}</small> : null}
        </div>
        <div className="hsList">
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>Available doctors by city</strong>
              <small>Free OSM Overpass API</small>
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>City name</label>
                <input
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="e.g., Bengaluru"
                />
              </div>
            </div>
            <div className="hsInputRow">
              <button className="hsButton hsButtonPrimary" type="button" onClick={() => void loadNearbyDoctorsByCity()} disabled={loadingNearby}>
                {loadingNearby ? "Searching doctors in city..." : "Search doctors by city"}
              </button>
            </div>
            {resolvedCityLabel ? <small>Resolved location: {resolvedCityLabel}</small> : null}
            {nearbyError ? <small className="hsWarnText">{nearbyError}</small> : null}
            {nearbyDoctors.length ? (
              <div className="hsList" style={{ marginTop: 8 }}>
                {nearbyDoctors.map((d) => (
                  <div key={d.id} className="hsRow">
                    <div className="hsRowTop">
                      <strong>{d.doctorName}</strong>
                      <small>{d.distanceKm.toFixed(1)} km</small>
                    </div>
                    <small>{d.specialty}</small>
                    <small>{d.hospital}</small>
                    <div className="hsInputRow" style={{ marginTop: 8 }}>
                      <button
                        className="hsButton"
                        type="button"
                        onClick={() => {
                          setDoctorName(d.doctorName)
                          setSpecialty(d.specialty)
                          setHospital(d.hospital)
                          setMode("in_person")
                        }}
                      >
                        Use in form
                      </button>
                      <button
                        className="hsButton hsButtonPrimary"
                        type="button"
                        onClick={() => {
                          if (!userName.trim() || !userEmail.trim() || !userPhone.trim()) return
                          trySubmit({
                            profileId: profile.id,
                            preferredAt: new Date(when).toISOString(),
                            doctorName: d.doctorName,
                            specialty: d.specialty,
                            hospital: d.hospital,
                            mode: "in_person",
                            userName: userName.trim(),
                            userEmail: userEmail.trim(),
                            userPhone: userPhone.trim(),
                            notes: userNotes.trim() || undefined,
                          })
                        }}
                        disabled={!userName.trim() || !userEmail.trim() || !userPhone.trim()}
                      >
                        Book now (request)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="hsField">
            <label>Doctor</label>
            <input value={doctorName} onChange={(e) => setDoctorName(e.target.value)} />
          </div>
          <div className="hsField">
            <label>Specialty</label>
            <input value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
          </div>
          <div className="hsField">
            <label>Hospital / clinic</label>
            <input value={hospital} onChange={(e) => setHospital(e.target.value)} />
          </div>
          <div className="hsInputRow">
            <div className="hsField">
              <label>Mode</label>
              <select value={mode} onChange={(e) => setMode(e.target.value as AppointmentItem["mode"])}>
                <option value="in_person">In person</option>
                <option value="video">Video</option>
                <option value="chat">Chat</option>
              </select>
            </div>
            <div className="hsField">
              <label>Date and time</label>
              <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
            </div>
          </div>
          <div className="hsInputRow">
            <div className="hsField">
              <label>User full name *</label>
              <input value={userName} onChange={(e) => setUserName(e.target.value)} />
            </div>
            <div className="hsField">
              <label>User email *</label>
              <input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="name@email.com" />
            </div>
            <div className="hsField">
              <label>User phone *</label>
              <input value={userPhone} onChange={(e) => setUserPhone(e.target.value)} placeholder="+91..." />
            </div>
          </div>
          <div className="hsField">
            <label>Reason / notes (optional)</label>
            <textarea value={userNotes} onChange={(e) => setUserNotes(e.target.value)} />
          </div>
          <button
            className="hsButton hsButtonPrimary"
            type="button"
            onClick={() =>
              trySubmit({
                profileId: profile.id,
                preferredAt: new Date(when).toISOString(),
                doctorName: doctorName.trim() || "Doctor",
                specialty: specialty.trim() || "General",
                hospital: hospital.trim() || "Clinic",
                mode,
                userName: userName.trim(),
                userEmail: userEmail.trim(),
                userPhone: userPhone.trim(),
                notes: userNotes.trim() || undefined,
              })
            }
            disabled={!userName.trim() || !userEmail.trim() || !userPhone.trim()}
          >
            Submit booking request
          </button>
          <div className="hsFooterHint">Request goes to admin for approval. Appointment is created after admin confirms.</div>
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Your booking requests</h2>
            <small>Pending / confirmed by admin</small>
          </div>
        </div>
        <div className="hsList">
          {requests.map((r) => (
            <div key={r.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{r.doctorName}</strong>
                <span
                  className={`hsTag ${
                    r.status === "confirmed"
                      ? "hsBookingStatusConfirmed"
                      : r.status === "pending"
                        ? "hsBookingStatusPending"
                        : r.status === "cancelled"
                          ? "hsBookingStatusCancelled"
                          : ""
                  }`}
                >
                  {r.status === "confirmed"
                    ? "Booking Confirmed"
                    : r.status === "pending"
                      ? "Booking Pending"
                      : r.status === "cancelled"
                        ? "Cancelled"
                        : "Booking Rejected"}
                </span>
              </div>
              <small>{r.specialty} | {r.hospital}</small>
              <small>Requested: {new Date(r.preferredAt).toLocaleString()}</small>
              <small>{r.userName} | {r.userEmail} | {r.userPhone}</small>
              {r.bookingFeeRupees != null ? (
                <small>
                  Paid Rs.{r.bookingFeeRupees} via {r.paymentMethod === "upi" ? "UPI (wallet debit)" : "wallet"}
                </small>
              ) : null}
              {r.updatedAt ? <small>Last updated: {new Date(r.updatedAt).toLocaleString()}</small> : null}
              {r.cancelledAt ? <small>Cancelled: {new Date(r.cancelledAt).toLocaleString()}</small> : null}
              {r.status === "pending" ? (
                <small className="hsWarnText">Your booking is pending admin confirmation.</small>
              ) : null}
              {r.status === "confirmed" ? (
                <small className="hsBookingStatusTextConfirmed">Your booking is confirmed by admin.</small>
              ) : null}
              {r.status === "pending" ? (
                <div className="hsInputRow" style={{ marginTop: 8 }}>
                  <button className="hsButton" type="button" onClick={() => setRequestEdit(r)}>
                    Update request
                  </button>
                  <button
                    className="hsButton"
                    type="button"
                    onClick={() => {
                      if (!window.confirm("Cancel this booking request? If a fee was paid, it will be refunded to your wallet.")) return
                      const res = onCancelRequest(r.id)
                      if (!res.ok) setBookingFeedback(res.error ?? "Could not cancel.")
                      else setBookingFeedback(null)
                    }}
                  >
                    Cancel request
                  </button>
                </div>
              ) : null}
            </div>
          ))}
          {!requests.length && <div className="hsFooterHint">No requests yet.</div>}
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Upcoming visits</h2>
            <small>Update, cancel, or join when live</small>
          </div>
        </div>
        <div className="hsList">
          {visitsScheduled.map((a) => (
            <div key={a.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{a.doctorName}</strong>
                <span className="hsTag">{a.mode}</span>
              </div>
              <small>
                {a.specialty} | {a.hospital}
              </small>
              <small>
                {new Date(a.at).toLocaleString()} | Token {a.token ?? "-"} | Queue ~{a.queueMins ?? "?"} min
              </small>
              {a.updatedAt ? <small>Last updated: {new Date(a.updatedAt).toLocaleString()}</small> : null}
              <div className="hsInputRow" style={{ marginTop: 8, flexWrap: "wrap", gap: 8 }}>
                <button className="hsButton" type="button">
                  Join {a.mode === "video" ? "video" : "chat"}
                </button>
                <button className="hsButton" type="button" onClick={() => setVisitEdit(a)}>
                  Update appointment
                </button>
                <button
                  className="hsButton"
                  type="button"
                  onClick={() => {
                    if (window.confirm("Cancel this confirmed visit?")) onCancelVisit(a.id)
                  }}
                >
                  Cancel visit
                </button>
              </div>
            </div>
          ))}
          {!visitsScheduled.length && <div className="hsFooterHint">No upcoming appointments yet.</div>}
        </div>
        {visitsCancelled.length ? (
          <div className="hsList" style={{ marginTop: 12, opacity: 0.9 }}>
            <strong style={{ display: "block", marginBottom: 6, fontSize: 13 }}>Cancelled visits</strong>
            {visitsCancelled.map((a) => (
              <div key={a.id} className="hsRow">
                <div className="hsRowTop">
                  <strong>{a.doctorName}</strong>
                  <span className="hsTag hsBookingStatusCancelled">Cancelled</span>
                </div>
                <small>
                  {a.specialty} | {a.hospital}
                </small>
                <small>{new Date(a.at).toLocaleString()}</small>
                {a.cancelledAt ? <small>Cancelled on {new Date(a.cancelledAt).toLocaleString()}</small> : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>

    {paymentDoneModal ? (
      <div className="hsModalBackdrop" role="presentation" onClick={() => setPaymentDoneModal(null)}>
        <div
          className="hsModalCard"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-done-title"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 id="payment-done-title" className="hsModalTitle">
            Payment successful
          </h3>
          <p className="hsModalBody">
            Your booking fee of <strong>Rs.{paymentDoneModal.paid.toLocaleString("en-IN")}</strong> was paid via{" "}
            {paymentDoneModal.method === "upi" ? "UPI (wallet debit in this demo)" : "wallet"}.
          </p>
          <p className="hsModalBody">
            Current wallet balance: <strong>Rs.{paymentDoneModal.balance.toLocaleString("en-IN")}</strong>
          </p>
          <p className="hsModalHint">Your request is pending admin confirmation.</p>
          <div className="hsModalActions">
            <button className="hsButton hsButtonPrimary" type="button" onClick={() => setPaymentDoneModal(null)}>
              OK
            </button>
          </div>
        </div>
      </div>
    ) : null}

    {requestEdit ? (
      <div className="hsModalBackdrop" role="presentation" onClick={() => setRequestEdit(null)}>
        <div
          className="hsModalCard hsModalCardWide"
          role="dialog"
          aria-modal="true"
          aria-labelledby="req-edit-title"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 id="req-edit-title" className="hsModalTitle">
            Update booking request
          </h3>
          <div className="hsModalForm">
            <div className="hsField">
              <label>Doctor</label>
              <input
                value={reqForm.doctorName ?? ""}
                onChange={(e) => setReqForm((f) => ({ ...f, doctorName: e.target.value }))}
              />
            </div>
            <div className="hsField">
              <label>Specialty</label>
              <input
                value={reqForm.specialty ?? ""}
                onChange={(e) => setReqForm((f) => ({ ...f, specialty: e.target.value }))}
              />
            </div>
            <div className="hsField">
              <label>Hospital / clinic</label>
              <input
                value={reqForm.hospital ?? ""}
                onChange={(e) => setReqForm((f) => ({ ...f, hospital: e.target.value }))}
              />
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Mode</label>
                <select
                  value={reqForm.mode ?? "video"}
                  onChange={(e) => setReqForm((f) => ({ ...f, mode: e.target.value as AppointmentItem["mode"] }))}
                >
                  <option value="in_person">In person</option>
                  <option value="video">Video</option>
                  <option value="chat">Chat</option>
                </select>
              </div>
              <div className="hsField">
                <label>Preferred date and time</label>
                <input
                  type="datetime-local"
                  value={
                    reqForm.preferredAt
                      ? new Date(reqForm.preferredAt).toISOString().slice(0, 16)
                      : ""
                  }
                  onChange={(e) =>
                    setReqForm((f) => ({
                      ...f,
                      preferredAt: new Date(e.target.value).toISOString(),
                    }))
                  }
                />
              </div>
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Your name</label>
                <input
                  value={reqForm.userName ?? ""}
                  onChange={(e) => setReqForm((f) => ({ ...f, userName: e.target.value }))}
                />
              </div>
              <div className="hsField">
                <label>Email</label>
                <input
                  type="email"
                  value={reqForm.userEmail ?? ""}
                  onChange={(e) => setReqForm((f) => ({ ...f, userEmail: e.target.value }))}
                />
              </div>
              <div className="hsField">
                <label>Phone</label>
                <input
                  value={reqForm.userPhone ?? ""}
                  onChange={(e) => setReqForm((f) => ({ ...f, userPhone: e.target.value }))}
                />
              </div>
            </div>
            <div className="hsField">
              <label>Notes</label>
              <textarea
                value={reqForm.notes ?? ""}
                onChange={(e) => setReqForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>
          </div>
          <div className="hsModalActions">
            <button className="hsButton" type="button" onClick={() => setRequestEdit(null)}>
              Close
            </button>
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              onClick={() => {
                const res = onUpdateRequest(requestEdit.id, {
                  doctorName: reqForm.doctorName?.trim() || requestEdit.doctorName,
                  specialty: reqForm.specialty?.trim() || requestEdit.specialty,
                  hospital: reqForm.hospital?.trim() || requestEdit.hospital,
                  mode: reqForm.mode ?? requestEdit.mode,
                  preferredAt: reqForm.preferredAt ?? requestEdit.preferredAt,
                  userName: reqForm.userName?.trim() || requestEdit.userName,
                  userEmail: reqForm.userEmail?.trim() || requestEdit.userEmail,
                  userPhone: reqForm.userPhone?.trim() || requestEdit.userPhone,
                  notes: reqForm.notes?.trim() || undefined,
                })
                if (!res.ok) setBookingFeedback(res.error ?? "Update failed.")
                else {
                  setBookingFeedback(null)
                  setRequestEdit(null)
                }
              }}
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    ) : null}

    {visitEdit ? (
      <div className="hsModalBackdrop" role="presentation" onClick={() => setVisitEdit(null)}>
        <div
          className="hsModalCard hsModalCardWide"
          role="dialog"
          aria-modal="true"
          aria-labelledby="visit-edit-title"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 id="visit-edit-title" className="hsModalTitle">
            Update appointment
          </h3>
          <div className="hsModalForm">
            <div className="hsField">
              <label>Doctor</label>
              <input
                value={visitForm.doctorName ?? ""}
                onChange={(e) => setVisitForm((f) => ({ ...f, doctorName: e.target.value }))}
              />
            </div>
            <div className="hsField">
              <label>Specialty</label>
              <input
                value={visitForm.specialty ?? ""}
                onChange={(e) => setVisitForm((f) => ({ ...f, specialty: e.target.value }))}
              />
            </div>
            <div className="hsField">
              <label>Hospital / clinic</label>
              <input
                value={visitForm.hospital ?? ""}
                onChange={(e) => setVisitForm((f) => ({ ...f, hospital: e.target.value }))}
              />
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Mode</label>
                <select
                  value={visitForm.mode ?? "video"}
                  onChange={(e) => setVisitForm((f) => ({ ...f, mode: e.target.value as AppointmentItem["mode"] }))}
                >
                  <option value="in_person">In person</option>
                  <option value="video">Video</option>
                  <option value="chat">Chat</option>
                </select>
              </div>
              <div className="hsField">
                <label>Date and time</label>
                <input
                  type="datetime-local"
                  value={visitForm.at ? new Date(visitForm.at).toISOString().slice(0, 16) : ""}
                  onChange={(e) =>
                    setVisitForm((f) => ({
                      ...f,
                      at: new Date(e.target.value).toISOString(),
                    }))
                  }
                />
              </div>
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Token</label>
                <input
                  value={visitForm.token ?? ""}
                  onChange={(e) => setVisitForm((f) => ({ ...f, token: e.target.value }))}
                />
              </div>
              <div className="hsField">
                <label>Queue (minutes)</label>
                <input
                  type="number"
                  min={0}
                  value={visitForm.queueMins ?? ""}
                  onChange={(e) =>
                    setVisitForm((f) => ({
                      ...f,
                      queueMins: e.target.value === "" ? undefined : Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>
          </div>
          <div className="hsModalActions">
            <button className="hsButton" type="button" onClick={() => setVisitEdit(null)}>
              Close
            </button>
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              onClick={() => {
                onUpdateVisit(visitEdit.id, {
                  doctorName: visitForm.doctorName?.trim() || visitEdit.doctorName,
                  specialty: visitForm.specialty?.trim() || visitEdit.specialty,
                  hospital: visitForm.hospital?.trim() || visitEdit.hospital,
                  mode: visitForm.mode ?? visitEdit.mode,
                  at: visitForm.at ?? visitEdit.at,
                  token: visitForm.token?.trim() || visitEdit.token,
                  queueMins:
                    typeof visitForm.queueMins === "number" && !Number.isNaN(visitForm.queueMins)
                      ? visitForm.queueMins
                      : visitEdit.queueMins,
                })
                setVisitEdit(null)
              }}
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    ) : null}
    </>
  )
}

export function PredictionsView({
  profile,
  vitalsLatest,
  onSave,
}: {
  profile: Profile
  vitalsLatest?: { systolic: number; sugarMgDl: number }
  onSave: (summary: string, severity: "low" | "medium" | "critical") => void
}) {
  const [weight, setWeight] = useState(72)
  const [heightCm, setHeightCm] = useState(170)
  const [exercise, setExercise] = useState<"low" | "mid" | "high">("mid")
  const [smoker, setSmoker] = useState(false)

  const bmi = useMemo(() => {
    const h = heightCm / 100
    return weight / (h * h)
  }, [weight, heightCm])

  const scores = useMemo(() => {
    const age = profile.age
    const sugar = vitalsLatest?.sugarMgDl ?? 95
    const sys = vitalsLatest?.systolic ?? 120
    const diabetes = Math.min(
      100,
      Math.round(18 + (sugar - 90) * 0.35 + (age > 45 ? 12 : 0) + (profile.conditions.some((c) => /diabetes/i.test(c)) ? 22 : 0)),
    )
    const heart = Math.min(
      100,
      Math.round(15 + (sys - 118) * 0.45 + (age > 50 ? 10 : 0) + (smoker ? 18 : 0) + (bmi > 27 ? 12 : 0)),
    )
    const obesity = Math.min(100, Math.round(Math.max(0, (bmi - 22) * 4.2) + (exercise === "low" ? 14 : 0)))
    const bp = Math.min(100, Math.round(Math.max(0, (sys - 115) * 0.55 + (age > 55 ? 8 : 0))))
    return { diabetes, heart, obesity, bp }
  }, [profile, vitalsLatest, smoker, exercise, bmi])

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Smart health prediction</h2>
            <small>Rule-based demo - swap for ML models using reports and wearables</small>
          </div>
        </div>
        <div className="hsList">
          <div className="hsInputRow">
            <div className="hsField">
              <label>Weight (kg)</label>
              <input type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
            </div>
            <div className="hsField">
              <label>Height (cm)</label>
              <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
            </div>
          </div>
          <div className="hsInputRow">
            <div className="hsField">
              <label>Activity</label>
              <select value={exercise} onChange={(e) => setExercise(e.target.value as "low" | "mid" | "high")}>
                <option value="low">Low</option>
                <option value="mid">Moderate</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="hsField">
              <label>Smoking</label>
              <select value={smoker ? "yes" : "no"} onChange={(e) => setSmoker(e.target.value === "yes")}>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>
          <div className="hsFooterHint">Profile age {profile.age}y and conditions are included automatically.</div>
          <button
            className="hsButton hsButtonPrimary"
            type="button"
            onClick={() =>
              onSave(
                `Risks: diabetes ${scores.diabetes}%, heart ${scores.heart}%, obesity trend ${scores.obesity}%, BP stress ${scores.bp}%`,
                scores.heart >= 70 || scores.diabetes >= 75 ? "medium" : "low",
              )
            }
          >
            Save snapshot to timeline
          </button>
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Risk meters</h2>
            <small>Higher means more attention (demo scoring)</small>
          </div>
        </div>
        <div className="hsList">
          {(
            [
              ["Diabetes risk", scores.diabetes],
              ["Heart disease risk", scores.heart],
              ["Obesity / lifestyle", scores.obesity],
              ["BP strain index", scores.bp],
            ] as const
          ).map(([label, v]) => (
            <div key={label} className="hsRow">
              <div className="hsRowTop">
                <strong>{label}</strong>
                <small>{v}%</small>
              </div>
              <div className="hsMeter">
                <div className="hsMeterFill" style={{ width: `${v}%` }} />
              </div>
            </div>
          ))}
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>BMI</strong>
              <small>{bmi.toFixed(1)}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function InsuranceView({
  items,
  onAdd,
}: {
  items: ExpenseItem[]
  onAdd: (e: Omit<ExpenseItem, "id">) => void
}) {
  const [amount, setAmount] = useState(500)
  const [category, setCategory] = useState<ExpenseItem["category"]>("medicine")
  const [note, setNote] = useState("Pharmacy bill")
  const [claim, setClaim] = useState(false)

  const monthTotal = useMemo(() => {
    const now = new Date()
    return items
      .filter((x) => {
        const d = new Date(x.at)
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      })
      .reduce((s, x) => s + x.amount, 0)
  }, [items])

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Health expenses</h2>
            <small>Claims vault and monthly analytics</small>
          </div>
          <span className="hsPill">
            <span className="hsPillDot" />
            This month: <strong style={{ color: "var(--text-h)" }}>Rs.{monthTotal}</strong>
          </span>
        </div>
        <div className="hsList">
          <div className="hsInputRow">
            <div className="hsField">
              <label>Amount (Rs.)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
            </div>
            <div className="hsField">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseItem["category"])}>
                <option value="medicine">Medicine</option>
                <option value="lab">Lab</option>
                <option value="consult">Consult</option>
                <option value="hospital">Hospital</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="hsField">
            <label>Note</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <label className="hsCheck">
            <input type="checkbox" checked={claim} onChange={(e) => setClaim(e.target.checked)} />
            Claim pending with insurer
          </label>
          <button
            className="hsButton hsButtonPrimary"
            type="button"
            onClick={() =>
              onAdd({
                at: new Date().toISOString(),
                amount,
                category,
                note: note.trim() || "Expense",
                claimPending: claim,
              })
            }
          >
            Log expense
          </button>
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Recent spending</h2>
            <small>Export to CSV in production</small>
          </div>
        </div>
        <div className="hsList">
          {items.map((e) => (
            <div key={e.id} className="hsRow">
              <div className="hsRowTop">
                <strong>Rs.{e.amount}</strong>
                <small>{e.category}</small>
              </div>
              <small>{e.note}</small>
              <small>{new Date(e.at).toLocaleString()}</small>
              {e.claimPending && <small className="hsWarnText">Claim pending</small>}
            </div>
          ))}
          {!items.length && <div className="hsFooterHint">No expenses logged.</div>}
        </div>
      </div>
    </div>
  )
}

export function AdminPanel({
  userCount,
  profiles,
  timeline,
  loginHistory,
  appointmentRequests,
  walletBalanceByProfile,
  walletTransactions,
  onConfirmRequest,
  onLogout,
}: {
  userCount: number
  profiles: Profile[]
  timeline: Record<string, TimelineEvent[]>
  loginHistory: Record<string, LoginHistoryItem[]>
  appointmentRequests: Record<string, AppointmentRequestItem[]>
  walletBalanceByProfile: Record<string, number>
  walletTransactions: Record<string, WalletTransactionItem[]>
  onConfirmRequest: (profileId: string, requestId: string) => void
  onLogout: () => void
}) {
  const medicalSummary = profiles
    .map((p) => ({ id: p.id, name: p.name, conditions: p.conditions, relation: p.relation, age: p.age }))
    .sort((a, b) => a.name.localeCompare(b.name))

  const allLogins = Object.values(loginHistory)
    .flat()
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 80)

  const allIssues = Object.entries(timeline)
    .flatMap(([profileId, items]) =>
      items
        .filter((ev) => ev.type === "symptom_check" || ev.type === "report_upload" || ev.type === "emergency")
        .map((ev) => ({ profileId, ...ev })),
    )
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 80)

  const profileName = (id: string) => profiles.find((p) => p.id === id)?.name ?? id
  const pendingRequests = Object.entries(appointmentRequests)
    .flatMap(([profileId, items]) => items.map((x) => ({ profileId, ...x })))
    .filter((x) => x.status === "pending")
    .sort((a, b) => new Date(a.preferredAt).getTime() - new Date(b.preferredAt).getTime())
    .slice(0, 120)

  const allWalletTx = Object.entries(walletTransactions)
    .flatMap(([profileId, items]) => items.map((t) => ({ profileId, ...t })))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 150)

  const billsPaidByUsers = allWalletTx.filter((t) => t.deltaRupees < 0)
  const totalMoneyFromUsers = billsPaidByUsers.reduce((sum, t) => sum + Math.abs(t.deltaRupees), 0)

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle hsAdminHeaderBrand">
            <span className="hsAdminPageLogo" aria-hidden>
              <IconAdminShield size={30} />
            </span>
            <div className="hsAdminHeaderTexts">
              <h2>Admin console</h2>
              <small>User details, login history, and medical problems</small>
            </div>
          </div>
          <button className="hsButton" type="button" onClick={onLogout}>
            Logout admin
          </button>
        </div>
        <div className="hsKpiRow">
          <div className="hsKpi">
            <span>Active profiles</span>
            <strong>{userCount}</strong>
          </div>
          <div className="hsKpi">
            <span>Emergency events</span>
            <strong>{allIssues.filter((x) => x.type === "emergency").length}</strong>
          </div>
          <div className="hsKpi">
            <span>Symptom/report issues</span>
            <strong>{allIssues.length}</strong>
          </div>
          <div className="hsKpi">
            <span>Login records</span>
            <strong>{allLogins.length}</strong>
          </div>
          <div className="hsKpi">
            <span>Pending bookings</span>
            <strong>{pendingRequests.length}</strong>
          </div>
          <div className="hsKpi hsKpiMoney">
            <span>Money from users</span>
            <strong>Rs.{totalMoneyFromUsers.toLocaleString("en-IN")}</strong>
          </div>
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Pending appointment requests</h2>
            <small>Confirm to create appointment and send email</small>
          </div>
        </div>
        <div className="hsList">
          {pendingRequests.map((r) => (
            <div key={r.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{profileName(r.profileId)} • {r.doctorName}</strong>
                <small>{new Date(r.preferredAt).toLocaleString()}</small>
              </div>
              <small>{r.specialty} | {r.hospital} | {r.mode}</small>
              <small>{r.userName} | {r.userEmail} | {r.userPhone}</small>
              {r.bookingFeeRupees != null ? (
                <small>
                  Booking payment: Rs.{r.bookingFeeRupees} ({r.paymentMethod === "upi" ? "UPI (wallet debit)" : "wallet"})
                </small>
              ) : null}
              {r.notes ? <small>Notes: {r.notes}</small> : null}
              <div className="hsInputRow" style={{ marginTop: 8 }}>
                <button
                  className="hsButton hsButtonPrimary"
                  type="button"
                  onClick={() => onConfirmRequest(r.profileId, r.id)}
                >
                  Confirm
                </button>
              </div>
            </div>
          ))}
          {!pendingRequests.length && <div className="hsFooterHint">No pending appointment requests.</div>}
        </div>
      </div>
      <div className="hsCard hsAdminWalletCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle hsAdminBillsHeader">
            <span className="hsAdminBillsIconWrap" aria-hidden>
              <IconReceiptPaid size={26} title="Bills paid" />
            </span>
            <div>
              <h2>Bills paid by users</h2>
              <small>Wallet money sent from patients (booking fees & debits)</small>
            </div>
          </div>
          <span className="hsTag hsAdminBillsTotalTag">
            Total Rs.{totalMoneyFromUsers.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="hsList">
          {billsPaidByUsers.map((t) => (
            <div key={t.id} className="hsRow hsAdminBillRow">
              <div className="hsRowTop">
                <strong>{profileName(t.profileId)}</strong>
                <span className="hsAdminBillAmount">−Rs.{Math.abs(t.deltaRupees).toLocaleString("en-IN")}</span>
              </div>
              <small>{new Date(t.at).toLocaleString()}</small>
              <small>
                {t.kind === "appointment_booking" ? "Booking payment" : "Debit"} · {t.paymentMethod === "upi" ? "UPI" : "Wallet"}
              </small>
              <small>{t.description}</small>
              {t.appointmentRequestId ? <small className="hsMutedMono">Ref: {t.appointmentRequestId}</small> : null}
            </div>
          ))}
          {!billsPaidByUsers.length && (
            <div className="hsFooterHint">No paid bills yet — payments appear when users book appointments from the wallet.</div>
          )}
        </div>

        <div className="hsAdminWalletDivider" />

        <div className="hsCardHeader" style={{ marginBottom: 8 }}>
          <div className="hsCardHeaderTitle hsAdminBillsHeader">
            <span className="hsAdminWalletIconWrap" aria-hidden>
              <IconWallet size={22} title="Wallet" />
            </span>
            <div>
              <h2>Wallet balances</h2>
              <small>Current in-app balance per family profile</small>
            </div>
          </div>
        </div>
        <div className="hsList">
          {profiles.map((p) => (
            <div key={p.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{p.name}</strong>
                <small>Rs.{(walletBalanceByProfile[p.id] ?? 0).toLocaleString("en-IN")}</small>
              </div>
              <small>Available in wallet</small>
            </div>
          ))}
        </div>

        <div className="hsAdminWalletDivider" />

        <div className="hsCardHeader" style={{ marginBottom: 8 }}>
          <div className="hsCardHeaderTitle">
            <h2>All wallet movements</h2>
            <small>Includes refunds when users cancel pending bookings</small>
          </div>
        </div>
        <div className="hsList">
          <div className="hsRow">
            <div className="hsRowTop">
              <strong>Ledger</strong>
              <small>{allWalletTx.length ? `Latest ${allWalletTx.length}` : "None"}</small>
            </div>
          </div>
          {allWalletTx.map((t) => (
            <div key={t.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{profileName(t.profileId)}</strong>
                <small>{new Date(t.at).toLocaleString()}</small>
              </div>
              <small>
                {t.deltaRupees >= 0 ? "+" : ""}
                Rs.{t.deltaRupees.toLocaleString("en-IN")} → balance Rs.{t.balanceAfter.toLocaleString("en-IN")} ·{" "}
                {t.kind === "appointment_refund" ? "Refund" : "Booking"} · {t.paymentMethod}
              </small>
              <small>{t.description}</small>
              {t.appointmentRequestId ? <small>Request: {t.appointmentRequestId}</small> : null}
            </div>
          ))}
          {!allWalletTx.length && <div className="hsFooterHint">No wallet transactions yet.</div>}
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Users & medical problems</h2>
          </div>
        </div>
        <div className="hsList">
          {medicalSummary.map((u) => (
            <div key={u.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{u.name}</strong>
                <small>
                  {u.relation} • {u.age}y
                </small>
              </div>
              <small>{u.conditions.length ? u.conditions.join(" | ") : "No chronic condition recorded"}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Login history</h2>
            <small>Most recent app opens and profile switches</small>
          </div>
        </div>
        <div className="hsList">
          {allLogins.map((x) => (
            <div key={x.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{profileName(x.profileId)}</strong>
                <small>{new Date(x.at).toLocaleString()}</small>
              </div>
              <small>
                {x.method === "app_open" ? "App open" : "Profile switch"} • Device: {x.device}
              </small>
            </div>
          ))}
          {!allLogins.length && <div className="hsFooterHint">No login history available yet.</div>}
        </div>
      </div>
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle">
            <h2>Medical problem history</h2>
            <small>Symptoms, abnormal reports, and emergencies</small>
          </div>
        </div>
        <div className="hsList">
          {allIssues.map((x) => (
            <div key={x.id} className="hsRow">
              <div className="hsRowTop">
                <strong>{profileName(x.profileId)}</strong>
                <small>{new Date(x.at).toLocaleString()}</small>
              </div>
              <small>
                {x.title} • {x.type.replace("_", " ")}
              </small>
              {x.summary ? <small>{x.summary}</small> : null}
            </div>
          ))}
          {!allIssues.length && <div className="hsFooterHint">No medical problems logged yet.</div>}
        </div>
      </div>
    </div>
  )
}

export function AdminLoginView({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const demoPassword = import.meta.env.VITE_ADMIN_DEMO_PASSWORD?.trim() || "admin123"

  function allowedAdminEmails(): Set<string> {
    const base = [
      "admin@medisphereai.com",
      "admin@healthsphere.com",
      "medisphereh@gmail.com",
    ]
    const extra =
      import.meta.env.VITE_ADMIN_EXTRA_EMAILS?.split(/[,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean) ?? []
    return new Set([...base, ...extra])
  }

  function submit() {
    const em = email.trim().toLowerCase()
    const pwd = password.trim()
    const ok = pwd === demoPassword && allowedAdminEmails().has(em)
    if (!ok) {
      setError(
        `Wrong email or password. Use "${demoPassword}" (exactly, no spaces). Try admin@medisphereai.com or medisphereh@gmail.com.`,
      )
      return
    }
    setError("")
    onLoginSuccess()
  }

  return (
    <div className="hsGrid">
      <div className="hsCard">
        <div className="hsCardHeader">
          <div className="hsCardHeaderTitle hsAdminHeaderBrand">
            <span className="hsAdminPageLogo hsAdminPageLogoLarge" aria-hidden>
              <IconAdminShield size={34} />
            </span>
            <div className="hsAdminHeaderTexts">
              <h2>Admin Login</h2>
              <small>Private access for appointment confirmations</small>
            </div>
          </div>
        </div>
        <div className="hsList">
          <form
            style={{ display: "grid", gap: 12 }}
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <div className="hsField">
              <label>Admin email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@medisphereai.com"
                autoComplete="username"
              />
            </div>
            <div className="hsField">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={demoPassword}
                autoComplete="current-password"
              />
            </div>
            {error ? <div className="hsWarnText">{error}</div> : null}
            <button className="hsButton hsButtonPrimary" type="submit">
              Login as Admin
            </button>
          </form>
          <div className="hsFooterHint">
            <strong>Demo password:</strong> {demoPassword} — use with{" "}
            <strong>admin@medisphereai.com</strong>, <strong>admin@healthsphere.com</strong>, or{" "}
            <strong>medisphereh@gmail.com</strong>. Override password via <code className="hsInlineCode">VITE_ADMIN_DEMO_PASSWORD</code> in{" "}
            <code className="hsInlineCode">.env</code>.
          </div>
        </div>
      </div>
    </div>
  )
}

const ONBOARD_KEY = "medisphere.onboard.v1"
const ONBOARD_KEY_LEGACY = "healthsphere.onboard.v1"

export function loadOnboardingDone(): boolean {
  try {
    let raw = localStorage.getItem(ONBOARD_KEY)
    if (!raw) raw = localStorage.getItem(ONBOARD_KEY_LEGACY)
    if (!raw) return false
    const j = JSON.parse(raw) as { done?: boolean }
    const done = Boolean(j.done)
    if (done && localStorage.getItem(ONBOARD_KEY_LEGACY) && !localStorage.getItem(ONBOARD_KEY)) {
      localStorage.setItem(ONBOARD_KEY, raw)
      localStorage.removeItem(ONBOARD_KEY_LEGACY)
    }
    return done
  } catch {
    return false
  }
}

export function saveOnboardingDone(name: string) {
  localStorage.setItem(ONBOARD_KEY, JSON.stringify({ done: true, name }))
  localStorage.removeItem(ONBOARD_KEY_LEGACY)
}

export function OnboardingWizard({ onClose }: { onClose: (displayName: string) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")
  const [age, setAge] = useState("21")
  const [gender, setGender] = useState<Profile["gender"]>("other")
  const [history, setHistory] = useState("")
  const [focus, setFocus] = useState<string[]>(["symptom", "emergency", "reports"])

  const steps = ["Welcome", "Profile", "History", "Services", "Done"]

  function toggle(tag: string) {
    setFocus((f) => (f.includes(tag) ? f.filter((x) => x !== tag) : [...f, tag]))
  }

  return (
    <div className="hsObOverlay" role="dialog" aria-modal="true" aria-labelledby="obTitle">
      <div className="hsObCard">
        <div className="hsObTop">
          <div>
            <h2 id="obTitle">Medisphere AI</h2>
            <p className="hsObSub">Your personal healthcare ecosystem - setup in {steps.length} quick steps</p>
          </div>
          <span className="hsTag">
            Step {step + 1}/{steps.length}
          </span>
        </div>
        {step === 0 && (
          <div className="hsObBody">
            <p>
              Combine symptom AI, reports, medicines, emergency SOS, diet, appointments, insurance, and family care in one calm
              dashboard.
            </p>
            <ul className="hsObList">
              <li>Voice in English or Kannada for hands-free help</li>
              <li>Critical symptoms trigger hospital and ambulance shortcuts</li>
              <li>Everything lands in your health timeline</li>
            </ul>
          </div>
        )}
        {step === 1 && (
          <div className="hsObBody hsList">
            <div className="hsField">
              <label>Preferred name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="How should we greet you?" />
            </div>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Age</label>
                <input value={age} onChange={(e) => setAge(e.target.value)} />
              </div>
              <div className="hsField">
                <label>Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as Profile["gender"])}>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="hsObBody">
            <div className="hsField">
              <label>Medical history / allergies (optional)</label>
              <textarea value={history} onChange={(e) => setHistory(e.target.value)} rows={4} placeholder="e.g., Seasonal allergy" />
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="hsObBody">
            <p className="hsFooterHint">Pick what you want front-and-center (you can change anytime).</p>
            <div className="hsChipRow">
              {[
                ["symptom", "AI Symptom"],
                ["emergency", "Emergency"],
                ["reports", "Reports"],
                ["diet", "Diet and fitness"],
                ["appointments", "Appointments"],
                ["insurance", "Insurance"],
              ].map(([id, label]) => (
                <button key={id} type="button" className={`hsChip ${focus.includes(id) ? "hsChipOn" : ""}`} onClick={() => toggle(id)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="hsObBody">
            <p>All set{name ? `, ${name}` : ""}. Your dashboard is ready - data saves locally in this demo.</p>
          </div>
        )}
        <div className="hsObActions">
          {step > 0 && (
            <button className="hsButton" type="button" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          )}
          {step < 4 && (
            <button className="hsButton hsButtonPrimary" type="button" onClick={() => setStep((s) => s + 1)}>
              Continue
            </button>
          )}
          {step === 4 && (
            <button
              className="hsButton hsButtonPrimary"
              type="button"
              onClick={() => {
                saveOnboardingDone(name.trim() || "there")
                onClose(name.trim() || "there")
              }}
            >
              Enter dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function VoiceAssistantFab({ onSymptomPhrase }: { onSymptomPhrase: (text: string) => void }) {
  type SpeechRecInstance = {
    lang: string
    continuous: boolean
    interimResults: boolean
    onresult: ((ev: SpeechEvent) => void) | null
    onerror: (() => void) | null
    onend: (() => void) | null
    start: () => void
  }
  type SpeechEvent = { results: ArrayLike<{ 0: { transcript: string } }> }

  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState<"en-IN" | "kn-IN" | "hi-IN">("en-IN")
  const [listening, setListening] = useState(false)
  const [last, setLast] = useState("")

  function speak(text: string, l: string) {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = l
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
  }

  function startListen() {
    const w = window as unknown as {
      webkitSpeechRecognition?: new () => SpeechRecInstance
      SpeechRecognition?: new () => SpeechRecInstance
    }
    const SR = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!SR) {
      setLast("Speech recognition not supported in this browser.")
      return
    }
    const rec = new SR()
    rec.lang = lang
    rec.continuous = false
    rec.interimResults = false
    rec.onresult = (ev: SpeechEvent) => {
      const t = ev.results[0][0].transcript
      setLast(t)
      const r = analyzeSymptoms(t)
      const outLang: SymptomLanguage = lang.startsWith("kn") ? "kn" : lang.startsWith("hi") ? "hi" : "en"
      const reply = r.byLang[outLang].message
      speak(reply, lang)
      onSymptomPhrase(t)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    rec.start()
    setListening(true)
  }

  return (
    <>
      <button type="button" className="hsFab" aria-label="Voice health assistant" onClick={() => setOpen(true)}>
        <span className="hsFabIcon" aria-hidden="true" />
      </button>
      {open && (
        <div className="hsVoiceOverlay" role="dialog" aria-modal="true">
          <div className="hsVoiceCard">
            <div className="hsVoiceHead">
              <strong>Voice AI (English / Kannada / Hindi)</strong>
              <button type="button" className="hsButton" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <p className="hsFooterHint">Speak symptoms like: I have fever and headache. We analyze and reply with text-to-speech.</p>
            <div className="hsInputRow">
              <div className="hsField">
                <label>Recognition language</label>
                <select value={lang} onChange={(e) => setLang(e.target.value as "en-IN" | "kn-IN" | "hi-IN")}>
                  <option value="en-IN">English (India)</option>
                  <option value="kn-IN">Kannada (kn-IN)</option>
                  <option value="hi-IN">Hindi (hi-IN)</option>
                </select>
              </div>
              <div className="hsField">
                <label aria-hidden="true">&nbsp;</label>
                <button className="hsButton hsButtonPrimary" type="button" onClick={startListen} disabled={listening}>
                  {listening ? "Listening..." : "Start speaking"}
                </button>
              </div>
            </div>
            {last && (
              <div className="hsRow">
                <small>Heard: {last}</small>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
