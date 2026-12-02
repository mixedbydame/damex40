export function RoomAtmosphere() {
  return (
    <>
      <div className="room-sun-wash" aria-hidden="true" />
      <div className="room-window-light" aria-hidden="true">
        <div className="room-window-glint" />
        <div className="room-window-glint room-window-glint-secondary" />
      </div>

      <svg className="room-phone-glow" viewBox="0 0 1104 1472" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="phone-soft-light">
            <stop offset="0" className="phone-light-center" />
            <stop offset="1" className="phone-light-edge" />
          </radialGradient>
        </defs>
        <g className="phone-light-breathe">
          <ellipse className="phone-screen-spot" cx="380" cy="480" rx="43" ry="48" fill="url(#phone-soft-light)" />
          <ellipse className="phone-face-spill" cx="291" cy="450" rx="56" ry="68" fill="url(#phone-soft-light)" />
        </g>
      </svg>

      <div className="coffee-steam" aria-hidden="true">
        <svg viewBox="0 0 100 160" preserveAspectRatio="none">
          <path className="steam-wisp steam-wisp-one" d="M 50 154 C 24 130, 76 112, 49 88 C 25 66, 68 46, 55 10" />
          <path className="steam-wisp steam-wisp-two" d="M 34 154 C 62 133, 22 111, 43 91 C 67 68, 31 48, 38 20" />
          <path className="steam-wisp steam-wisp-three" d="M 65 154 C 42 134, 78 116, 62 96 C 43 73, 76 57, 66 30" />
        </svg>
      </div>
    </>
  );
}
