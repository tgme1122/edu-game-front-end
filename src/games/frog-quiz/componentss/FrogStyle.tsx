import React from "react";

type FrogSvgProps = {
  className?: string;
  title?: string;
};

export default function FrogSvg({
  className,
  title = "Frog mascot",
}: FrogSvgProps) {
  const titleId = React.useId();

  return (
    <svg
      className={className}
      viewBox="0 0 320 320"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby={titleId}
      fill="none"
    >
      <title id={titleId}>{title}</title>

      <defs>
        <linearGradient id="frogBody" x1="70" y1="60" x2="250" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8BEA6A" />
          <stop offset="0.55" stopColor="#57C84D" />
          <stop offset="1" stopColor="#2E9E35" />
        </linearGradient>

        <linearGradient id="frogBelly" x1="110" y1="150" x2="210" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E6F7B3" />
          <stop offset="1" stopColor="#CBEA86" />
        </linearGradient>

        <linearGradient id="frogCheek" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A9F27A" />
          <stop offset="1" stopColor="#7EDB5A" />
        </linearGradient>

        <radialGradient id="eyeWhite" cx="0.42" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EAF3EF" />
        </radialGradient>

        <radialGradient id="iris" cx="0.35" cy="0.35" r="0.9">
          <stop offset="0" stopColor="#4A3628" />
          <stop offset="0.45" stopColor="#2A1B13" />
          <stop offset="1" stopColor="#120A07" />
        </radialGradient>

        <linearGradient id="mouthLine" x1="120" y1="182" x2="200" y2="195" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2C7031" />
          <stop offset="1" stopColor="#1C5522" />
        </linearGradient>

        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#14441D" floodOpacity="0.16" />
        </filter>

        <filter id="innerGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur" />
          <feOffset dx="0" dy="1" />
          <feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" result="inner" />
          <feColorMatrix
            in="inner"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.18 0"
          />
          <feBlend in="SourceGraphic" mode="screen" />
        </filter>

        <clipPath id="bodyClip">
          <path d="M87 136C87 93 118 71 160 71C202 71 233 93 233 136V180C233 226 201 258 160 258C119 258 87 226 87 180V136Z" />
        </clipPath>
      </defs>

      <g filter="url(#softShadow)">
        {/* Arms behind body */}
        <g opacity="0.98">
          <path
            d="M93 157C72 163 56 179 50 201C46 214 52 222 65 221C80 220 93 208 98 193C102 181 101 169 93 157Z"
            fill="url(#frogBody)"
          />
          <path
            d="M227 157C248 163 264 179 270 201C274 214 268 222 255 221C240 220 227 208 222 193C218 181 219 169 227 157Z"
            fill="url(#frogBody)"
          />
          <path
            d="M66 214C63 220 64 225 69 228C74 231 80 229 84 224C80 219 74 215 66 214Z"
            fill="#72D956"
          />
          <path
            d="M254 214C257 220 256 225 251 228C246 231 240 229 236 224C240 219 246 215 254 214Z"
            fill="#72D956"
          />
        </g>

        {/* Legs behind body */}
        <g opacity="0.98">
          <path
            d="M116 238C93 242 75 257 68 278C64 289 71 297 83 294C101 290 117 277 125 260L116 238Z"
            fill="#46B841"
          />
          <path
            d="M204 238C227 242 245 257 252 278C256 289 249 297 237 294C219 290 203 277 195 260L204 238Z"
            fill="#46B841"
          />
        </g>

        {/* Main body */}
        <g filter="url(#innerGlow)">
          <path
            d="M87 136C87 93 118 71 160 71C202 71 233 93 233 136V180C233 226 201 258 160 258C119 258 87 226 87 180V136Z"
            fill="url(#frogBody)"
          />
        </g>

        {/* Body top highlight */}
        <g clipPath="url(#bodyClip)">
          <ellipse cx="136" cy="106" rx="65" ry="34" fill="#C7FFAA" opacity="0.2" />
          <ellipse cx="116" cy="125" rx="36" ry="20" fill="#FFFFFF" opacity="0.12" />
          <ellipse cx="204" cy="145" rx="24" ry="14" fill="#1D7A2A" opacity="0.12" />
        </g>

        {/* Belly */}
        <path
          d="M114 176C114 151 132 137 160 137C188 137 206 151 206 176V184C206 218 186 240 160 240C134 240 114 218 114 184V176Z"
          fill="url(#frogBelly)"
        />

        {/* Cheeks */}
        <ellipse cx="117" cy="173" rx="17" ry="13" fill="url(#frogCheek)" opacity="0.88" />
        <ellipse cx="203" cy="173" rx="17" ry="13" fill="url(#frogCheek)" opacity="0.88" />

        {/* Eye bases */}
        <g>
          <ellipse cx="122" cy="103" rx="30" ry="28" fill="#61CF51" />
          <ellipse cx="198" cy="103" rx="30" ry="28" fill="#61CF51" />
          <ellipse cx="120" cy="98" rx="20" ry="14" fill="#B9F79D" opacity="0.25" />
          <ellipse cx="196" cy="98" rx="20" ry="14" fill="#B9F79D" opacity="0.25" />
        </g>

        {/* Eyes */}
        <g>
          <ellipse cx="122" cy="108" rx="22" ry="24" fill="url(#eyeWhite)" />
          <ellipse cx="198" cy="108" rx="22" ry="24" fill="url(#eyeWhite)" />

          <g>
            <ellipse cx="126" cy="112" rx="10.5" ry="12.5" fill="url(#iris)" />
            <ellipse cx="194" cy="112" rx="10.5" ry="12.5" fill="url(#iris)" />
            <ellipse cx="129" cy="108" rx="3.2" ry="4.2" fill="#FFFFFF" />
            <ellipse cx="197" cy="108" rx="3.2" ry="4.2" fill="#FFFFFF" />
            <ellipse cx="123" cy="117" rx="1.7" ry="2.1" fill="#FFFFFF" opacity="0.85" />
            <ellipse cx="191" cy="117" rx="1.7" ry="2.1" fill="#FFFFFF" opacity="0.85" />
          </g>

          {/* Upper eyelid accents */}
          <path
            d="M102 102C107 90 118 84 131 84C140 84 147 87 152 94"
            stroke="#2F7A35"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M168 94C173 87 180 84 189 84C202 84 213 90 218 102"
            stroke="#2F7A35"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>

        {/* Nose */}
        <ellipse cx="147" cy="173" rx="3.2" ry="4.1" fill="#6AB74E" />
        <ellipse cx="173" cy="173" rx="3.2" ry="4.1" fill="#6AB74E" />

        {/* Mouth */}
        <path
          d="M125 187C134 202 149 210 160 210C171 210 186 202 195 187"
          stroke="url(#mouthLine)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M137 193C143 199 151 202 160 202C169 202 177 199 183 193"
          stroke="#7DBB5C"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Front feet */}
        <g>
          <path
            d="M111 248C98 252 88 262 84 274C82 281 86 287 93 286C108 284 121 274 128 260L111 248Z"
            fill="#57C84D"
          />
          <path
            d="M209 248C222 252 232 262 236 274C238 281 234 287 227 286C212 284 199 274 192 260L209 248Z"
            fill="#57C84D"
          />

          <path
            d="M83 279C77 281 73 286 72 291C71 296 75 300 81 299C87 298 93 293 96 287C92 283 88 280 83 279Z"
            fill="#75DA58"
          />
          <path
            d="M96 283C90 286 87 291 87 296C88 301 93 303 99 301C105 299 110 294 112 288C107 284 102 282 96 283Z"
            fill="#82E064"
          />
          <path
            d="M112 285C107 288 104 293 105 298C106 303 112 305 118 302C124 299 128 294 129 289C124 286 118 284 112 285Z"
            fill="#90E773"
          />

          <path
            d="M237 279C243 281 247 286 248 291C249 296 245 300 239 299C233 298 227 293 224 287C228 283 232 280 237 279Z"
            fill="#75DA58"
          />
          <path
            d="M224 283C230 286 233 291 233 296C232 301 227 303 221 301C215 299 210 294 208 288C213 284 218 282 224 283Z"
            fill="#82E064"
          />
          <path
            d="M208 285C213 288 216 293 215 298C214 303 208 305 202 302C196 299 192 294 191 289C196 286 202 284 208 285Z"
            fill="#90E773"
          />
        </g>

        {/* Subtle chin shadow */}
        <ellipse cx="160" cy="221" rx="36" ry="9" fill="#7BBE52" opacity="0.22" />

        {/* Face highlight */}
        <path
          d="M116 132C127 118 143 111 160 111C170 111 179 113 188 118"
          stroke="#D8FFBE"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.2"
        />
      </g>
    </svg>
  );
}