import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { Vibrant } from "node-vibrant/browser";
import { formatYMD, isDateInRange, isSameDay } from "../utils/dateHelpers";
import { useDragSelect } from "../hooks/useDragSelect";
import { useLocalStorage } from "../hooks/useLocalStorage";

/* ─────────────────────────────────────────────────────────────
   Google Fonts — inject once
───────────────────────────────────────────────────────────── */
if (typeof document !== "undefined" && !document.getElementById("folio-fonts")) {
  const link = document.createElement("link");
  link.id = "folio-fonts";
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Serif+Display&family=DM+Sans:wght@400;500;600&display=swap";
  document.head.appendChild(link);
}

/* ─────────────────────────────────────────────────────────────
   Constants
───────────────────────────────────────────────────────── */
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const INDIA_HOLIDAY_ICS_URL =
  "https://calendar.google.com/calendar/ical/en.indian%23holiday%40group.v.calendar.google.com/public/basic.ics";
const INDIA_HOLIDAY_API_URL = `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(
  INDIA_HOLIDAY_ICS_URL
)}`;

const MONTH_ILLUSTRATION_PALETTES = [
  {
    light: { skyTop: "#94c5ff", skyBottom: "#eff8ff", ground: "#dce9f8", accent: "#6ea8fe" },
    dark: { skyTop: "#182b46", skyBottom: "#2a4363", ground: "#101b2e", accent: "#5f8fdd" },
  },
  {
    light: { skyTop: "#ffc3d9", skyBottom: "#ffeef5", ground: "#f6dce8", accent: "#f178a9" },
    dark: { skyTop: "#3d2130", skyBottom: "#5b3245", ground: "#25121e", accent: "#d76896" },
  },
  {
    light: { skyTop: "#a2d7ff", skyBottom: "#eff8ff", ground: "#dcecf9", accent: "#4e92e5" },
    dark: { skyTop: "#152e48", skyBottom: "#244a6b", ground: "#0f2034", accent: "#5fa3ef" },
  },
  {
    light: { skyTop: "#b8cff4", skyBottom: "#f2f6fe", ground: "#dfe7f6", accent: "#5a86d6" },
    dark: { skyTop: "#1f2f4f", skyBottom: "#324e73", ground: "#141f33", accent: "#739ce0" },
  },
  {
    light: { skyTop: "#ffd88b", skyBottom: "#fff4d2", ground: "#f8e5b5", accent: "#eaa14b" },
    dark: { skyTop: "#4b3520", skyBottom: "#6b4b2c", ground: "#2c1f14", accent: "#df9a4d" },
  },
  {
    light: { skyTop: "#9dd3c7", skyBottom: "#ecfaf6", ground: "#d8efe7", accent: "#3ca7a0" },
    dark: { skyTop: "#163b3f", skyBottom: "#27595d", ground: "#10252a", accent: "#4ab2a9" },
  },
  {
    light: { skyTop: "#8bc9ff", skyBottom: "#eaf6ff", ground: "#d8eaf7", accent: "#3f90d3" },
    dark: { skyTop: "#12324f", skyBottom: "#1f4a6d", ground: "#0d2337", accent: "#56a3e0" },
  },
  {
    light: { skyTop: "#ffd1b3", skyBottom: "#fff1e8", ground: "#f8dfcf", accent: "#f07d4a" },
    dark: { skyTop: "#4a2a1f", skyBottom: "#6a3b2b", ground: "#2e1a14", accent: "#e08a57" },
  },
  {
    light: { skyTop: "#f3c88d", skyBottom: "#fff5e5", ground: "#f1dfbe", accent: "#d8873a" },
    dark: { skyTop: "#483223", skyBottom: "#654832", ground: "#2b1e15", accent: "#cf9550" },
  },
  {
    light: { skyTop: "#ffb889", skyBottom: "#fff1e5", ground: "#f6d8c5", accent: "#e76542" },
    dark: { skyTop: "#4e2a24", skyBottom: "#6d3b32", ground: "#301c18", accent: "#dd7455" },
  },
  {
    light: { skyTop: "#ffcc91", skyBottom: "#fff5e6", ground: "#f4dfbf", accent: "#df8b3f" },
    dark: { skyTop: "#4d3221", skyBottom: "#6b4730", ground: "#2e1f14", accent: "#d69658" },
  },
  {
    light: { skyTop: "#a8d7ff", skyBottom: "#f2faff", ground: "#deecf9", accent: "#6d9bd5" },
    dark: { skyTop: "#1a2f45", skyBottom: "#2c4968", ground: "#101d2d", accent: "#7fa7df" },
  },
];

const buildMonthMotif = (monthIndex, palette) => {
  switch (monthIndex) {
    case 0:
      return `<g opacity='0.95' fill='none' stroke='${palette.accent}' stroke-width='3'>
        <path d='M170 650L330 440L490 650Z'/><path d='M430 650L610 400L780 650Z'/>
        <g stroke-width='2'>
          <circle cx='1160' cy='170' r='8'/><circle cx='1260' cy='220' r='6'/>
          <circle cx='1340' cy='160' r='7'/><circle cx='1200' cy='280' r='6'/>
        </g></g>`;
    case 1:
      return `<g fill='${palette.accent}' opacity='0.85'>
        <path d='M1080 250C1080 210 1120 190 1150 220C1180 190 1220 210 1220 250C1220 290 1178 320 1150 350C1122 320 1080 290 1080 250Z'/>
        <path d='M1260 280C1260 250 1290 234 1310 254C1330 234 1360 250 1360 280C1360 310 1330 336 1310 360C1290 336 1260 310 1260 280Z'/>
      </g>`;
    case 2:
      return `<g fill='none' stroke='${palette.accent}' stroke-width='3'>
        <path d='M1080 230L1160 290L1080 350L1000 290Z'/><path d='M1260 190L1340 250L1260 310L1180 250Z'/>
        <path d='M1160 290L1215 370'/><path d='M1340 250L1400 330'/>
      </g>`;
    case 3:
      return `<g fill='${palette.accent}' opacity='0.8'>
        <ellipse cx='1160' cy='220' rx='80' ry='32'/><ellipse cx='1260' cy='220' rx='90' ry='36'/>
      </g><g stroke='${palette.accent}' stroke-width='3' opacity='0.8'>
        <path d='M1110 270L1085 330'/><path d='M1180 270L1155 336'/><path d='M1260 272L1240 342'/><path d='M1330 270L1310 334'/>
      </g>`;
    case 4:
      return `<g stroke='${palette.accent}' stroke-width='4' opacity='0.9'>
        <circle cx='1220' cy='240' r='42' fill='none'/><path d='M1220 170V130'/><path d='M1220 350V390'/><path d='M1140 240H1100'/><path d='M1300 240H1340'/>
        <path d='M1168 188L1138 158'/><path d='M1272 292L1302 322'/>
      </g>`;
    case 5:
      return `<g fill='none' stroke='${palette.accent}' stroke-width='3' opacity='0.85'>
        <path d='M960 640C1060 580 1160 700 1260 640C1360 580 1460 700 1560 640'/>
        <path d='M980 690C1080 630 1180 750 1280 690C1380 630 1480 750 1580 690'/>
      </g><g fill='${palette.accent}' opacity='0.65'>
        <ellipse cx='1180' cy='250' rx='88' ry='34'/><ellipse cx='1280' cy='250' rx='84' ry='32'/>
      </g>`;
    case 6:
      return `<g fill='none' stroke='${palette.accent}' stroke-width='3' opacity='0.85'>
        <path d='M980 650C1080 610 1180 690 1280 650C1380 610 1480 690 1580 650'/>
        <path d='M950 700C1050 660 1150 740 1250 700C1350 660 1450 740 1550 700'/>
      </g><g fill='${palette.accent}' opacity='0.55'>
        <circle cx='1120' cy='260' r='9'/><circle cx='1260' cy='230' r='8'/><circle cx='1380' cy='260' r='9'/>
      </g>`;
    case 7:
      return `<g fill='none' stroke='${palette.accent}' stroke-width='6' opacity='0.88'>
        <path d='M980 200H1520'/><path d='M980 250H1520'/><path d='M980 300H1520'/>
      </g><g fill='${palette.accent}' opacity='0.78'>
        <polygon points='1060,210 1100,280 1020,280'/>
      </g>`;
    case 8:
      return `<g fill='${palette.accent}' opacity='0.78'>
        <path d='M1060 190C1110 170 1155 230 1105 250C1060 268 1020 214 1060 190Z'/>
        <path d='M1240 220C1295 198 1342 260 1288 280C1240 300 1196 242 1240 220Z'/>
        <path d='M1380 170C1430 150 1472 210 1425 232C1380 250 1340 194 1380 170Z'/>
      </g>`;
    case 9:
      return `<g fill='none' stroke='${palette.accent}' stroke-width='3' opacity='0.9'>
        <circle cx='1120' cy='250' r='34'/><circle cx='1310' cy='220' r='40'/><circle cx='1420' cy='280' r='28'/>
        <path d='M1120 216V286'/><path d='M1086 250H1154'/><path d='M1310 180V260'/><path d='M1270 220H1350'/>
      </g>`;
    case 10:
      return `<g fill='${palette.accent}' opacity='0.85'>
        <path d='M1050 300H1170L1110 360Z'/><circle cx='1110' cy='372' r='10'/>
        <path d='M1250 320H1370L1310 380Z'/><circle cx='1310' cy='392' r='10'/>
      </g>`;
    default:
      return `<g fill='none' stroke='${palette.accent}' stroke-width='3' opacity='0.92'>
        <path d='M1050 210L1090 250L1050 290L1010 250Z'/><path d='M1270 170L1310 210L1270 250L1230 210Z'/>
        <circle cx='1410' cy='250' r='12'/><circle cx='1160' cy='320' r='10'/>
      </g>`;
  }
};

const buildMonthIllustration = (monthIndex, isDark) => {
  const palette = MONTH_ILLUSTRATION_PALETTES[monthIndex % 12][isDark ? "dark" : "light"];
  const motif = buildMonthMotif(monthIndex, palette);

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900' preserveAspectRatio='xMidYMid slice'>
    <defs>
      <linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0%' stop-color='${palette.skyTop}'/>
        <stop offset='100%' stop-color='${palette.skyBottom}'/>
      </linearGradient>
      <linearGradient id='fog' x1='0' y1='0' x2='1' y2='0'>
        <stop offset='0%' stop-color='rgba(255,255,255,0.14)'/>
        <stop offset='100%' stop-color='rgba(255,255,255,0.02)'/>
      </linearGradient>
    </defs>
    <rect width='1600' height='900' fill='url(#sky)'/>
    <path d='M0 650L210 530L430 620L650 500L860 620L1080 520L1290 610L1600 500V900H0Z' fill='${palette.ground}' opacity='0.96'/>
    <path d='M0 730L260 660L450 720L680 640L910 720L1160 640L1400 720L1600 680V900H0Z' fill='${palette.accent}' opacity='0.2'/>
    <rect x='0' y='0' width='1600' height='900' fill='url(#fog)'/>
    ${motif}
    <g opacity='0.22' stroke='${palette.accent}' stroke-width='2'>
      <path d='M70 110C320 40 620 120 890 80C1130 50 1360 110 1530 90'/>
    </g>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const getFallbackHolidayMap = (year) => ({
  [`${year}-01-01`]: "New Year's Day",
  [`${year}-01-14`]: "Makar Sankranti",
  [`${year}-01-26`]: "Republic Day",
  [`${year}-08-15`]: "Independence Day",
  [`${year}-10-02`]: "Gandhi Jayanti",
  [`${year}-12-25`]: "Christmas Day",
});

const decodeIcsText = (value) =>
  value.replace(/\\n/g, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").replace(/\\\\/g, "\\").trim();

const parseIcsDateToYmd = (rawDate) => {
  if (!/^\d{8}$/.test(rawDate)) return null;
  return `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
};

const parseIndianHolidayIcs = (icsContent) => {
  const unfolded = icsContent.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
  const eventChunks = unfolded.split("BEGIN:VEVENT").slice(1);
  const parsedHolidays = {};
  eventChunks.forEach((chunk) => {
    const block = chunk.split("END:VEVENT")[0] || "";
    const startDateMatch = block.match(/DTSTART(?:;[^:]*)?:(\d{8})/);
    const summaryMatch = block.match(/SUMMARY(?:;[^:]*)?:(.+)/);
    if (!startDateMatch || !summaryMatch) return;
    const dateKey = parseIcsDateToYmd(startDateMatch[1]);
    const holidayName = decodeIcsText(summaryMatch[1]);
    if (!dateKey || !holidayName || parsedHolidays[dateKey]) return;
    parsedHolidays[dateKey] = holidayName;
  });
  return parsedHolidays;
};

/* ─────────────────────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────────────────── */

/** SVG spiral coil rendered across the top of the card */
const SpiralCoil = ({ isDark }) => {
  const coilCount = 26;
  const coilColor = isDark ? "#6b7280" : "#9ca3af";
  const shineColor = isDark ? "#9ca3af" : "#e5e7eb";

  return (
    <svg
      width="100%"
      height="40"
      viewBox={`0 0 520 40`}
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
    >
      {/* binding bar */}
      <rect x="0" y="22" width="520" height="7" fill={isDark ? "#374151" : "#d1d5db"} rx="2" />
      {/* coils */}
      {Array.from({ length: coilCount }).map((_, i) => {
        const cx = 10 + (i * 500) / (coilCount - 1);
        return (
          <g key={i}>
            {/* back of coil */}
            <ellipse cx={cx} cy={25} rx={8} ry={4} fill="none" stroke={coilColor} strokeWidth="1.5" opacity="0.5" />
            {/* front arc */}
            <path
              d={`M ${cx - 8} 25 A 8 4 0 0 1 ${cx + 8} 25`}
              fill="none"
              stroke={coilColor}
              strokeWidth="2"
            />
            {/* shine highlight */}
            <path
              d={`M ${cx - 4} 22 A 4 2 0 0 1 ${cx + 4} 22`}
              fill="none"
              stroke={shineColor}
              strokeWidth="1"
              opacity="0.6"
            />
          </g>
        );
      })}
    </svg>
  );
};

/** Month/year badge rendered as SVG parallelogram overlay on the photo */
const MonthBadge = ({ month, year, accentColor, isDark, onYearClick }) => {
  const monthFontSize = month.length >= 9 ? 30 : month.length === 8 ? 33 : 38;
  const monthLetterSpacing = month.length >= 9 ? "0.5" : "1";

  return (
    <svg
      viewBox="0 0 520 200"
      preserveAspectRatio="xMidYMid meet"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "auto",
      }}
    >
      <defs>
        <filter id="badge-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(0,0,0,0.35)" />
        </filter>
      </defs>

      {/* dark navy bottom-left triangle */}
      <polygon
        points="0,200 0,112 160,200"
        fill={isDark ? "#0f172a" : "#1e293b"}
        opacity="0.92"
      />

      {/* cobalt parallelogram — bottom right */}
      <polygon
        points="168,200 290,70 520,70 520,200"
        fill={accentColor}
        filter="url(#badge-shadow)"
      />

      {/* year (clickable trigger) */}
      <g onClick={onYearClick} style={{ cursor: "pointer" }}>
        <rect x="420" y="86" width="90" height="42" fill="transparent" rx="4" />
        <text
          x="500"
          y="118"
          textAnchor="end"
          fontFamily="'DM Sans', sans-serif"
          fontWeight="400"
          fontSize="16"
          fill="rgba(255,255,255,0.85)"
          letterSpacing="3"
        >
          {year}
        </text>
      </g>

      {/* month */}
      <text
        x="500"
        y="160"
        textAnchor="end"
        fontFamily="'Playfair Display', serif"
        fontWeight="900"
        fontSize={monthFontSize}
        fill="#ffffff"
        letterSpacing={monthLetterSpacing}
      >
        {month}
      </text>
    </svg>
  );
};

/** Skeleton shimmer row for loading state */
const SkeletonRow = ({ isDark, width }) => (
  <div
    style={{
      height: "13px",
      width,
      borderRadius: "4px",
      background: isDark
        ? "linear-gradient(90deg, #334155 25%, #475569 50%, #334155 75%)"
        : "linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.4s ease-in-out infinite",
    }}
  />
);

/* ─────────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────── */
const WallCalendar = () => {
  const MOBILE_BREAKPOINT = 860;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [monthNotes, setMonthNotes] = useLocalStorage("calendar-month-notes", {});
  const [rangeNotes, setRangeNotes] = useLocalStorage("calendar-range-notes", {});
  const [holidays, setHolidays] = useState({});
  const [holidayStatus, setHolidayStatus] = useState("loading");
  const [accentColor, setAccentColor] = useState("#1B8FE7");
  const [imageLoaded, setImageLoaded] = useState(false);
  const [themeMode, setThemeMode] = useLocalStorage("calendar-theme-mode", "system");
  const [hoveredHolidayDate, setHoveredHolidayDate] = useState(null);
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);
  const [pickerStep, setPickerStep] = useState("year");
  const [selectedPickerYear, setSelectedPickerYear] = useState(new Date().getFullYear());
  const [yearWindowStart, setYearWindowStart] = useState(0);
  const [direction, setDirection] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );
  const [isNotesPanelOpen, setIsNotesPanelOpen] = useState(false);

  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
        : false
  );

  const isDark = themeMode === "system" ? systemPrefersDark : themeMode === "dark";

  // Card tilt — subtle physical feel
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 120, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 120, damping: 20 });
  const cardRef = useRef(null);
  const yearPickerRef = useRef(null);

  const YEAR_WINDOW_SIZE = 12;
  const MONTH_LABELS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const handleCardMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    rotateX.set(-dy * 3);
    rotateY.set(dx * 3);
  };

  const handleCardMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  // Animated accent color transition
  const [displayAccent, setDisplayAccent] = useState("#1B8FE7");
  const accentRef = useRef("#1B8FE7");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleResize = () => {
      setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isMobile) {
      setIsNotesPanelOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    if (isMobile && (startDate || endDate)) {
      setIsNotesPanelOpen(true);
    }
  }, [isMobile, startDate, endDate]);

  // Smoothly interpolate accent color
  useEffect(() => {
    if (accentColor === accentRef.current) return;
    const from = accentRef.current;
    const to = accentColor;
    let start = null;
    const duration = 600;

    const hexToRgb = (hex) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return [r, g, b];
    };

    const rgbToHex = ([r, g, b]) =>
      "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

    const fromRgb = hexToRgb(from.length === 7 ? from : "#1B8FE7");
    const toRgb = hexToRgb(to.length === 7 ? to : "#1B8FE7");

    const animate = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      const current = fromRgb.map((v, i) => v + (toRgb[i] - v) * ease);
      setDisplayAccent(rgbToHex(current));
      if (p < 1) requestAnimationFrame(animate);
      else accentRef.current = to;
    };
    requestAnimationFrame(animate);
  }, [accentColor]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.("change", handler) ?? mq.addListener?.(handler);
    return () => mq.removeEventListener?.("change", handler) ?? mq.removeListener?.(handler);
  }, []);

  useEffect(() => {
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, [isDark]);

  const currentIllustrationPalette = useMemo(() => {
    const paletteSet = MONTH_ILLUSTRATION_PALETTES[currentDate.getMonth() % 12];
    return paletteSet[isDark ? "dark" : "light"];
  }, [currentDate, isDark]);

  const currentHeroImage = useMemo(() => {
    return buildMonthIllustration(currentDate.getMonth(), isDark);
  }, [currentDate, isDark]);

  useEffect(() => {
    setImageLoaded(false);
  }, [currentHeroImage]);

  useEffect(() => {
    setAccentColor(currentIllustrationPalette.accent);
  }, [currentIllustrationPalette]);

  // Holiday fetch
  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;
    const load = async () => {
      setHolidayStatus("loading");
      try {
        const res = await fetch(INDIA_HOLIDAY_API_URL, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const ics = await res.text();
        const map = parseIndianHolidayIcs(ics);
        if (Object.keys(map).length === 0) throw new Error("Empty feed");
        if (isMounted) { setHolidays(map); setHolidayStatus("ready"); }
      } catch (err) {
        if (controller.signal.aborted || !isMounted) return;
        const year = new Date().getFullYear();
        setHolidays({ ...getFallbackHolidayMap(year), ...getFallbackHolidayMap(year + 1) });
        setHolidayStatus("fallback");
      }
    };
    load();
    return () => { isMounted = false; controller.abort(); };
  }, []);

  const monthLabel = currentDate.toLocaleString("en-US", { month: "long" }).toUpperCase();
  const monthYear = currentDate.toLocaleString("en-US", { month: "long", year: "numeric" });

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = (firstDay.getDay() + 6) % 7;
    const days = [];
    const prevLast = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) days.push({ date: new Date(year, month - 1, prevLast - i), isCurrentMonth: false });
    for (let d = 1; d <= lastDay.getDate(); d++) days.push({ date: new Date(year, month, d), isCurrentMonth: true });
    const rem = 42 - days.length;
    for (let i = 1; i <= rem; i++) days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    return days;
  }, [currentDate]);

  const monthHolidayEntries = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    return Object.entries(holidays)
      .filter(([ds]) => {
        const d = new Date(`${ds}T00:00:00`);
        return !isNaN(d) && d.getFullYear() === year && d.getMonth() === month;
      })
      .sort((a, b) => a[0].localeCompare(b[0]));
  }, [holidays, currentDate]);

  const availableYears = useMemo(() => {
    const years = Array.from(
      new Set(
        Object.keys(holidays)
          .map((dateKey) => Number(dateKey.slice(0, 4)))
          .filter((year) => Number.isInteger(year) && year >= 1900 && year <= 3000)
      )
    ).sort((a, b) => a - b);

    if (years.length > 0) {
      return years;
    }

    return [currentDate.getFullYear()];
  }, [holidays, currentDate]);

  useEffect(() => {
    const activeYear = currentDate.getFullYear();
    if (!availableYears.includes(selectedPickerYear)) {
      setSelectedPickerYear(activeYear);
    }

    const activeYearIndex = availableYears.indexOf(activeYear);
    if (activeYearIndex >= 0) {
      setYearWindowStart(
        Math.floor(activeYearIndex / YEAR_WINDOW_SIZE) * YEAR_WINDOW_SIZE
      );
    }
  }, [availableYears, currentDate, selectedPickerYear]);

  useEffect(() => {
    if (!isYearPickerOpen) {
      return undefined;
    }

    const handleOutsideClick = (event) => {
      if (!yearPickerRef.current) {
        return;
      }

      if (yearPickerRef.current.contains(event.target)) {
        return;
      }

      setIsYearPickerOpen(false);
      setPickerStep("year");
      setHoveredHolidayDate(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isYearPickerOpen]);

  const handleRangeChange = (start, end) => { setStartDate(start); setEndDate(end); };
  const { handlers, globalHandlers } = useDragSelect(calendarDays, handleRangeChange);
  const clearSelection = () => { setStartDate(null); setEndDate(null); };

  const goToPreviousMonth = () => {
    setDirection(-1);
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setHoveredHolidayDate(null);
  };
  const goToNextMonth = () => {
    setDirection(1);
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setHoveredHolidayDate(null);
  };

  const resetToToday = useCallback(() => {
    const now = new Date();
    const currentMonthIndex = currentDate.getFullYear() * 12 + currentDate.getMonth();
    const targetMonthIndex = now.getFullYear() * 12 + now.getMonth();

    setDirection(targetMonthIndex >= currentMonthIndex ? 1 : -1);
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
    setStartDate(null);
    setEndDate(null);
    setHoveredHolidayDate(null);
    setIsYearPickerOpen(false);
    setPickerStep("year");
    setSelectedPickerYear(now.getFullYear());
  }, [currentDate]);

  useEffect(() => {
    const handleEscapeReset = (event) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      resetToToday();
    };

    window.addEventListener("keydown", handleEscapeReset);
    return () => window.removeEventListener("keydown", handleEscapeReset);
  }, [resetToToday]);

  const openYearPicker = () => {
    const activeYear = currentDate.getFullYear();
    const activeYearIndex = availableYears.indexOf(activeYear);
    setSelectedPickerYear(activeYear);
    if (activeYearIndex >= 0) {
      setYearWindowStart(
        Math.floor(activeYearIndex / YEAR_WINDOW_SIZE) * YEAR_WINDOW_SIZE
      );
    }
    setPickerStep("year");
    setIsYearPickerOpen(true);
  };

  useEffect(() => {
    setSelectedPickerYear(currentDate.getFullYear());
  }, [currentDate]);

  const handleYearSelect = (year) => {
    setSelectedPickerYear(year);
    setPickerStep("month");
  };

  const handleMonthSelect = (monthIndex) => {
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    const nextDirection =
      selectedPickerYear > currentYear
        ? 1
        : selectedPickerYear < currentYear
          ? -1
          : monthIndex >= currentMonth
            ? 1
            : -1;

    setDirection(nextDirection);
    setCurrentDate(new Date(selectedPickerYear, monthIndex, 1));
    setIsYearPickerOpen(false);
    setPickerStep("year");
    setHoveredHolidayDate(null);
  };

  const monthKey = formatYMD(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
  const rangeKey = startDate && endDate ? `${formatYMD(startDate)}_${formatYMD(endDate)}` : null;
  const activeNoteType = rangeKey ? "range" : "month";
  const activeNoteKey = rangeKey || monthKey;
  const activeNoteContent = activeNoteType === "range" ? rangeNotes[activeNoteKey] || "" : monthNotes[activeNoteKey] || "";

  const handleNoteChange = (e) => {
    const v = e.target.value;
    if (activeNoteType === "range") { setRangeNotes((p) => ({ ...p, [activeNoteKey]: v })); return; }
    setMonthNotes((p) => ({ ...p, [activeNoteKey]: v }));
  };

  const getHoliday = (date) => holidays[formatYMD(date)];

  const handleImageLoad = async (e) => {
    setImageLoaded(true);
    try {
      const palette = await Vibrant.from(e.currentTarget).getPalette();
      const vibrant = palette?.Vibrant?.hex;
      if (vibrant) {
        setAccentColor(vibrant);
      }
    } catch {
      setAccentColor(currentIllustrationPalette.accent);
    }
  };

  const cycleTheme = () => {
    setThemeMode((previousMode) => {
      if (previousMode === "system") {
        return systemPrefersDark ? "light" : "dark";
      }

      return previousMode === "dark" ? "light" : "dark";
    });
  };

  // ── Derived styles ──
  const paper = isDark ? "#1a1d24" : "#fafaf7";
  const paperAlt = isDark ? "#151820" : "#f3f4f0";
  const textPrimary = isDark ? "#f1f5f9" : "#0f172a";
  const textSecondary = isDark ? "#94a3b8" : "#64748b";
  const textMuted = isDark ? "#475569" : "#cbd5e1";
  const borderColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const notesLineColor = isDark ? "rgba(148,163,184,0.2)" : "rgba(100,116,139,0.18)";

  const accentAlpha = (a) => {
    const r = parseInt(displayAccent.slice(1, 3), 16);
    const g = parseInt(displayAccent.slice(3, 5), 16);
    const b = parseInt(displayAccent.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${a})`;
  };

  const today = new Date();
  const isCalendarStateChanged =
    currentDate.getFullYear() !== today.getFullYear() ||
    currentDate.getMonth() !== today.getMonth() ||
    Boolean(startDate || endDate);

  const notesEditor = (
    <>
      <div style={{ position: "relative" }}>
        <textarea
          value={activeNoteContent}
          onChange={handleNoteChange}
          placeholder={activeNoteType === "range" ? "Notes for range..." : "Write anything..."}
          style={{
            width: "100%",
            height: isMobile ? "142px" : "158px",
            resize: "none",
            border: "none",
            background: "transparent",
            outline: "none",
            fontFamily: "'DM Sans', sans-serif",
            fontSize: isMobile ? "11px" : "12px",
            color: textPrimary,
            lineHeight: isMobile ? "24px" : "26.3px",
            backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${
              isMobile ? "22.7px" : "25px"
            }, ${notesLineColor} ${isMobile ? "22.7px" : "25px"}, ${notesLineColor} ${
              isMobile ? "24px" : "26.3px"
            })`,
            caretColor: displayAccent,
            padding: "0",
            boxSizing: "border-box",
          }}
        />
      </div>

      <div
        style={{
          marginTop: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "10px",
            color: textMuted,
            fontStyle: "italic",
          }}
        >
          {currentDate.toLocaleString("en-US", { month: "long", year: "numeric" })}
        </span>
        {(startDate || endDate) && (
          <button
            type="button"
            onClick={clearSelection}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "10px",
              color: "#ef4444",
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: "500",
              padding: "0",
            }}
          >
            Clear
          </button>
        )}
      </div>
    </>
  );

  // ── Shimmer keyframes injected once ──
  useEffect(() => {
    if (document.getElementById("folio-shimmer")) return;
    const style = document.createElement("style");
    style.id = "folio-shimmer";
    style.textContent = `
      @keyframes shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
      @keyframes folio-pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.55; }
      }
    `;
    document.head.appendChild(style);
  }, []);

  if (!mounted) return null;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: isDark
          ? `radial-gradient(ellipse at 30% 20%, ${accentAlpha(0.12)} 0%, #0d1117 60%)`
          : `radial-gradient(ellipse at 30% 20%, ${accentAlpha(0.10)} 0%, #e8eaed 60%)`,
        display: "flex",
        alignItems: isMobile ? "flex-start" : "center",
        justifyContent: "center",
        padding: isMobile ? "16px 10px 80px" : "40px 16px",
        fontFamily: "'DM Sans', sans-serif",
        transition: "background 0.6s ease",
      }}
      {...globalHandlers}
    >
      {/* Outer stage — relative container for floating nav arrows */}
      <div style={{ position: "relative", width: "100%", maxWidth: isMobile ? "360px" : "500px" }}>

        <AnimatePresence>
          {isCalendarStateChanged && (
            <motion.button
              type="button"
              onClick={resetToToday}
              aria-label="Reset to today"
              title="Reset to today"
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 0.82, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.92 }}
              whileHover={{ opacity: 1, scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.2 }}
              style={{
                position: "absolute",
                left: isMobile ? "8px" : "14px",
                top: "8px",
                border: `1px dashed ${accentAlpha(0.45)}`,
                borderRadius: "999px",
                background: isDark ? "rgba(12,18,28,0.8)" : "rgba(255,255,255,0.78)",
                color: displayAccent,
                fontFamily: "'DM Sans', sans-serif",
                fontSize: isMobile ? "9px" : "10px",
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                padding: isMobile ? "4px 8px" : "5px 10px",
                cursor: "pointer",
                zIndex: 14,
                backdropFilter: "blur(6px)",
              }}
            >
              Reset Today
            </motion.button>
          )}
        </AnimatePresence>

        {/* ── Floating nav arrows ── */}
        {!isMobile &&
          [
            { side: "left", onClick: goToPreviousMonth, symbol: "←", label: "Previous month" },
            { side: "right", onClick: goToNextMonth, symbol: "→", label: "Next month" },
          ].map(({ side, onClick, symbol, label }) => (
            <div
              key={side}
              style={{
                position: "absolute",
                top: "50%",
                [side]: "-56px",
                transform: "translateY(-50%)",
                zIndex: 10,
              }}
            >
              <motion.button
                type="button"
                aria-label={label}
                onClick={onClick}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  border: `1.5px solid ${borderColor}`,
                  background: isDark ? "rgba(30,35,45,0.8)" : "rgba(255,255,255,0.7)",
                  backdropFilter: "blur(8px)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  color: textPrimary,
                  boxShadow: `0 4px 16px rgba(0,0,0,0.15)`,
                }}
              >
                {symbol}
              </motion.button>
            </div>
          ))}

        {isMobile && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: "-62px",
              transform: "translateX(-50%)",
              zIndex: 16,
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "6px 10px",
              borderRadius: "999px",
              border: `1px solid ${borderColor}`,
              background: isDark ? "rgba(15,20,28,0.86)" : "rgba(255,255,255,0.86)",
              backdropFilter: "blur(8px)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.16)",
            }}
          >
            <motion.button
              type="button"
              aria-label="Previous month"
              onClick={goToPreviousMonth}
              whileTap={{ scale: 0.92 }}
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "999px",
                border: `1px solid ${borderColor}`,
                background: isDark ? "rgba(30,35,45,0.8)" : "rgba(255,255,255,0.75)",
                color: textPrimary,
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              ←
            </motion.button>
            <span
              style={{
                fontSize: "10px",
                fontWeight: 600,
                color: textSecondary,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                minWidth: "72px",
                textAlign: "center",
              }}
            >
              {MONTH_LABELS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <motion.button
              type="button"
              aria-label="Next month"
              onClick={goToNextMonth}
              whileTap={{ scale: 0.92 }}
              style={{
                width: "34px",
                height: "34px",
                borderRadius: "999px",
                border: `1px solid ${borderColor}`,
                background: isDark ? "rgba(30,35,45,0.8)" : "rgba(255,255,255,0.75)",
                color: textPrimary,
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              →
            </motion.button>
          </div>
        )}

        {/* ── Theme toggle ── */}
        <motion.button
          type="button"
          onClick={cycleTheme}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          style={{
            position: "absolute",
            top: isMobile ? "8px" : "-20px",
            right: isMobile ? "8px" : "0",
            width: "36px",
            height: "36px",
            borderRadius: "50%",
            border: `1.5px solid ${borderColor}`,
            background: isDark ? "rgba(30,35,45,0.9)" : "rgba(255,255,255,0.8)",
            backdropFilter: "blur(8px)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "15px",
            zIndex: 10,
          }}
          title={`Theme: ${themeMode}`}
        >
          {isDark ? "☀" : "☾"}
        </motion.button>

        {/* ── Year / Month Picker Modal ── */}
        <AnimatePresence>
          {isYearPickerOpen && (
            <motion.div
              ref={yearPickerRef}
              initial={{ opacity: 0, x: 12, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 12, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              style={{
                position: "absolute",
                top: isMobile ? "52px" : "56px",
                right: isMobile ? "8px" : "10px",
                width: isMobile ? "min(220px, calc(100vw - 30px))" : "220px",
                borderRadius: "10px",
                padding: "10px",
                border: `1px solid ${borderColor}`,
                background: isDark ? "rgba(15,20,28,0.95)" : "rgba(255,255,255,0.95)",
                backdropFilter: "blur(8px)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
                zIndex: 30,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: displayAccent,
                  }}
                >
                  {pickerStep === "year" ? "Select Year" : "Select Month"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsYearPickerOpen(false);
                    setPickerStep("year");
                  }}
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: textSecondary,
                    fontSize: "14px",
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              </div>

              {pickerStep === "year" ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "8px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setYearWindowStart((prev) => Math.max(0, prev - YEAR_WINDOW_SIZE))
                      }
                      disabled={yearWindowStart === 0}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: yearWindowStart === 0 ? textMuted : displayAccent,
                        cursor: yearWindowStart === 0 ? "not-allowed" : "pointer",
                        fontSize: "14px",
                        padding: 0,
                      }}
                    >
                      ←
                    </button>
                    <span style={{ fontSize: "10px", color: textSecondary }}>
                      {availableYears[Math.min(yearWindowStart, availableYears.length - 1)]}
                      {" – "}
                      {availableYears[Math.min(yearWindowStart + YEAR_WINDOW_SIZE - 1, availableYears.length - 1)]}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setYearWindowStart((prev) =>
                          Math.min(
                            Math.max(0, availableYears.length - YEAR_WINDOW_SIZE),
                            prev + YEAR_WINDOW_SIZE
                          )
                        )
                      }
                      disabled={yearWindowStart + YEAR_WINDOW_SIZE >= availableYears.length}
                      style={{
                        border: "none",
                        background: "transparent",
                        color:
                          yearWindowStart + YEAR_WINDOW_SIZE >= availableYears.length
                            ? textMuted
                            : displayAccent,
                        cursor:
                          yearWindowStart + YEAR_WINDOW_SIZE >= availableYears.length
                            ? "not-allowed"
                            : "pointer",
                        fontSize: "14px",
                        padding: 0,
                      }}
                    >
                      →
                    </button>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "6px",
                    }}
                  >
                    {availableYears
                      .slice(yearWindowStart, yearWindowStart + YEAR_WINDOW_SIZE)
                      .map((year) => (
                        <button
                          key={year}
                          type="button"
                          onClick={() => handleYearSelect(year)}
                          style={{
                            border: `1px solid ${
                              year === currentDate.getFullYear() ? displayAccent : borderColor
                            }`,
                            background:
                              year === currentDate.getFullYear()
                                ? accentAlpha(0.14)
                                : "transparent",
                            color: textPrimary,
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: 600,
                            padding: "6px 0",
                            cursor: "pointer",
                          }}
                        >
                          {year}
                        </button>
                      ))}
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "8px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPickerStep("year")}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: displayAccent,
                        cursor: "pointer",
                        fontSize: "12px",
                        padding: 0,
                      }}
                    >
                      ← Years
                    </button>
                    <span style={{ fontSize: "11px", color: textPrimary, fontWeight: 600 }}>
                      {selectedPickerYear}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "6px",
                    }}
                  >
                    {MONTH_LABELS.map((monthName, monthIndex) => (
                      <button
                        key={monthName}
                        type="button"
                        onClick={() => handleMonthSelect(monthIndex)}
                        style={{
                          border:
                            selectedPickerYear === currentDate.getFullYear() &&
                            monthIndex === currentDate.getMonth()
                              ? `1px solid ${displayAccent}`
                              : `1px solid ${borderColor}`,
                          background:
                            selectedPickerYear === currentDate.getFullYear() &&
                            monthIndex === currentDate.getMonth()
                              ? accentAlpha(0.14)
                              : "transparent",
                          color: textPrimary,
                          borderRadius: "6px",
                          fontSize: "11px",
                          fontWeight: 500,
                          padding: "6px 0",
                          cursor: "pointer",
                        }}
                      >
                        {monthName}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── THE CALENDAR CARD ── */}
        <motion.div
          ref={cardRef}
          onMouseMove={isMobile ? undefined : handleCardMouseMove}
          onMouseLeave={isMobile ? undefined : handleCardMouseLeave}
          initial={{ opacity: 0, y: 24, rotate: isMobile ? 0 : -0.4 }}
          animate={{ opacity: 1, y: 0, rotate: isMobile ? 0 : -0.4 }}
          whileHover={isMobile ? undefined : { rotate: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            rotateX: isMobile ? 0 : springX,
            rotateY: isMobile ? 0 : springY,
            transformPerspective: 1200,
            transformStyle: "preserve-3d",
            borderRadius: "4px",
            overflow: "hidden",
            boxShadow: isDark
              ? "0 1px 2px rgba(0,0,0,0.2), 0 6px 20px rgba(0,0,0,0.35), 0 32px 80px rgba(0,0,0,0.5)"
              : "0 1px 2px rgba(0,0,0,0.07), 0 6px 20px rgba(0,0,0,0.10), 0 32px 80px rgba(0,0,0,0.18)",
          }}
        >
          {/* ── Spiral coil strip (fixed hinge) ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.08, duration: 0.5 }}
            style={{ background: isDark ? "#111318" : "#e8e9eb" }}
          >
            <SpiralCoil isDark={isDark} />
          </motion.div>

          <div
            style={{
              position: "relative",
              perspective: "1400px",
              perspectiveOrigin: "50% 0%",
              display: "grid",
            }}
          >
            <AnimatePresence mode="sync" initial={false} custom={direction}>
              <motion.div
                key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
                custom={direction}
                variants={{
                  enter: (dir) => ({
                    rotateX: dir > 0 ? -104 : 104,
                    y: dir > 0 ? -24 : 24,
                    opacity: 0.58,
                    scale: 0.992,
                    filter: "blur(0.8px)",
                    zIndex: 1,
                  }),
                  center: (dir) => ({
                    rotateX: [dir > 0 ? -10 : 10, dir > 0 ? 2 : -2, 0],
                    y: [dir > 0 ? -4 : 4, dir > 0 ? 1 : -1, 0],
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                    zIndex: 2,
                    transition: {
                      rotateX: {
                        duration: 0.62,
                        times: [0, 0.78, 1],
                        ease: [0.16, 1, 0.3, 1],
                      },
                      y: {
                        duration: 0.62,
                        times: [0, 0.78, 1],
                        ease: [0.16, 1, 0.3, 1],
                      },
                      opacity: { duration: 0.22 },
                      filter: { duration: 0.22 },
                      scale: { duration: 0.22 },
                    },
                  }),
                  exit: (dir) => ({
                    rotateX: dir > 0 ? 104 : -104,
                    y: dir > 0 ? 22 : -22,
                    opacity: 0.08,
                    scale: 0.988,
                    filter: "blur(1.4px)",
                    zIndex: 3,
                  }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  rotateX: { type: "spring", stiffness: 132, damping: 14, mass: 1.2 },
                  y: { type: "spring", stiffness: 120, damping: 16, mass: 1.1 },
                  opacity: { duration: 0.26 },
                  filter: { duration: 0.26 },
                  scale: { duration: 0.26 },
                }}
                style={{
                  gridArea: "1 / 1",
                  position: "relative",
                  transformStyle: "preserve-3d",
                  transformOrigin: "50% 0%",
                  backfaceVisibility: "hidden",
                  willChange: "transform, opacity, filter",
                }}
              >
                <motion.div
                  variants={{
                    enter: { opacity: 0.38, scaleY: 2.2 },
                    center: {
                      opacity: [0.3, 0.1, 0.14],
                      scaleY: [1.8, 0.86, 1],
                      transition: {
                        opacity: {
                          duration: 0.62,
                          times: [0, 0.78, 1],
                          ease: [0.16, 1, 0.3, 1],
                        },
                        scaleY: {
                          duration: 0.62,
                          times: [0, 0.78, 1],
                          ease: [0.16, 1, 0.3, 1],
                        },
                      },
                    },
                    exit: { opacity: 0.46, scaleY: 2.45 },
                  }}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "26px",
                    background:
                      "linear-gradient(to bottom, rgba(0,0,0,0.18), rgba(0,0,0,0.0))",
                    pointerEvents: "none",
                    zIndex: 6,
                    transformOrigin: "50% 0%",
                  }}
                />

          {/* ── Hero photo section ── */}
          <div style={{ position: "relative", height: isMobile ? "230px" : "280px", overflow: "hidden" }}>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.img
                key={currentHeroImage}
                src={currentHeroImage}
                alt={`${monthLabel} ${currentDate.getFullYear()}`}
                custom={direction}
                variants={{
                  enter: (d) => ({ opacity: 0, scale: 1.06, x: d > 0 ? 30 : -30 }),
                  center: { opacity: 1, scale: 1, x: 0 },
                  exit: (d) => ({ opacity: 0, scale: 1.04, x: d > 0 ? -30 : 30 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                crossOrigin="anonymous"
                onLoad={handleImageLoad}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </AnimatePresence>

            {/* Image loading pulse */}
            {!imageLoaded && (
              <div style={{
                position: "absolute", inset: 0,
                background: isDark ? "#1e2330" : "#d1d5db",
                animation: "folio-pulse 1.5s ease-in-out infinite",
              }} />
            )}

            {/* Subtle gradient vignette */}
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.15) 70%, rgba(0,0,0,0.35) 100%)",
              pointerEvents: "none",
            }} />

            {/* Month/year badge overlay — animated entry */}
            <AnimatePresence mode="wait">
              <motion.div
                key={monthYear}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
              >
                <MonthBadge
                  month={monthLabel}
                  year={currentDate.getFullYear()}
                  accentColor={displayAccent}
                  isDark={isDark}
                  onYearClick={openYearPicker}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── Paper section ── */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            style={{
              background: paper,
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "1fr 1.15fr",
              gap: "0",
              borderTop: `1px solid ${borderColor}`,
            }}
          >
            {/* ── Notes column ── */}
            <div
              style={{
                order: isMobile ? 2 : 1,
                padding: isMobile ? "10px 12px 12px 12px" : "20px 16px 20px 20px",
                borderRight: isMobile ? "none" : `1px solid ${borderColor}`,
                borderTop: isMobile ? `1px solid ${borderColor}` : "none",
              }}
            >
              {/* Notes label */}
              <div
                style={{
                  marginBottom: isMobile && !isNotesPanelOpen ? "0" : "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "9px",
                    fontWeight: "600",
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: displayAccent,
                  }}
                >
                  Notes
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {activeNoteType === "range" && startDate && endDate && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{
                        fontSize: "9px",
                        fontWeight: "500",
                        padding: "2px 6px",
                        borderRadius: "3px",
                        background: accentAlpha(0.12),
                        color: displayAccent,
                      }}
                    >
                      {startDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                      {" – "}
                      {endDate.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </motion.span>
                  )}
                  {isMobile && (
                    <button
                      type="button"
                      onClick={() => setIsNotesPanelOpen((prev) => !prev)}
                      style={{
                        border: `1px solid ${borderColor}`,
                        background: isDark ? "rgba(30,35,45,0.72)" : "rgba(255,255,255,0.75)",
                        color: displayAccent,
                        borderRadius: "999px",
                        padding: "3px 8px",
                        fontSize: "9px",
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                      aria-label={isNotesPanelOpen ? "Hide notes panel" : "Show notes panel"}
                    >
                      {isNotesPanelOpen ? "Hide" : "Show"}
                    </button>
                  )}
                </div>
              </div>

              {isMobile ? (
                <AnimatePresence initial={false}>
                  {isNotesPanelOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -6 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      {notesEditor}
                    </motion.div>
                  )}
                </AnimatePresence>
              ) : (
                notesEditor
              )}
            </div>

            {/* ── Calendar grid column ── */}
            <div style={{ order: 1, padding: isMobile ? "16px 12px 12px 12px" : "20px 16px 16px 16px" }}>
              {/* Weekday headers */}
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                marginBottom: "6px",
              }}>
                {WEEKDAYS.map((wd) => (
                  <div
                    key={wd}
                    style={{
                      textAlign: "center",
                      fontSize: isMobile ? "8px" : "9px",
                      fontWeight: "600",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      color: textSecondary,
                      fontFamily: "'DM Sans', sans-serif",
                      paddingBottom: "4px",
                    }}
                  >
                    {wd}
                  </div>
                ))}
              </div>

              {/* Calendar days */}
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: "2px 0",
                  minHeight: isMobile ? "198px" : "216px",
                }}
              >
                    {calendarDays.map((dayObj, idx) => {
                    const { date, isCurrentMonth } = dayObj;
                    const isToday = isSameDay(date, today);
                    const isStart = startDate && isSameDay(date, startDate);
                    const isEnd = endDate && isSameDay(date, endDate);
                    const inRange = isDateInRange(date, startDate, endDate);
                    const holidayName = getHoliday(date);
                    const isHoliday = Boolean(holidayName) && isCurrentMonth;
                    const isWeekend = isCurrentMonth && (date.getDay() === 0 || date.getDay() === 6);
                    const isEndpoint = isStart || isEnd;
                    const weekIdx = Math.floor(idx / 7);
                    const dateKey = formatYMD(date);
                    const isHoveredFestivalDate = hoveredHolidayDate === dateKey;

                    let cellColor = textSecondary;
                    if (!isCurrentMonth) cellColor = textMuted;
                    else if (isEndpoint) cellColor = "#ffffff";
                    else if (inRange) cellColor = displayAccent;
                    else if (isHoveredFestivalDate) cellColor = displayAccent;
                    else if (isHoliday || isWeekend) cellColor = displayAccent;
                    else cellColor = textPrimary;

                    let cellBg = "transparent";
                    if (isEndpoint) cellBg = displayAccent;
                    else if (inRange) cellBg = accentAlpha(0.12);
                    else if (isHoveredFestivalDate) cellBg = accentAlpha(0.2);

                      return (
                        <motion.button
                          key={`${formatYMD(date)}-${idx}`}
                          type="button"
                          custom={weekIdx}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: weekIdx * 0.04 + 0.2, duration: 0.25 }}
                          whileHover={isCurrentMonth && !isMobile ? { scale: 1.15 } : {}}
                          whileTap={isCurrentMonth ? { scale: isMobile ? 0.96 : 0.9 } : {}}
                          onMouseDown={(e) => {
                            if (!isCurrentMonth) return;
                            e.preventDefault();
                            handlers.onMouseDown(date);
                          }}
                          onMouseEnter={() => {
                            if (!isCurrentMonth) return;
                            handlers.onMouseEnter(date);
                          }}
                          onMouseUp={handlers.onMouseUp}
                          style={{
                            position: "relative",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            height: isMobile ? "30px" : "34px",
                            width: "100%",
                            borderRadius: "50%",
                            border:
                              (isToday && !isEndpoint) || isHoveredFestivalDate
                                ? `1.5px solid ${displayAccent}`
                                : "1.5px solid transparent",
                            background: cellBg,
                            cursor: isCurrentMonth ? "pointer" : "default",
                            fontFamily: "'DM Serif Display', serif",
                            fontSize: isMobile ? "12px" : "13px",
                            fontWeight: "400",
                            color: cellColor,
                            opacity: !isCurrentMonth ? 0.35 : 1,
                            boxShadow: isEndpoint
                              ? `0 2px 10px ${accentAlpha(0.4)}`
                              : isHoveredFestivalDate
                                ? `0 0 0 2px ${accentAlpha(0.16)}`
                              : "none",
                            transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
                          }}
                        >
                          {date.getDate()}
                          {isHoliday && (
                            <span
                              style={{
                                position: "absolute",
                                bottom: "2px",
                                width: "4px",
                                height: "4px",
                                borderRadius: "50%",
                                background: displayAccent,
                              }}
                            />
                          )}
                        </motion.button>
                      );
                    })}
              </motion.div>

              {/* ── Festivals panel ── */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.4 }}
                style={{
                  marginTop: isMobile ? "12px" : "14px",
                  borderTop: `1px solid ${borderColor}`,
                  paddingTop: "10px",
                  height: isMobile ? "156px" : "168px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "7px",
                }}>
                  <span style={{
                    fontSize: "9px",
                    fontWeight: "600",
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: displayAccent,
                    fontFamily: "'DM Sans', sans-serif",
                  }}>
                    Festivals
                  </span>
                  {holidayStatus === "fallback" && (
                    <span style={{ fontSize: "9px", color: "#f59e0b", fontFamily: "'DM Sans', sans-serif" }}>
                      offline
                    </span>
                  )}
                </div>

                <div
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: holidayStatus === "ready" && monthHolidayEntries.length > 0 ? "auto" : "hidden",
                    paddingRight: "4px",
                  }}
                  onMouseLeave={() => setHoveredHolidayDate(null)}
                >
                  {holidayStatus === "loading" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                      {["65%", "45%", "55%"].map((w, i) => <SkeletonRow key={i} isDark={isDark} width={w} />)}
                    </div>
                  )}

                  {holidayStatus !== "loading" && monthHolidayEntries.length === 0 && (
                    <p style={{ fontSize: "11px", color: textMuted, fontFamily: "'DM Sans', sans-serif", margin: 0 }}>
                      No holidays this month.
                    </p>
                  )}

                  {holidayStatus !== "loading" && monthHolidayEntries.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                      {monthHolidayEntries.map(([ds, name]) => (
                        <motion.div
                          key={ds}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                          onMouseEnter={() => setHoveredHolidayDate(ds)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "6px",
                            padding: "2px 4px",
                            borderRadius: "4px",
                            background: hoveredHolidayDate === ds ? accentAlpha(0.08) : "transparent",
                            cursor: "default",
                          }}
                        >
                          <span style={{
                            fontSize: "10px",
                            fontWeight: "600",
                            color: displayAccent,
                            fontFamily: "'DM Sans', sans-serif",
                            whiteSpace: "nowrap",
                            minWidth: "42px",
                          }}>
                            {new Date(`${ds}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit" })}
                          </span>
                          <span style={{
                            fontSize: "10px",
                            color: textSecondary,
                            fontFamily: "'DM Sans', sans-serif",
                            textAlign: "right",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}>
                            {name}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
              </motion.div>
              {/* end paper section */}
            </motion.div>
          </AnimatePresence>
          </div>
        </motion.div>
        {/* end card */}
      </div>
      {/* end outer stage */}
    </div>
  );
};

export default WallCalendar;