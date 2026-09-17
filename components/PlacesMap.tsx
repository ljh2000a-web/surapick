"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Place } from "@/app/api/places/route";

type Loc = { lat: number; lon: number };

export default function PlacesMap({ center, places, selected, onSelect }: { center: Loc; places: Place[]; selected: string | null; onSelect: (id: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<Record<string, L.Marker>>({});

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { zoomControl: false, attributionControl: true }).setView([center.lat, center.lon], 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map.current);
    L.marker([center.lat, center.lon], { icon: L.divIcon({ className: "", html: '<div style="width:14px;height:14px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 2px #2563eb55"></div>', iconSize: [14, 14], iconAnchor: [7, 7] }) }).addTo(map.current);
    return () => { map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current; if (!m) return;
    Object.values(markers.current).forEach((mk) => mk.remove());
    markers.current = {};
    const bounds = L.latLngBounds([[center.lat, center.lon]]);
    places.forEach((p, i) => {
      const mk = L.marker([p.lat, p.lon], { icon: pin(i + 1, p.id === selected) }).addTo(m);
      mk.on("click", () => onSelect(p.id));
      markers.current[p.id] = mk;
      bounds.extend([p.lat, p.lon]);
    });
    if (places.length) m.fitBounds(bounds.pad(0.2), { maxZoom: 16 });
  }, [places, selected, center, onSelect]);

  return <div ref={el} className="h-56 rounded-xl overflow-hidden border border-border" />;
}

function pin(n: number, active: boolean) {
  const bg = active ? "#8b2c2c" : "#fff";
  const fg = active ? "#fff" : "#8b2c2c";
  return L.divIcon({
    className: "",
    html: `<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${bg};border:2px solid #8b2c2c;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.3)"><span style="transform:rotate(45deg);font-size:12px;font-weight:700;color:${fg}">${n}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
  });
}
