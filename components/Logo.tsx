import { useId } from "react"

const VIOLET_CARD_PATH =
  "M 158 130 L 278 130 C 288.4 130, 291.6 108, 307 108 L 385 108 C 400.4 108, 403.6 130, 414 130 L 418 130 Q 438 130 438 150 L 438 314 Q 438 334 418 334 L 158 334 Q 138 334 138 314 L 138 150 Q 138 130 158 130 Z"

const BLUE_CARD_PATH =
  "M 126 164 L 130 164 C 140.4 164, 143.6 142, 159 142 L 237 142 C 252.4 142, 255.6 164, 266 164 L 386 164 Q 406 164 406 184 L 406 348 Q 406 368 386 368 L 126 368 Q 106 368 106 348 L 106 184 Q 106 164 126 164 Z"

const Logo = () => {
  const uid = useId().replace(/:/g, "")
  const id = (name: string) => `${uid}-${name}`

  return (
    <svg
      width="80"
      height="67"
      viewBox="62 96 392 326"
      fill="none"
      xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient
          id={id("grad-violet")}
          x1="138"
          y1="108"
          x2="438"
          y2="334"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A45CFF" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>

        <linearGradient
          id={id("grad-blue")}
          x1="106"
          y1="142"
          x2="406"
          y2="368"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5E9BFF" />
          <stop offset="100%" stopColor="#3B76F6" />
        </linearGradient>

        <linearGradient
          id={id("grad-front")}
          x1="74"
          y1="198"
          x2="374"
          y2="402"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1FE6DA" />
          <stop offset="52%" stopColor="#2CDDA9" />
          <stop offset="100%" stopColor="#3DD684" />
        </linearGradient>

        <linearGradient
          id={id("grad-header")}
          x1="74"
          y1="198"
          x2="74"
          y2="236"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.22" />
        </linearGradient>

        <linearGradient
          id={id("grad-front-rim")}
          x1="74"
          y1="198"
          x2="374"
          y2="402"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
        </linearGradient>

        <linearGradient
          id={id("grad-coral")}
          x1="99"
          y1="255"
          x2="128"
          y2="284"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8396" />
          <stop offset="100%" stopColor="#FB5E76" />
        </linearGradient>

        <linearGradient
          id={id("grad-amber")}
          x1="99"
          y1="304.5"
          x2="128"
          y2="333.5"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE045" />
          <stop offset="100%" stopColor="#F5B80E" />
        </linearGradient>

        <linearGradient
          id={id("grad-badge-violet")}
          x1="99"
          y1="354"
          x2="128"
          y2="383"
          gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C074FF" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>

        <clipPath id={id("clip-front")}>
          <rect x="74" y="198" width="300" height="204" rx="20" />
        </clipPath>

        <filter
          id={id("shadow-violet")}
          x="112"
          y="92"
          width="352"
          height="276"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="bg" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="alpha"
          />
          <feOffset dx="0" dy="8" />
          <feGaussianBlur stdDeviation="9" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.02 0 0 0 0 0.05 0 0 0 0 0.12 0 0 0 0.34 0"
          />
          <feBlend mode="normal" in2="bg" result="shadow" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="shadow"
            result="shape"
          />
        </filter>

        <filter
          id={id("shadow-blue")}
          x="80"
          y="126"
          width="352"
          height="276"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="bg" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="alpha"
          />
          <feOffset dx="4" dy="8" />
          <feGaussianBlur stdDeviation="9" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.04 0 0 0 0 0.05 0 0 0 0 0.18 0 0 0 0.3 0"
          />
          <feBlend mode="normal" in2="bg" result="shadow" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="shadow"
            result="shape"
          />
        </filter>

        <filter
          id={id("shadow-front")}
          x="48"
          y="180"
          width="356"
          height="256"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB">
          <feFlood floodOpacity="0" result="bg" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="alpha"
          />
          <feOffset dx="6" dy="8" />
          <feGaussianBlur stdDeviation="10" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.02 0 0 0 0 0.12 0 0 0 0 0.22 0 0 0 0.28 0"
          />
          <feBlend mode="normal" in2="bg" result="shadow" />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="shadow"
            result="shape"
          />
        </filter>
      </defs>

      <g filter={`url(#${id("shadow-violet")})`}>
        <path d={VIOLET_CARD_PATH} fill={`url(#${id("grad-violet")})`} />
        <path
          d={VIOLET_CARD_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2"
        />
      </g>

      <g filter={`url(#${id("shadow-blue")})`}>
        <path d={BLUE_CARD_PATH} fill={`url(#${id("grad-blue")})`} />
        <path
          d={BLUE_CARD_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="2"
        />
      </g>

      <g filter={`url(#${id("shadow-front")})`}>
        <rect
          x="74"
          y="198"
          width="300"
          height="204"
          rx="20"
          fill={`url(#${id("grad-front")})`}
        />

        <g clipPath={`url(#${id("clip-front")})`}>
          <rect
            x="74"
            y="198"
            width="300"
            height="38"
            fill={`url(#${id("grad-header")})`}
          />
          <line
            x1="74"
            y1="236"
            x2="374"
            y2="236"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.2"
          />
        </g>

        <rect
          x="74.75"
          y="198.75"
          width="298.5"
          height="202.5"
          rx="19.25"
          fill="none"
          stroke={`url(#${id("grad-front-rim")})`}
          strokeWidth="1.5"
        />

        <circle cx="101" cy="217" r="6.5" fill="rgba(255,255,255,0.94)" />
        <circle cx="122" cy="217" r="6.5" fill="rgba(255,255,255,0.94)" />
        <circle cx="143" cy="217" r="6.5" fill="rgba(255,255,255,0.94)" />

        <rect
          x="99"
          y="255"
          width="29"
          height="29"
          rx="8.5"
          fill={`url(#${id("grad-coral")})`}
        />
        <rect
          x="145"
          y="258"
          width="201"
          height="23"
          rx="11.5"
          fill="#FFFFFF"
        />

        <rect
          x="99"
          y="304.5"
          width="29"
          height="29"
          rx="8.5"
          fill={`url(#${id("grad-amber")})`}
        />
        <rect
          x="145"
          y="307.5"
          width="124"
          height="23"
          rx="11.5"
          fill="#FFFFFF"
        />

        <rect
          x="99"
          y="354"
          width="29"
          height="29"
          rx="8.5"
          fill={`url(#${id("grad-badge-violet")})`}
        />
        <rect
          x="145"
          y="357"
          width="164"
          height="23"
          rx="11.5"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  )
}

export default Logo
