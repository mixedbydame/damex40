import { ISLAND_COUNTRIES } from "@/lib/hispaniola";

export function IslandMap({ compact = false }: { compact?: boolean }) {
  return <svg viewBox="0 0 640 290" role="img" aria-label="Entire island of Hispaniola: Haiti and Dominican Republic" className="island-chart size-full">
    <rect width="640" height="290" className="chart-sea" />
    {[60,120,180,240].map(y => <path key={y} d={`M0 ${y}H640`} className="chart-grid" />)}
    {[80,160,240,320,400,480,560].map(x => <path key={x} d={`M${x} 0V290`} className="chart-grid" />)}
    {ISLAND_COUNTRIES.map(country => <path key={country.name} d={country.path} className={country.name === "Haiti" ? "chart-haiti" : "chart-dr"} />)}
    <text x="207" y="138" className="chart-label" textAnchor="middle">HAITI</text>
    <text x="435" y="133" className="chart-label" textAnchor="middle">DOMINICAN</text>
    <text x="435" y="151" className="chart-label" textAnchor="middle">REPUBLIC</text>
    <circle cx="537" cy="86" r="5" className="chart-pin" />
    {!compact && <><text x="526" y="68" className="chart-place" textAnchor="end">Playa Rincón</text><text x="387" y="195" className="chart-place">Santo Domingo</text><circle cx="390" cy="183" r="3" className="chart-pin" /><text x="231" y="187" className="chart-place">Port-au-Prince</text></>}
    <text x="320" y="262" textAnchor="middle" className="chart-title">HISPANIOLA</text>
    <path d="M594 28V67M579 48H609M594 28L589 39H599Z" className="chart-compass" />
    <text x="594" y="21" textAnchor="middle" className="chart-place">N</text>
  </svg>;
}