interface ServiceNode {
  label: string
  x: number
  y: number
}

const services: ServiceNode[] = [
  { label: 'Auth', x: 112, y: 84 },
  { label: 'Users', x: 112, y: 276 },
  { label: 'Recharge', x: 320, y: 48 },
  { label: 'Payments', x: 528, y: 84 },
  { label: 'Notify', x: 528, y: 276 },
  { label: 'Plans', x: 320, y: 312 },
]

const MONO = "'JetBrains Mono Variable', ui-monospace, monospace"

export default function MicroservicesArt() {
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true" className="block aspect-video w-full">
      <defs>
        <linearGradient id="ms-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0a0b0e" />
          <stop offset="100%" stopColor="#14161c" />
        </linearGradient>
        <radialGradient id="ms-glow" cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="360" fill="url(#ms-bg)" />
      <circle cx="320" cy="180" r="180" fill="url(#ms-glow)" />

      <text x="18" y="26" fill="#8a909e" fontSize="10" fontFamily={MONO}>
        Eureka · Config Server · PostgreSQL per service
      </text>

      {services.map((service) => (
        <line
          key={`line-${service.label}`}
          x1="320"
          y1="180"
          x2={service.x}
          y2={service.y}
          stroke="#d4d8e2"
          strokeOpacity="0.32"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
      ))}

      {services.map((service) => (
        <g key={service.label}>
          <rect
            x={service.x - 54}
            y={service.y - 19}
            width="108"
            height="38"
            rx="12"
            fill="#1a1c24"
          />
          <text
            x={service.x}
            y={service.y + 4}
            textAnchor="middle"
            fill="#f5f6f8"
            fontSize="13"
            fontFamily={MONO}
          >
            {service.label}
          </text>
        </g>
      ))}

      <circle
        cx="320"
        cy="180"
        r="48"
        fill="#ffffff"
        fillOpacity="0.1"
        className="motion-safe:animate-pulse"
      />
      <circle cx="320" cy="180" r="35" fill="#ffffff" />
      <text x="320" y="177" textAnchor="middle" fill="#0a0b0e" fontSize="11" fontWeight="700" fontFamily={MONO}>
        API
      </text>
      <text x="320" y="191" textAnchor="middle" fill="#0a0b0e" fontSize="11" fontWeight="700" fontFamily={MONO}>
        Gateway
      </text>
    </svg>
  )
}
