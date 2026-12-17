"use client";

import Image from "next/image";
import AdditionalCourseCard from "./additional-courses";
import type { AdditionalCourse } from "@/lib/additional-courses";
import { defaultBrowContent } from "@/lib/brow-content";
import { defaultBlondeContent } from "@/lib/blonde-content";
import { defaultPaymentCopy, type PaymentCopy } from "@/lib/payment-copy";
import { defaultSiteCopy, type SiteCopy } from "@/lib/site-copy";
import { defaultSiteDetails } from "@/lib/site-details";
import { defaultDocuments } from "@/lib/documents";
import { defaultPortfolio } from "@/lib/default-portfolio";
import { defaultServices, defaultServiceComplexes } from "@/lib/default-services";
import { defaultReviews } from "@/lib/default-reviews";
import { formatCourseAmount } from "@/lib/course-pricing";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type TouchEvent as ReactTouchEvent,
  type TransitionEvent as ReactTransitionEvent,
} from "react";
import {
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaInstagram,
  FaPhone,
  FaStar,
  FaTelegramPlane,
  FaTimes,
} from "react-icons/fa";

const navigation = [
  ["navAbout", "about"],
  ["navCourses", "course"],
  ["navServices", "services"],
  ["navPortfolio", "portfolio"],
  ["navReviews", "reviews"],
  ["navContacts", "contacts"],
] as const;




const phoneCountries = [
  {
    code: "BY",
    flag: "🇧🇾",
    name: "Беларусь",
    dial: "+375",
    mask: "## ###-##-##",
  },
  {
    code: "RU",
    flag: "🇷🇺",
    name: "Россия",
    dial: "+7",
    mask: "(###) ###-##-##",
  },
  {
    code: "UA",
    flag: "🇺🇦",
    name: "Украина",
    dial: "+380",
    mask: "(##) ###-##-##",
  },
  { code: "PL", flag: "🇵🇱", name: "Польша", dial: "+48", mask: "### ### ###" },
  { code: "LT", flag: "🇱🇹", name: "Литва", dial: "+370", mask: "(6##) #####" },
  { code: "LV", flag: "🇱🇻", name: "Латвия", dial: "+371", mask: "## ### ###" },
  {
    code: "DE",
    flag: "🇩🇪",
    name: "Германия",
    dial: "+49",
    mask: "#### ########",
  },
  {
    code: "GB",
    flag: "🇬🇧",
    name: "Великобритания",
    dial: "+44",
    mask: "#### ### ####",
  },
  { code: "US", flag: "🇺🇸", name: "США", dial: "+1", mask: "(###) ###-####" },
  {
    code: "CA",
    flag: "🇨🇦",
    name: "Канада",
    dial: "+1",
    mask: "(###) ###-####",
  },
  {
    code: "KZ",
    flag: "🇰🇿",
    name: "Казахстан",
    dial: "+7",
    mask: "(###) ###-##-##",
  },
  {
    code: "GE",
    flag: "🇬🇪",
    name: "Грузия",
    dial: "+995",
    mask: "(###) ###-###",
  },
  { code: "AM", flag: "🇦🇲", name: "Армения", dial: "+374", mask: "## ###-###" },
  {
    code: "MD",
    flag: "🇲🇩",
    name: "Молдова",
    dial: "+373",
    mask: "(###) ##-###",
  },
  {
    code: "FR",
    flag: "🇫🇷",
    name: "Франция",
    dial: "+33",
    mask: "# ## ## ## ##",
  },
  { code: "IT", flag: "🇮🇹", name: "Италия", dial: "+39", mask: "### ### ####" },
  { code: "ES", flag: "🇪🇸", name: "Испания", dial: "+34", mask: "### ### ###" },
  {
    code: "TR",
    flag: "🇹🇷",
    name: "Турция",
    dial: "+90",
    mask: "(###) ###-##-##",
  },
  {
    code: "IL",
    flag: "🇮🇱",
    name: "Израиль",
    dial: "+972",
    mask: "##-###-####",
  },
  { code: "AE", flag: "🇦🇪", name: "ОАЭ", dial: "+971", mask: "## ### ####" },
  { code: "IN", flag: "🇮🇳", name: "Индия", dial: "+91", mask: "#####-#####" },
  { code: "CN", flag: "🇨🇳", name: "Китай", dial: "+86", mask: "### #### ####" },
  { code: "JP", flag: "🇯🇵", name: "Япония", dial: "+81", mask: "##-####-####" },
  {
    code: "PT",
    flag: "🇵🇹",
    name: "Португалия",
    dial: "+351",
    mask: "### ### ###",
  },
  {
    code: "NL",
    flag: "🇳🇱",
    name: "Нидерланды",
    dial: "+31",
    mask: "# ########",
  },
  {
    code: "BE",
    flag: "🇧🇪",
    name: "Бельгия",
    dial: "+32",
    mask: "### ## ## ##",
  },
  {
    code: "CH",
    flag: "🇨🇭",
    name: "Швейцария",
    dial: "+41",
    mask: "## ### ## ##",
  },
  { code: "AT", flag: "🇦🇹", name: "Австрия", dial: "+43", mask: "### ######" },
  { code: "CZ", flag: "🇨🇿", name: "Чехия", dial: "+420", mask: "### ### ###" },
  {
    code: "SK",
    flag: "🇸🇰",
    name: "Словакия",
    dial: "+421",
    mask: "### ### ###",
  },
  { code: "EE", flag: "🇪🇪", name: "Эстония", dial: "+372", mask: "#### ####" },
  {
    code: "FI",
    flag: "🇫🇮",
    name: "Финляндия",
    dial: "+358",
    mask: "## ### ####",
  },
  { code: "SE", flag: "🇸🇪", name: "Швеция", dial: "+46", mask: "## ### ####" },
  { code: "NO", flag: "🇳🇴", name: "Норвегия", dial: "+47", mask: "### ## ###" },
  { code: "DK", flag: "🇩🇰", name: "Дания", dial: "+45", mask: "## ## ## ##" },
  { code: "GR", flag: "🇬🇷", name: "Греция", dial: "+30", mask: "### ### ####" },
  { code: "RO", flag: "🇷🇴", name: "Румыния", dial: "+40", mask: "### ### ###" },
  {
    code: "BG",
    flag: "🇧🇬",
    name: "Болгария",
    dial: "+359",
    mask: "## ### ####",
  },
  {
    code: "HR",
    flag: "🇭🇷",
    name: "Хорватия",
    dial: "+385",
    mask: "## ### ####",
  },
  {
    code: "SI",
    flag: "🇸🇮",
    name: "Словения",
    dial: "+386",
    mask: "## ### ###",
  },
  { code: "RS", flag: "🇷🇸", name: "Сербия", dial: "+381", mask: "## ### ####" },
  {
    code: "AZ",
    flag: "🇦🇿",
    name: "Азербайджан",
    dial: "+994",
    mask: "## ### ## ##",
  },
  {
    code: "UZ",
    flag: "🇺🇿",
    name: "Узбекистан",
    dial: "+998",
    mask: "## ### ####",
  },
  {
    code: "KG",
    flag: "🇰🇬",
    name: "Кыргызстан",
    dial: "+996",
    mask: "### ### ###",
  },
  {
    code: "TJ",
    flag: "🇹🇯",
    name: "Таджикистан",
    dial: "+992",
    mask: "## ### ####",
  },
  {
    code: "KR",
    flag: "🇰🇷",
    name: "Южная Корея",
    dial: "+82",
    mask: "##-####-####",
  },
  { code: "TH", flag: "🇹🇭", name: "Таиланд", dial: "+66", mask: "## ### ####" },
  {
    code: "VN",
    flag: "🇻🇳",
    name: "Вьетнам",
    dial: "+84",
    mask: "## #### ####",
  },
  {
    code: "ID",
    flag: "🇮🇩",
    name: "Индонезия",
    dial: "+62",
    mask: "###-####-####",
  },
  {
    code: "PH",
    flag: "🇵🇭",
    name: "Филиппины",
    dial: "+63",
    mask: "### ### ####",
  },
  {
    code: "AU",
    flag: "🇦🇺",
    name: "Австралия",
    dial: "+61",
    mask: "### ### ###",
  },
  {
    code: "NZ",
    flag: "🇳🇿",
    name: "Новая Зеландия",
    dial: "+64",
    mask: "## ### ####",
  },
  {
    code: "BR",
    flag: "🇧🇷",
    name: "Бразилия",
    dial: "+55",
    mask: "## #####-####",
  },
  {
    code: "MX",
    flag: "🇲🇽",
    name: "Мексика",
    dial: "+52",
    mask: "## #### ####",
  },
  {
    code: "AR",
    flag: "🇦🇷",
    name: "Аргентина",
    dial: "+54",
    mask: "## ####-####",
  },
  { code: "ZA", flag: "🇿🇦", name: "ЮАР", dial: "+27", mask: "## ### ####" },
  { code: "EG", flag: "🇪🇬", name: "Египет", dial: "+20", mask: "## #### ####" },
  {
    code: "SA",
    flag: "🇸🇦",
    name: "Саудовская Аравия",
    dial: "+966",
    mask: "## ### ####",
  },
  {
    code: "NG",
    flag: "🇳🇬",
    name: "Нигерия",
    dial: "+234",
    mask: "### ### ####",
  },
  { code: "KE", flag: "🇰🇪", name: "Кения", dial: "+254", mask: "### ######" },
] as const;

const subscribeToNothing = () => () => {};
const timeZoneCountries: Record<string, string> = {
  "Europe/Warsaw": "PL",
  "Europe/Minsk": "BY",
  "Europe/Moscow": "RU",
  "Europe/Kaliningrad": "RU",
  "Europe/Kyiv": "UA",
  "Europe/Kiev": "UA",
  "Europe/Vilnius": "LT",
  "Europe/Riga": "LV",
  "Europe/Berlin": "DE",
  "Europe/London": "GB",
  "Europe/Paris": "FR",
  "Europe/Rome": "IT",
  "Europe/Madrid": "ES",
  "Europe/Lisbon": "PT",
  "Europe/Amsterdam": "NL",
  "Europe/Brussels": "BE",
  "Europe/Zurich": "CH",
  "Europe/Vienna": "AT",
  "Europe/Prague": "CZ",
  "Europe/Bratislava": "SK",
  "Europe/Tallinn": "EE",
  "Europe/Helsinki": "FI",
  "Europe/Stockholm": "SE",
  "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK",
  "Europe/Athens": "GR",
  "Europe/Bucharest": "RO",
  "Europe/Sofia": "BG",
  "Europe/Zagreb": "HR",
  "Europe/Ljubljana": "SI",
  "Europe/Belgrade": "RS",
  "Asia/Almaty": "KZ",
  "Asia/Tbilisi": "GE",
  "Asia/Yerevan": "AM",
  "Asia/Baku": "AZ",
  "Asia/Tashkent": "UZ",
  "Asia/Bishkek": "KG",
  "Asia/Dushanbe": "TJ",
  "Asia/Jerusalem": "IL",
  "Asia/Dubai": "AE",
  "Asia/Kolkata": "IN",
  "Asia/Shanghai": "CN",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Bangkok": "TH",
  "Asia/Ho_Chi_Minh": "VN",
  "Asia/Jakarta": "ID",
  "Asia/Manila": "PH",
  "Australia/Sydney": "AU",
  "Pacific/Auckland": "NZ",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Mexico_City": "MX",
  "America/Sao_Paulo": "BR",
  "America/Argentina/Buenos_Aires": "AR",
  "Africa/Johannesburg": "ZA",
  "Africa/Cairo": "EG",
  "Asia/Riyadh": "SA",
  "Africa/Lagos": "NG",
  "Africa/Nairobi": "KE",
};

function getLocaleCountryCode() {
  if (typeof navigator === "undefined") return "BY";
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeZoneCountry = timeZoneCountries[timeZone];
  if (
    timeZoneCountry &&
    phoneCountries.some((item) => item.code === timeZoneCountry)
  )
    return timeZoneCountry;
  const languageTags = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  const region = languageTags
    .map((language) => {
      try {
        return new Intl.Locale(language).region;
      } catch {
        return language.match(/-([A-Za-z]{2})(?:-|$)/)?.[1]?.toUpperCase();
      }
    })
    .find(
      (candidate) =>
        candidate && phoneCountries.some((item) => item.code === candidate),
    );
  return region ?? "BY";
}

function formatPhoneNumber(rawValue: string, mask: string) {
  const digits = rawValue
    .replace(/\D/g, "")
    .slice(0, (mask.match(/#/g) ?? []).length);
  let digitIndex = 0;
  let formatted = "";
  for (const character of mask) {
    if (character === "#") {
      if (digitIndex >= digits.length) break;
      formatted += digits[digitIndex++];
    } else if (digitIndex < digits.length) {
      formatted += character;
    }
  }
  return formatted;
}

function PhoneField({ copy }: { copy: SiteCopy }) {
  const localeCountryCode = useSyncExternalStore(
    subscribeToNothing,
    getLocaleCountryCode,
    () => "BY",
  );
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(
    null,
  );
  const countryCode = selectedCountryCode ?? localeCountryCode;
  const [phone, setPhone] = useState("");
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [activeCountryIndex, setActiveCountryIndex] = useState(0);
  const countryPickerRef = useRef<HTMLDivElement>(null);
  const country =
    phoneCountries.find((item) => item.code === countryCode) ??
    phoneCountries[0];

  useEffect(() => {
    if (!countryMenuOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !countryPickerRef.current?.contains(event.target)
      )
        setCountryMenuOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [countryMenuOpen]);

  const selectCountry = (code: string) => {
    const nextCountry = phoneCountries.find((item) => item.code === code);
    if (!nextCountry) return;
    setSelectedCountryCode(code);
    setPhone((current) => formatPhoneNumber(current, nextCountry.mask));
    setCountryMenuOpen(false);
  };
  const handleCountryKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    const currentIndex = Math.max(
      0,
      phoneCountries.findIndex((item) => item.code === countryCode),
    );
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!countryMenuOpen) {
        setActiveCountryIndex(currentIndex);
        setCountryMenuOpen(true);
      } else {
        setActiveCountryIndex(
          (index) =>
            (index +
              (event.key === "ArrowDown" ? 1 : -1) +
              phoneCountries.length) %
            phoneCountries.length,
        );
      }
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setCountryMenuOpen(true);
      setActiveCountryIndex(
        event.key === "Home" ? 0 : phoneCountries.length - 1,
      );
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (countryMenuOpen)
        selectCountry(phoneCountries[activeCountryIndex].code);
      else {
        setActiveCountryIndex(currentIndex);
        setCountryMenuOpen(true);
      }
    } else if (event.key === "Escape" && countryMenuOpen) {
      event.preventDefault();
      setCountryMenuOpen(false);
    }
  };

  return (
    <div className="phone-field">
      <div className="phone-country-picker" ref={countryPickerRef}>
        <button
          className="phone-country-trigger"
          type="button"
          aria-label={copy.formPhoneCountry}
          role="combobox"
          aria-expanded={countryMenuOpen}
          aria-controls="phone-country-options"
          aria-activedescendant={
            countryMenuOpen
              ? `phone-country-option-${phoneCountries[activeCountryIndex].code}`
              : undefined
          }
          aria-haspopup="listbox"
          onClick={() => {
            setActiveCountryIndex(
              Math.max(
                0,
                phoneCountries.findIndex((item) => item.code === countryCode),
              ),
            );
            setCountryMenuOpen((current) => !current);
          }}
          onKeyDown={handleCountryKeyDown}
        >
          <span>{country.flag}</span>
          <span>{country.dial}</span>
          <span className="phone-country-chevron" aria-hidden="true" />
        </button>
        {countryMenuOpen && (
          <div
            className="phone-country-menu"
            id="phone-country-options"
            role="listbox"
            aria-label={copy.formSelectCountry}
          >
            {phoneCountries.map((item) => (
              <div
                key={item.code}
                id={`phone-country-option-${item.code}`}
                role="option"
                aria-selected={item.code === countryCode}
                className={`phone-country-option${item.code === countryCode ? " is-selected" : ""}${phoneCountries[activeCountryIndex].code === item.code ? " is-active" : ""}`}
                onMouseEnter={() =>
                  setActiveCountryIndex(
                    phoneCountries.findIndex(
                      (countryOption) => countryOption.code === item.code,
                    ),
                  )
                }
                onClick={() => selectCountry(item.code)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") selectCountry(item.code);
                }}
              >
                <span>{item.flag}</span>
                <span>{item.name}</span>
                <span>{item.dial}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <input
        name="phoneNational"
        type="tel"
        value={phone}
        onChange={(event) =>
          setPhone(formatPhoneNumber(event.target.value, country.mask))
        }
        placeholder={country.mask.replace(/#/g, "_")}
        autoComplete="tel-national"
        inputMode="tel"
        aria-label={copy.formPhoneAccessible}
        required
      />
      <input
        type="hidden"
        name="phone"
        value={`${country.dial}${phone.replace(/\D/g, "")}`}
      />
    </div>
  );
}

type Service = { number: string; name: string; detail: string; price: string; bookingUrl?: string; featured?: boolean };

export default function Home() {
  const [courseOrder, setCourseOrder] = useState<string[]>(["blonde", "base"]);
  const [additionalCourses, setAdditionalCourses] = useState<AdditionalCourse[]>([]);
  const [brow, setBrow] = useState(defaultBrowContent);
  const [browLoaded, setBrowLoaded] = useState(false);
  const baseCourseFaq = brow.faq;
  const baseCourseBenefits = brow.benefits;
  const baseCourseModules = brow.modules;
  const baseCourseTariffs = brow.tariffs;
  const baseCourseReviews = brow.reviews;
  const [blonde, setBlonde] = useState(defaultBlondeContent);
  const [blondeCurrency, setBlondeCurrency] = useState<string | null>(null);
  const courseTopics = blonde.lessons;
  const courseFaq = blonde.faq;
  const blondeCourseReviews = blonde.reviews;
  const [paymentCopy, setPaymentCopy] = useState<PaymentCopy>(defaultPaymentCopy);
  const [copy, setCopy] = useState(defaultSiteCopy);
  const [details, setDetails] = useState(defaultSiteDetails);
  const { instagramUrl, telegramUrl, bookingUrl } = details;

  const [documents, setDocuments] = useState(defaultDocuments);
  const [reviews, setReviews] = useState(defaultReviews);
  const [portfolioItems, setPortfolioItems] = useState(defaultPortfolio);
  const portfolioSlides = [...portfolioItems, ...portfolioItems.slice(0, 4)];
  const [services, setServices] = useState<Service[]>(defaultServices);
  const [serviceComplexes, setServiceComplexes] = useState<Service[]>(defaultServiceComplexes);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content/additional-courses", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (Array.isArray(value)) setAdditionalCourses(value.filter((course: AdditionalCourse) => course.published)); })
      .catch(() => undefined);
    fetch("/api/content/course-order", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (Array.isArray(value)) setCourseOrder(value); })
      .catch(() => undefined);
    fetch("/api/content/brow", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (value && typeof value === "object" && !Array.isArray(value)) setBrow(value); if (!controller.signal.aborted) setBrowLoaded(true); })
      .catch(() => { if (!controller.signal.aborted) setBrowLoaded(true); });
    fetch("/api/content/blonde", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (value && typeof value === "object" && !Array.isArray(value)) { setBlonde(value); setBlondeCurrency(typeof value.currency === "string" ? value.currency : null); } })
      .catch(() => undefined);
    fetch("/api/content/payment-copy", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (value && typeof value === "object" && !Array.isArray(value)) setPaymentCopy(value); })
      .catch(() => undefined);
    fetch("/api/content/copy", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (value && typeof value === "object" && !Array.isArray(value)) setCopy(value); })
      .catch(() => undefined);
    fetch("/api/content/details", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (value && typeof value === "object" && !Array.isArray(value)) setDetails(value); })
      .catch(() => undefined);
    fetch("/api/content/documents", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (Array.isArray(value)) setDocuments(value); })
      .catch(() => undefined);
    fetch("/api/content/portfolio", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (Array.isArray(value)) setPortfolioItems(value); })
      .catch(() => undefined);
    fetch("/api/content/reviews", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (Array.isArray(value)) setReviews(value); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    for (const [section, update] of [["services", setServices], ["complexes", setServiceComplexes]] as const) {
      fetch(`/api/content/${section}`, { cache: "no-store", signal: controller.signal })
        .then((response) => response.ok ? response.json() : null)
        .then((value) => { if (Array.isArray(value)) update(value); })
        .catch(() => undefined);
    }
    return () => controller.abort();
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [requestedCourse, setRequestedCourse] = useState<string | null>(null);
  useEffect(() => {
    const syncCourse = () => setRequestedCourse(new URL(window.location.href).searchParams.get("course"));
    queueMicrotask(syncCourse);
    window.addEventListener("popstate", syncCourse);
    return () => window.removeEventListener("popstate", syncCourse);
  }, []);
  function selectCourse(id: string | null) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("course", id); else url.searchParams.delete("course");
    window.history.pushState(null, "", url);
    setRequestedCourse(id);
  }
  const activeCourse = requestedCourse === "blonde" ? "blonde" : requestedCourse === "base" && browLoaded && brow.published && !brow.deleted ? "base" : null;
  const activeAdditionalCourse = additionalCourses.find((course) => (course.slug === requestedCourse || course.id === requestedCourse));
  useEffect(() => {
    if (!activeCourse && !activeAdditionalCourse) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector(".student-gallery-lightbox")) {
        const url = new URL(window.location.href);
        url.searchParams.delete("course");
        window.history.pushState(null, "", url);
        setRequestedCourse(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCourse, activeAdditionalCourse]);
  const studentWorkImages = (activeCourse === "blonde" ? blonde.photos : brow.photos).filter((photo) => photo.src);
  const [openCourseFaq, setOpenCourseFaq] = useState<number | null>(null);
  const [openBaseModule, setOpenBaseModule] = useState<number | null>(0);
  const [studentPhotoIndex, setStudentPhotoIndex] = useState(0);
  const [studentGalleryOpen, setStudentGalleryOpen] = useState(false);
  const [studentReviewIndex, setStudentReviewIndex] = useState(0);
  const studentWorkTouchRef = useRef<{ x: number; y: number } | null>(null);
  const studentReviewTouchRef = useRef<{ x: number; y: number } | null>(null);
  const suppressStudentWorkClickRef = useRef(false);
  const courseReviews =
    activeCourse === "blonde" ? blondeCourseReviews : baseCourseReviews;

  const startStudentWorkSwipe = (event: ReactTouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    studentWorkTouchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const endStudentWorkSwipe = (event: ReactTouchEvent<HTMLElement>) => {
    const start = studentWorkTouchRef.current;
    const touch = event.changedTouches[0];
    studentWorkTouchRef.current = null;
    if (
      !start ||
      studentWorkImages.length < 2 ||
      Math.abs(touch.clientX - start.x) < 45 ||
      Math.abs(touch.clientX - start.x) < Math.abs(touch.clientY - start.y)
    )
      return;
    setStudentPhotoIndex(
      (index) =>
        (index +
          (touch.clientX < start.x ? 1 : -1) +
          studentWorkImages.length) %
        studentWorkImages.length,
    );
    suppressStudentWorkClickRef.current = true;
    window.setTimeout(() => {
      suppressStudentWorkClickRef.current = false;
    }, 450);
  };
  const startStudentReviewSwipe = (event: ReactTouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    studentReviewTouchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const endStudentReviewSwipe = (event: ReactTouchEvent<HTMLElement>) => {
    const start = studentReviewTouchRef.current;
    const touch = event.changedTouches[0];
    studentReviewTouchRef.current = null;
    if (
      !start ||
      courseReviews.length < 2 ||
      Math.abs(touch.clientX - start.x) < 45 ||
      Math.abs(touch.clientX - start.x) < Math.abs(touch.clientY - start.y)
    )
      return;
    setStudentReviewIndex(
      (index) =>
        (index + (touch.clientX < start.x ? 1 : -1) + courseReviews.length) %
        courseReviews.length,
    );
  };
  const [formSent, setFormSent] = useState(false);
  const [formSending, setFormSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [phoneFieldKey, setPhoneFieldKey] = useState(0);
  const [activePortfolioIndex, setActivePortfolioIndex] = useState<
    number | null
  >(null);
  const portfolioTrackRef = useRef<HTMLDivElement>(null);
  const [portfolioIndex, setPortfolioIndex] = useState(0);
  const [portfolioMaxIndex, setPortfolioMaxIndex] = useState(10);
  const [portfolioVisibleCount, setPortfolioVisibleCount] = useState(4);
  const [portfolioHovered, setPortfolioHovered] = useState(false);
  const [portfolioFocused, setPortfolioFocused] = useState(false);
  const portfolioTouchRef = useRef<{ x: number; y: number } | null>(null);
  const suppressPortfolioClickRef = useRef(false);

  useEffect(() => {
    let frame = 0;
    const updateActiveSection = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const marker =
          document.querySelector(".site-header")?.getBoundingClientRect()
            .bottom ?? 82;
        const sections = navigation
          .map(([, id]) => document.getElementById(id))
          .filter(
            (section): section is HTMLElement => section instanceof HTMLElement,
          );
        const current = [...sections]
          .reverse()
          .find(
            (section) => section.getBoundingClientRect().top <= marker + 24,
          );
        setActiveSection(current?.id ?? null);
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  const closePortfolio = () => setActivePortfolioIndex(null);
  const showPreviousPortfolioItem = () =>
    setActivePortfolioIndex((index) =>
      index === null
        ? null
        : (index - 1 + portfolioItems.length) % portfolioItems.length,
    );
  const showNextPortfolioItem = () =>
    setActivePortfolioIndex((index) =>
      index === null ? null : (index + 1) % portfolioItems.length,
    );
  const movePortfolio = useCallback(
    (direction: -1 | 1) => {
      const track = portfolioTrackRef.current;
      if (!track) return;
      const cards = Array.from(track.children) as HTMLElement[];
      const viewport = track.parentElement;
      if (!viewport || cards.length === 0) return;
      const gap = parseFloat(getComputedStyle(track).columnGap || "0");
      const visibleCount = Math.max(
        1,
        Math.floor((viewport.clientWidth + gap) / (cards[0].offsetWidth + gap)),
      );
      const maxIndex = Math.min(
        portfolioItems.length,
        Math.max(0, cards.length - visibleCount),
      );
      const nextIndex = Math.max(
        0,
        Math.min(maxIndex, portfolioIndex + direction),
      );
      track.style.transform = `translate3d(-${cards[nextIndex].offsetLeft - cards[0].offsetLeft}px, 0, 0)`;
      setPortfolioMaxIndex(maxIndex);
      setPortfolioVisibleCount(visibleCount);
      setPortfolioIndex(nextIndex);
    },
    [portfolioIndex, portfolioItems.length],
  );

  const handlePortfolioTouchStart = (
    event: ReactTouchEvent<HTMLDivElement>,
  ) => {
    const touch = event.touches[0];
    portfolioTouchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const handlePortfolioTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = portfolioTouchRef.current;
    const touch = event.changedTouches[0];
    portfolioTouchRef.current = null;
    if (
      !start ||
      Math.abs(touch.clientX - start.x) < 45 ||
      Math.abs(touch.clientX - start.x) < Math.abs(touch.clientY - start.y)
    )
      return;
    movePortfolio(touch.clientX < start.x ? 1 : -1);
    suppressPortfolioClickRef.current = true;
    window.setTimeout(() => {
      suppressPortfolioClickRef.current = false;
    }, 450);
  };
  const handleLightboxTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = portfolioTouchRef.current;
    const touch = event.changedTouches[0];
    portfolioTouchRef.current = null;
    if (
      !start ||
      Math.abs(touch.clientX - start.x) < 45 ||
      Math.abs(touch.clientX - start.x) < Math.abs(touch.clientY - start.y)
    )
      return;
    if (touch.clientX < start.x) showNextPortfolioItem();
    else showPreviousPortfolioItem();
  };
  const handlePortfolioTransitionEnd = (
    event: ReactTransitionEvent<HTMLDivElement>,
  ) => {
    if (
      event.propertyName !== "transform" ||
      portfolioIndex < portfolioItems.length
    )
      return;
    const track = event.currentTarget;
    track.style.transitionDuration = "0s";
    track.style.transform = "translate3d(0, 0, 0)";
    setPortfolioIndex(0);
    requestAnimationFrame(() =>
      track.style.removeProperty("transition-duration"),
    );
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const revealItems = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window) || revealItems.length === 0) return;

    document.documentElement.classList.add("has-scroll-reveal");
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          currentObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -36px 0px" },
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("has-scroll-reveal");
    };
  }, []);

  useEffect(() => {
    if (activePortfolioIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePortfolioIndex(null);
      if (event.key === "ArrowLeft")
        setActivePortfolioIndex((index) =>
          index === null
            ? null
            : (index - 1 + portfolioItems.length) % portfolioItems.length,
        );
      if (event.key === "ArrowRight")
        setActivePortfolioIndex((index) =>
          index === null ? null : (index + 1) % portfolioItems.length,
        );
    };
    document.body.classList.add("portfolio-lightbox-open");
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("portfolio-lightbox-open");
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePortfolioIndex, portfolioItems.length]);

  useEffect(() => {
    if (
      activePortfolioIndex !== null ||
      portfolioHovered ||
      portfolioFocused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const intervalId = window.setInterval(() => {
      if (document.hidden || portfolioIndex >= portfolioItems.length) return;
      movePortfolio(1);
    }, 4200);
    return () => window.clearInterval(intervalId);
  }, [
    activePortfolioIndex,
    movePortfolio,
    portfolioFocused,
    portfolioHovered,
    portfolioIndex,
    portfolioItems.length,
  ]);

  useEffect(() => {
    const updatePortfolioBounds = () => {
      const track = portfolioTrackRef.current;
      const viewport = track?.parentElement;
      const firstCard = track?.children[0] as HTMLElement | undefined;
      if (!track || !viewport || !firstCard) return;
      const gap = parseFloat(getComputedStyle(track).columnGap || "0");
      const visibleCount = Math.max(
        1,
        Math.floor(
          (viewport.clientWidth + gap) / (firstCard.offsetWidth + gap),
        ),
      );
      setPortfolioMaxIndex(
        Math.min(
          portfolioItems.length,
          Math.max(0, track.children.length - visibleCount),
        ),
      );
      setPortfolioVisibleCount(visibleCount);
      setPortfolioIndex(0);
      track.style.transform = "translate3d(0, 0, 0)";
    };
    updatePortfolioBounds();
    window.addEventListener("resize", updatePortfolioBounds);
    return () => window.removeEventListener("resize", updatePortfolioBounds);
  }, [portfolioItems.length]);

  async function submitDemoForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formSending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setFormSending(true);
    setFormError("");
    setFormSent(false);

    try {
      const response = await fetch("/api/contact/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          telegram: formData.get("telegram"),
          consent: formData.get("consent"),
        }),
      });
      const result = (await response.json()) as { error?: string; sent?: boolean };
      if (!response.ok || !result.sent) {
        throw new Error(result.error ?? copy.contactError);
      }

      setFormSent(true);
      form.reset();
      setPhoneFieldKey((key) => key + 1);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : copy.contactRetryError,
      );
    } finally {
      setFormSending(false);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a
          className="brand"
          href="#home"
          aria-label={copy.aboutNavigationLabel}
        >
          <span className="brand-name">Daria Savich</span>
          <span className="brand-caption">{copy.brandCaption}</span>
        </a>
        <button
          className={`menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label={menuOpen ? copy.navClose : copy.navOpen}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
        <nav
          className={`main-navigation${menuOpen ? " is-open" : ""}`}
          id="main-navigation"
          aria-label={copy.navLabel}
        >
          {navigation.map(([label, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? "is-active" : undefined}
              aria-current={activeSection === id ? "location" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {copy[label]}
            </a>
          ))}
          <div className="mobile-socials">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <FaInstagram aria-hidden="true" />
            </a>
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
            >
              <FaTelegramPlane aria-hidden="true" />
            </a>
          </div>
        </nav>
        <div className="header-socials">
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <FaInstagram aria-hidden="true" />
            <span>Instagram</span>
          </a>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Telegram"
          >
            <FaTelegramPlane aria-hidden="true" />
            <span>Telegram</span>
          </a>
        </div>
      </header>
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-photo" aria-hidden="true">
          {copy.heroImage && <Image
            src={copy.heroImage}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="cover-image hero-image-desktop"
          />}
          {copy.heroMobileImage && <Image
            src={copy.heroMobileImage}
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="cover-image hero-image-mobile"
          />}
        </div>

        <div className="hero-content">
          <h1 id="hero-title">{copy.heroTitle}</h1>
          <p className="hero-promise">{copy.heroPromise}</p>
          <ol className="hero-proof" aria-label={copy.heroStepsLabel}>
            <li>
              <span>{copy.heroProof1}</span>
              <FaArrowRight aria-hidden="true" />
              <span>{copy.heroProof2}</span>
            </li>
            <li>
              <span>{copy.heroProof2Repeat}</span>
              <FaArrowRight aria-hidden="true" />
              <span>{copy.heroProof3}</span>
            </li>
            <li>
              <span>{copy.heroProof3}</span>
              <FaArrowRight aria-hidden="true" />
              <span>{copy.heroProof4}</span>
            </li>
          </ol>
          <div className="hero-actions">
            <a
              className="button button-burgundy"
              href="#course"
            >
              {copy.heroCourseButton} <FaArrowRight aria-hidden="true" />
            </a>
            <a
              className="button button-outline"
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.heroServiceButton} <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="about section-light" aria-labelledby="about-title">
        <div className="about-photo-wrap" id="about" data-reveal>
          {copy.aboutImage && <Image
            src={copy.aboutImage}
            alt={copy.aboutImageAlt}
            fill
            unoptimized
            sizes="(max-width: 760px) 100vw, 42vw"
            className="cover-image"
          />}
        </div>
        <div className="about-copy" data-reveal>
          <p className="eyebrow eyebrow-burgundy">
            {copy.aboutEyebrow} <span />
          </p>
          <h2 id="about-title">{copy.aboutTitle}</h2>
          <p>{copy.aboutFirst.split("BRONSUN").map((part, index) => <span key={index}>{index > 0 && <a href="https://bronsunpro.com/" target="_blank" rel="noopener noreferrer">BRONSUN</a>}{part}</span>)}</p>
          <p>{copy.aboutSecond}</p>
          <a className="text-link text-link-burgundy" href="#contacts">
            {copy.aboutButton} <FaArrowRight aria-hidden="true" />
          </a>
        </div>
      </section>

      <section
        className="course-catalog"
        id="course"
        aria-labelledby="course-title"
      >
        <div className="course-catalog-heading" data-reveal>
          <p className="eyebrow eyebrow-burgundy">
            {copy.courseEyebrow} <span aria-hidden="true" />
          </p>
          <h2 id="course-title">
            {copy.courseTitle}
          </h2>
          <p>
            {copy.courseIntro}
          </p>
        </div>
        <div className="course-catalog-grid">
          {[...courseOrder, ...additionalCourses.map((course) => course.id).filter((id) => !courseOrder.includes(id))].map((id) => {
            if (id === "blonde") return (<article key="blonde" className="course-card course-card-blonde">
            <div className="course-card-image">
              {blonde.image && <Image
                src={blonde.image}
                alt={blonde.imageAlt}
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 50vw"
                className="cover-image"
              />}
            </div>
            <div className="course-card-content">
              <p className="eyebrow eyebrow-gold">
                {blonde.eyebrow}
              </p>
              <h3>
                {blonde.title}
              </h3>
              <p className="course-card-subtitle">
                {blonde.subtitle}
              </p>
              <p className="course-card-description">
                {blonde.description}
              </p>
              <div className="course-card-meta">
                {blonde.metadata.map((item, index) => <span key={index}>{item}</span>)}
              </div>
              <div className="course-card-footer">
                <a
                  className="course-card-price course-card-buy"
                  href="/checkout/blonde-formula"
                >
                  {copy.courseBooking}{blondeCurrency && ` · ${formatCourseAmount(blonde.price, blondeCurrency)}`}
                </a>
                <button
                  className="course-card-open"
                  type="button"
                  onClick={() => selectCourse("blonde")}
                >
                  {copy.courseMore} <FaArrowRight aria-hidden="true" />
                </button>
              </div>
              <p className="course-card-legal-links">
                <a href="/payment-and-refunds">{copy.coursePaymentLink}</a>
                <span aria-hidden="true"> · </span>
                <a href="/legal/public-contract" target="_blank" rel="noopener noreferrer">
                  {copy.courseContractLink}
                </a>
              </p>
            </div>
          </article>);
            if (id === "base" && brow.published && !brow.deleted) return (<article key="base" className="course-card course-card-base">
            <div className="course-card-image">
              {brow.image && <Image
                src={brow.image}
                alt={brow.imageAlt}
                fill
                unoptimized
                sizes="(max-width: 760px) 100vw, 50vw"
                className="cover-image"
              />}
            </div>
            <div className="course-card-content">
              <p className="eyebrow eyebrow-gold">{brow.eyebrow}</p>
              <h3>
                {brow.title}
              </h3>
              <p className="course-card-subtitle">
                {brow.subtitle}
              </p>
              <p className="course-card-description">
                {brow.description}
              </p>
              <div className="course-card-meta">
                {brow.metadata.map((item, index) => <span key={index}>{item}</span>)}
              </div>
              <div className="course-card-footer">
                <a
                  className="course-card-price course-card-buy"
                  href={brow.bookingUrl || telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.browBooking}
                </a>
                <button
                  className="course-card-open"
                  type="button"
                  onClick={() => selectCourse("base")}
                >
                  {copy.courseMore} <FaArrowRight aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>);
            const course = additionalCourses.find((item) => item.id === id);
            return course ? <AdditionalCourseCard key={id} course={course} copy={copy} onOpen={() => selectCourse(course.slug ?? id)} /> : null;
          })}
        </div>
        <p className="course-catalog-payment-links">
          {copy.coursePaymentIntro}{" "}
          <a href="/payment-and-refunds">{copy.coursePaymentLinkLower}</a>
          <span aria-hidden="true"> · </span>
          <a href="/legal/public-contract" target="_blank" rel="noopener noreferrer">
            {copy.courseContractLinkLower}
          </a>
        </p>
      </section>

      <section
        className="services section-light"
        id="services"
        aria-labelledby="services-title"
      >
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow eyebrow-burgundy">
              {copy.servicesEyebrow} <span />
            </p>
            <h2 id="services-title">
              {copy.servicesTitle}
            </h2>
          </div>
        </div>
        <div className="service-group" data-reveal>
          <div className="service-group-heading">
            <h3>{copy.servicesSingle}</h3>
          </div>
          <div className="service-list">
            {services.map((service) => (
              <a
                className="service-row service-row-link"
                key={service.number}
                href={service.bookingUrl || bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${copy.servicesBooking}: ${service.name}`}
              >
                <span className="service-number">{service.number}</span>
                <div className="service-main">
                  <h4>{service.name}</h4>
                  <p>{service.detail}</p>
                </div>
                <div className="service-price">
                  <span>{service.price}</span>
                </div>
                <span className="service-link" aria-hidden="true">
                  <FaArrowRight aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
        <div className="service-group service-complexes">
          <div className="service-group-heading">
            <h3>{copy.servicesComplex}</h3>
            <p>{copy.servicesComplexIntro}</p>
          </div>
          <div className="complex-grid">
            {serviceComplexes.map((complex) => (
              <a
                href={complex.bookingUrl || bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`complex-card${complex.featured ? " complex-card-featured" : ""}`}
                key={complex.number}
                aria-label={`${copy.servicesBooking}: ${complex.name}`}
              >
                <div className="complex-card-top">
                  <span>
                    {complex.featured
                      ? copy.servicePremium
                      : copy.serviceReady}
                  </span>
                  <span>{complex.price}</span>
                </div>
                <h4>{complex.name}</h4>
                <p>{complex.detail}</p>
                <span className="text-link" aria-hidden="true">
                  {copy.servicesBooking} <FaArrowRight aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section
        className="portfolio section-light"
        id="portfolio"
        aria-labelledby="portfolio-title"
      >
        <div className="section-heading portfolio-heading">
          <div>
            <p className="eyebrow eyebrow-burgundy">
              {copy.portfolioEyebrow} <span />
            </p>
            <h2 id="portfolio-title">
              {copy.portfolioTitle}
            </h2>
          </div>
        </div>
        {portfolioItems.length > 0 && <div
          className="portfolio-slider"
          onMouseEnter={() => setPortfolioHovered(true)}
          onMouseLeave={() => setPortfolioHovered(false)}
          onFocusCapture={() => setPortfolioFocused(true)}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            )
              setPortfolioFocused(false);
          }}
          onTouchStart={handlePortfolioTouchStart}
          onTouchEnd={handlePortfolioTouchEnd}
        >
          <div
            className="portfolio-grid"
            ref={portfolioTrackRef}
            onTransitionEnd={handlePortfolioTransitionEnd}
          >
            {portfolioSlides.map((item, index) => (
              <button
                className="portfolio-item"
                type="button"
                onClick={() => {
                  if (suppressPortfolioClickRef.current) {
                    suppressPortfolioClickRef.current = false;
                    return;
                  }
                  setActivePortfolioIndex(index % portfolioItems.length);
                }}
                key={`${item.image}-${index}`}
                aria-label={`${copy.portfolioOpenPhoto} ${(index % portfolioItems.length) + 1}`}
              >
                <div className="portfolio-image-wrap">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 600px) 50vw, 25vw"
                    className="cover-image portfolio-image"
                  />
                </div>
              </button>
            ))}
          </div>
          <div
            className="portfolio-slider-controls"
            aria-label={copy.portfolioControls}
          >
            <button
              type="button"
              onClick={() => movePortfolio(-1)}
              disabled={portfolioIndex === 0}
              aria-label={copy.portfolioPrevious}
            >
              <FaChevronLeft aria-hidden="true" />
            </button>
            <span className="portfolio-slider-progress" aria-hidden="true">
              <span
                style={{
                  transform: `scaleX(${Math.min(1, (portfolioIndex + portfolioVisibleCount) / portfolioItems.length)})`,
                }}
              />
            </span>
            <button
              type="button"
              onClick={() => movePortfolio(1)}
              disabled={portfolioIndex >= portfolioMaxIndex}
              aria-label={copy.portfolioNext}
            >
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>}
        {activePortfolioIndex !== null && portfolioItems[activePortfolioIndex] && (
          <div
            className="portfolio-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={copy.portfolioDialog}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePortfolio();
            }}
            onTouchStart={handlePortfolioTouchStart}
            onTouchEnd={handleLightboxTouchEnd}
          >
            <button
              className="portfolio-lightbox-close"
              type="button"
              onClick={closePortfolio}
              aria-label={copy.portfolioClose}
            >
              <FaTimes aria-hidden="true" />
            </button>
            <button
              className="portfolio-lightbox-arrow portfolio-lightbox-previous"
              type="button"
              onClick={showPreviousPortfolioItem}
              aria-label={copy.portfolioPreviousPhoto}
            >
              <FaChevronLeft aria-hidden="true" />
            </button>
            <figure className="portfolio-lightbox-content">
              <div className="portfolio-lightbox-image-wrap">
                <Image
                  key={activePortfolioIndex}
                  src={portfolioItems[activePortfolioIndex].image}
                  alt={portfolioItems[activePortfolioIndex].alt}
                  fill
                  unoptimized
                  sizes="100vw"
                  className="portfolio-lightbox-image"
                />
              </div>
              {portfolioItems[activePortfolioIndex].caption && <figcaption>{portfolioItems[activePortfolioIndex].caption}</figcaption>}
            </figure>
            <button
              className="portfolio-lightbox-arrow portfolio-lightbox-next"
              type="button"
              onClick={showNextPortfolioItem}
              aria-label={copy.portfolioNextPhoto}
            >
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      <section
        className="reviews section-light"
        id="reviews"
        aria-labelledby="reviews-title"
      >
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow eyebrow-burgundy">
              {copy.reviewsEyebrow} <span />
            </p>
            <h2 id="reviews-title">{copy.reviewsTitle}</h2>
          </div>
        </div>
        <div className="review-grid">
          {reviews.map((review, index) => (
            <figure className="review" key={`${review.author}-${index}`}>
              <div className="review-stars" aria-label={copy.reviewStars}>
                {[0, 1, 2, 3, 4].map((star) => (
                  <FaStar key={star} aria-hidden="true" />
                ))}
              </div>
              <blockquote>{review.text}</blockquote>
              <figcaption>{review.author}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        className="contact section-dark"
        id="contacts"
        aria-labelledby="contact-title"
      >
        <div className="contact-intro" data-reveal>
          <p className="eyebrow eyebrow-gold">{copy.contactEyebrow}</p>
          <h2 id="contact-title">{copy.contactTitle}</h2>
          <p className="contact-description">
            {copy.contactDescription}
          </p>
          <div className="contact-methods">
            <a className="contact-method" href={`tel:${details.phone.replace(/[^+\d]/g, "")}`}>
              <span className="contact-method-icon">
                <FaPhone aria-hidden="true" />
              </span>
              <span>
                <small>{copy.contactPhone}</small>
                <strong>{details.phone}</strong>
              </span>
              <FaArrowRight
                className="contact-method-arrow"
                aria-hidden="true"
              />
            </a>
            <a
              className="contact-method"
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="contact-method-icon">
                <FaTelegramPlane aria-hidden="true" />
              </span>
              <span>
                <small>{copy.contactTelegram}</small>
                <strong>{details.telegramLabel}</strong>
              </span>
              <FaArrowRight
                className="contact-method-arrow"
                aria-hidden="true"
              />
            </a>
            <a
              className="contact-method"
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="contact-method-icon">
                <FaInstagram aria-hidden="true" />
              </span>
              <span>
                <small>{copy.contactInstagram}</small>
                <strong>Instagram</strong>
              </span>
              <FaArrowRight
                className="contact-method-arrow"
                aria-hidden="true"
              />
            </a>
          </div>
          <p className="contact-hours">
            <span /> {copy.contactHours} · {details.hours}
          </p>
        </div>
        <form className="contact-form" data-reveal onSubmit={submitDemoForm}>
          <h3 className="contact-form-intro">{copy.contactFormTitle}</h3>
          <label>
            {copy.contactName}
            <input
              name="name"
              type="text"
              placeholder={copy.contactNamePlaceholder}
              autoComplete="name"
              required
            />
          </label>
          <label>
            {copy.contactPhoneLabel}
            <PhoneField key={phoneFieldKey} copy={copy} />
          </label>
          <label>
            {copy.contactTelegramLabel}
            <input
              name="telegram"
              type="text"
              placeholder="@username"
              autoComplete="off"
            />
          </label>
          <div className="contact-consent">
            <input
              id="personal-data-consent"
              name="consent"
              type="checkbox"
              value="accepted"
              required
            />
            <div>
              <label htmlFor="personal-data-consent">
                {copy.consentPrefix}{" "}
                <a
                  href="/legal/personal-data-agreement"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.consentAgreement}
                </a>
                {" "}{copy.consentAnd}{" "}
                <a
                  href="/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.consentPrivacy}
                </a>
              </label>
            </div>
          </div>
          <button className="button button-gold" type="submit" disabled={formSending}>
            {formSending ? copy.contactSending : copy.contactSubmit}
            {!formSending && <FaArrowRight aria-hidden="true" />}
          </button>
          {formSent && (
            <p className="form-success" role="status">
              {copy.contactSuccess}
            </p>
          )}
          {formError && <p className="form-error" role="alert">{formError}</p>}
        </form>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand-block">
            <a className="brand brand-footer" href="#home">
              <span className="brand-name">Daria Savich</span>
              <span className="brand-caption">
                {copy.brandCaption}
              </span>
            </a>
            <p>{copy.footerIntro}</p>
          </div>
          <div className="company-details">
            <h2>{copy.footerContacts}</h2>
            <div className="footer-contact-links">
              <a href={`tel:${details.phone.replace(/[^+\d]/g, "")}`}>
                <FaPhone aria-hidden="true" /> {details.phone}
              </a>
              <a href={`mailto:${details.email}`}>
                <FaEnvelope aria-hidden="true" /> {details.email}
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
              >
                <FaTelegramPlane aria-hidden="true" /> Telegram
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram aria-hidden="true" /> Instagram
              </a>
            </div>
            <p>{copy.contactHours}: {details.hours}</p>
          </div>
          <div className="company-details company-legal-details">
            <h2>{copy.footerLegal}</h2>
            <p>{details.legalName}</p>
            <p>
              {copy.legalAddressLabel}: {details.legalAddress}
            </p>
            <p>
              {copy.legalRegistrationLabel}: {details.legalRegistration}
            </p>
            <p>{copy.legalAuthorityLabel}: {details.legalAuthority}</p>
            <p>{copy.legalTaxLabel}: {details.legalTaxNumber}</p>
            <p>{copy.legalAccountLabel}: {details.legalAccount}</p>
            <p>{details.legalBank}</p>
          </div>
          <nav className="footer-legal" aria-label={copy.contactLegalNav}>
            <a href="/payment-and-refunds">{paymentCopy.title}</a>
            {documents.map((doc) => <a key={doc.id} href={`/legal/${doc.id}`} target="_blank" rel="noopener noreferrer">{doc.title}</a>)}
          </nav>
        </div>
        <div className="payment-strip">
          <div className="payment-heading">
            <h2>{copy.footerPayment}</h2>
            <p>{copy.footerPaymentIntro}</p>
          </div>
          <div
            className="payment-logos"
            role="group"
            aria-label={copy.contactPaymentLogos}
          >
            {[
              {
                src: "/images/payment/visa-color.svg",
                alt: "Visa",
                width: 240,
              },
              {
                src: "/images/payment/visa-secure-color.svg",
                alt: "Visa Secure",
                width: 180,
              },
              {
                src: "/images/payment/mastercard-id-check-color.svg",
                alt: "Mastercard ID Check",
                width: 335,
              },
              {
                src: "/images/payment/mastercard-color.svg",
                alt: "Mastercard",
                width: 160,
              },
              {
                src: "/images/payment/belkart-internet-color.svg",
                alt: "Белкарт ИнтернетПароль",
                width: 370,
              },
              {
                src: "/images/payment/belkart-color.svg",
                alt: "Белкарт",
                width: 185,
              },
              {
                src: "/images/payment/webpay-color.svg",
                alt: "WEBPAY",
                width: 180,
              },
              {
                src: "/images/payment/erip-color.svg",
                alt: "ЕРИП",
                width: 140,
              },
              {
                src: "/images/payment/apple-pay.png",
                alt: "Apple Pay",
                width: 200,
              },
              {
                src: "/images/payment/samsung-pay.png",
                alt: "Samsung Pay",
                width: 400,
              },
            ].map((logo) => (
              <div className="payment-logo-cell" key={logo.src}>
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width}
                  height={200}
                  className="payment-logo"
                />
              </div>
            ))}
          </div>
        </div>
        <section className="payment-disclosure" aria-labelledby="payment-disclosure-title">
          <div className="payment-disclosure-intro"><h2 id="payment-disclosure-title">{paymentCopy.footerTitle}</h2><p>{paymentCopy.footerIntro}{" "}<a href="https://www.webpay.by" target="_blank" rel="noopener noreferrer">{paymentCopy.webpayLink}</a>.</p></div>
          <div className="payment-disclosure-details"><p>{paymentCopy.security}</p><p>{paymentCopy.receipt}</p><p>{paymentCopy.supportBeforePhone}{" "}<a href={`tel:${details.phone.replace(/[^+\d]/g, "")}`}>{details.phone}</a>{" "}{paymentCopy.supportBetween}{" "}<a href={`mailto:${details.email}`}>{details.email}</a>. {paymentCopy.supportAfter}</p><p>{paymentCopy.refundCard}</p></div>
        </section>
        <div className="footer-bottom">
          <span>{copy.footerCopyright}</span>
          <a href="#home">
            {copy.footerUp} <FaArrowRight aria-hidden="true" />
          </a>
        </div>
      </footer>


      {activeAdditionalCourse && (
        <div className="course-fullscreen">
          <section className="course-fullscreen-panel" role="dialog" aria-modal="true" aria-labelledby="additional-course-title">
            <button className="course-fullscreen-close" type="button" onClick={() => selectCourse(null)} aria-label={copy.courseClose}><FaTimes aria-hidden="true" /></button>
            <header className="course-detail-hero detail-base"><h2 id="additional-course-title">{activeAdditionalCourse.title}</h2><p>{activeAdditionalCourse.subtitle}</p></header>
            <div className="course-detail-body">
              {([["description", copy.courseDescriptionTitle], ["benefits", copy.courseBenefitsTitle], ["program", copy.courseProgram], ["tariffs", copy.courseTariffs], ["faq", copy.courseFaq], ["reviews", copy.navReviews]] as const).map(([key, title]) => activeAdditionalCourse[key] && <section className="course-detail-section" key={key}><h3>{title}</h3><p style={{ whiteSpace: "pre-line" }}>{activeAdditionalCourse[key]}</p></section>)}
              {activeAdditionalCourse.photos.length > 0 && <section className="course-detail-section additional-course-gallery"><h3>{copy.courseWorks}</h3><div className="additional-course-gallery-grid">{activeAdditionalCourse.photos.map((photo, index) => <a href={photo.src} key={`${photo.src}-${index}`} target="_blank" rel="noopener noreferrer" aria-label={`${copy.courseGalleryOpen}: ${index + 1}`}><Image src={photo.src} alt={photo.alt} width={320} height={320} unoptimized /></a>)}</div></section>}
              {activeAdditionalCourse.bookingUrl && <a className="button button-burgundy" href={activeAdditionalCourse.bookingUrl} target="_blank" rel="noopener noreferrer">{copy.courseBookingLink}</a>}
            </div>
          </section>
        </div>
      )}
      {activeCourse && (
        <div className="course-fullscreen">
          <section
            className="course-fullscreen-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-dialog-title"
          >
            <button
              className="course-fullscreen-close"
              type="button"
              onClick={() => {
                selectCourse(null);
                setStudentGalleryOpen(false);
              }}
              aria-label={copy.courseClose}
            >
              <FaTimes aria-hidden="true" />
            </button>
            <header
              className={`course-detail-hero ${activeCourse === "blonde" ? "detail-blonde" : "detail-base"}`}
            >
              <p className="eyebrow eyebrow-gold">
                {activeCourse === "blonde"
                  ? blonde.eyebrow
                  : brow.eyebrow}
              </p>
              <h2 id="course-dialog-title">
                {activeCourse === "blonde" ? blonde.title : brow.title}
              </h2>
              <p>
                {activeCourse === "blonde"
                  ? blonde.subtitle
                  : brow.subtitle}
              </p>
            </header>
            <div className="course-detail-body">
              {activeCourse === "blonde" ? (
                <>
                  <p className="course-detail-intro">
                    {blonde.intro}
                  </p>
                  {courseTopics.length > 0 && <section className="course-detail-section">
                    <p className="eyebrow eyebrow-burgundy">
                      {copy.courseProgram}
                    </p>
                    <ol className="course-dialog-lessons">
                      {courseTopics.map((lesson, index) => (
                        <li key={lesson.title}>
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <div>
                            <h3>{lesson.title}</h3>
                            <p className="course-dialog-topics">
                              {lesson.topics}
                            </p>
                            <p>{lesson.result}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>}
                  {blonde.audience.length > 0 && <section className="course-detail-section">
                    <h3>{copy.courseAudience}</h3>
                    <ul>
                      {blonde.audience.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </section>}
                  {courseFaq.length > 0 && <section className="course-detail-section course-dialog-faq">
                    <h3>{copy.courseFaq}</h3>
                    {courseFaq.map((item, index) => (
                      <div
                        className="course-modal-faq-item"
                        key={item.question}
                      >
                        <button
                          type="button"
                          aria-expanded={openCourseFaq === index}
                          onClick={() =>
                            setOpenCourseFaq((current) =>
                              current === index ? null : index,
                            )
                          }
                        >
                          {item.question}
                          <span aria-hidden="true">+</span>
                        </button>
                        <div
                          className={`course-modal-faq-answer${openCourseFaq === index ? " is-open" : ""}`}
                          style={{
                            maxHeight:
                              openCourseFaq === index
                                ? "var(--faq-answer-height)"
                                : "0px",
                          }}
                          ref={(element) => {
                            if (element)
                              element.style.setProperty(
                                "--faq-answer-height",
                                `${element.scrollHeight}px`,
                              );
                          }}
                        >
                          <p>{item.answer}</p>
                        </div>
                      </div>
                    ))}
                  </section>}
                  <p className="course-dialog-access">
                    {blonde.access}
                  </p>
                </>
              ) : (
                <>
                  <p className="course-detail-intro">
                    {brow.intro}
                  </p>
                  {baseCourseBenefits.length > 0 || brow.benefitsNote ? <section className="course-detail-section base-course-benefits-section">
                    <p className="eyebrow eyebrow-burgundy">
                      {copy.courseBenefitsEyebrow}
                    </p>
                    <h3>{copy.courseBenefits}</h3>
                    <ul className="base-course-benefits">
                      {baseCourseBenefits.map((item, index) => (
                        <li key={item}>
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          <p>{item}</p>
                        </li>
                      ))}
                    </ul>
                    <p className="base-course-benefits-note">
                      {brow.benefitsNote}
                    </p>
                  </section> : null}
                  {baseCourseModules.length > 0 ? <section className="course-detail-section base-course-program">
                    <p className="eyebrow eyebrow-burgundy">
                      {copy.courseProgramEyebrow}
                    </p>
                    <h3>{copy.courseModules}</h3>
                    {baseCourseModules.map((module, index) => (
                      <div className="base-course-module" key={module.title}>
                        <button
                          type="button"
                          aria-expanded={openBaseModule === index}
                          onClick={() =>
                            setOpenBaseModule((current) =>
                              current === index ? null : index,
                            )
                          }
                        >
                          <span>
                            {copy.courseModule} {String(index + 1).padStart(2, "0")}
                          </span>
                          <strong>{module.title}</strong>
                          <i aria-hidden="true">+</i>
                        </button>
                        <div
                          className={`base-course-module-content${openBaseModule === index ? " is-open" : ""}`}
                          style={{
                            maxHeight:
                              openBaseModule === index
                                ? "var(--faq-answer-height)"
                                : "0px",
                          }}
                          ref={(element) => {
                            if (element)
                              element.style.setProperty(
                                "--faq-answer-height",
                                `${element.scrollHeight}px`,
                              );
                          }}
                        >
                          <ul>
                            {module.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </section> : null}
                  {baseCourseTariffs.length > 0 ? <section className="course-detail-section base-course-tariffs">
                    <p className="eyebrow eyebrow-burgundy">{copy.courseTariffsEyebrow}</p>
                    <h3>{copy.courseTariffs}</h3>
                    <div className="base-course-tariff-grid">
                      {baseCourseTariffs.map((tariff) => (
                        <article
                          className="base-course-tariff"
                          key={tariff.name}
                        >
                          <p className="eyebrow eyebrow-burgundy">
                            {tariff.name}
                          </p>
                          <h4>{tariff.price}</h4>
                          <ul>
                            <li>{tariff.demoModels}</li>
                            <li>{tariff.practice}</li>
                            {tariff.extras.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                          <a
                            className="button button-burgundy"
                            href={brow.bookingUrl || telegramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {copy.courseBookTariff} {tariff.name}{" "}
                            <FaArrowRight aria-hidden="true" />
                          </a>
                        </article>
                      ))}
                    </div>
                  </section> : null}
                  {baseCourseFaq.length > 0 ? <section className="course-detail-section course-dialog-faq">
                    <h3>{copy.courseFaq}</h3>
                    {baseCourseFaq.map((item, index) => (
                      <div
                        className="course-modal-faq-item"
                        key={item.question}
                      >
                        <button
                          type="button"
                          aria-expanded={openCourseFaq === index}
                          onClick={() =>
                            setOpenCourseFaq((current) =>
                              current === index ? null : index,
                            )
                          }
                        >
                          {item.question}
                          <span aria-hidden="true">+</span>
                        </button>
                        <div
                          className={`course-modal-faq-answer${openCourseFaq === index ? " is-open" : ""}`}
                          style={{
                            maxHeight:
                              openCourseFaq === index
                                ? "var(--faq-answer-height)"
                                : "0px",
                          }}
                          ref={(element) => {
                            if (element)
                              element.style.setProperty(
                                "--faq-answer-height",
                                `${element.scrollHeight}px`,
                              );
                          }}
                        >
                          <p>{item.answer}</p>
                        </div>
                      </div>
                    ))}
                  </section> : null}
                </>
              )}
              {(studentWorkImages.length > 0 || courseReviews.length > 0) && <section className="course-detail-section course-student-gallery">
                <p className="eyebrow eyebrow-burgundy">{copy.courseResultsEyebrow}</p>
                <div className="student-proof-grid">
                  {studentWorkImages.length > 0 && (
                    <div className="student-proof-block">
                      <h3>{copy.courseWorks}</h3>
                      <p>{copy.courseGallery}</p>
                      <button
                        className="student-photo-slide"
                        type="button"
                        onClick={() => {
                          if (suppressStudentWorkClickRef.current) {
                            suppressStudentWorkClickRef.current = false;
                            return;
                          }
                          setStudentGalleryOpen(true);
                        }}
                        onTouchStart={startStudentWorkSwipe}
                        onTouchEnd={endStudentWorkSwipe}
                        aria-label={copy.courseGalleryOpen}
                      >
                        <Image
                          key={studentPhotoIndex}
                          src={
                            studentWorkImages[
                              studentPhotoIndex % studentWorkImages.length
                            ].src
                          }
                          alt={
                            studentWorkImages[
                              studentPhotoIndex % studentWorkImages.length
                            ].alt
                          }
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 42vw"
                        />
                      </button>
                      <div className="student-carousel-controls">
                        <button
                          type="button"
                          aria-label={copy.coursePreviousWork}
                          onClick={() =>
                            setStudentPhotoIndex(
                              (index) =>
                                (index - 1 + studentWorkImages.length) %
                                studentWorkImages.length,
                            )
                          }
                          disabled={studentWorkImages.length < 2}
                        >
                          <FaChevronLeft />
                        </button>
                        <span>
                          {(studentPhotoIndex % studentWorkImages.length) + 1} /{" "}
                          {studentWorkImages.length}
                        </span>
                        <button
                          type="button"
                          aria-label={copy.courseNextWork}
                          onClick={() =>
                            setStudentPhotoIndex(
                              (index) => (index + 1) % studentWorkImages.length,
                            )
                          }
                          disabled={studentWorkImages.length < 2}
                        >
                          <FaChevronRight />
                        </button>
                      </div>
                    </div>
                  )}
                  {courseReviews.length > 0 && <div className="student-proof-block">
                    <h3>{copy.courseReviews}</h3>
                    <p>
                      {activeCourse === "blonde"
                        ? "BLONDE FORMULA"
                        : "BROW STYLIST"}
                    </p>
                    <article
                      className="student-review-slide"
                      key={`${activeCourse}-${studentReviewIndex}`}
                      onTouchStart={startStudentReviewSwipe}
                      onTouchEnd={endStudentReviewSwipe}
                      aria-live="polite"
                    >
                      <span className="student-review-mark" aria-hidden="true">
                        “
                      </span>
                      <blockquote>
                        {
                          courseReviews[
                            studentReviewIndex % courseReviews.length
                          ]
                        }
                      </blockquote>
                      <small>
                        {copy.courseReviewLabel} {(studentReviewIndex % courseReviews.length) + 1}{" "}
                        {copy.courseReviewOf} {courseReviews.length}
                      </small>
                    </article>
                    <div className="student-carousel-controls">
                      <button
                        type="button"
                        aria-label={copy.coursePreviousReview}
                        disabled={courseReviews.length < 2}
                        onClick={() =>
                          setStudentReviewIndex(
                            (index) =>
                              (index - 1 + courseReviews.length) %
                              courseReviews.length,
                          )
                        }
                      >
                        <FaChevronLeft />
                      </button>
                      <span>
                        {(studentReviewIndex % courseReviews.length) + 1} /{" "}
                        {courseReviews.length}
                      </span>
                      <button
                        type="button"
                        aria-label={copy.courseNextReview}
                        disabled={courseReviews.length < 2}
                        onClick={() =>
                          setStudentReviewIndex(
                            (index) => (index + 1) % courseReviews.length,
                          )
                        }
                      >
                        <FaChevronRight />
                      </button>
                    </div>
                  </div>}
                </div>
              </section>}
              <section className="course-detail-cta">
                <div>
                  <p className="eyebrow eyebrow-gold">{copy.courseConsultEyebrow}</p>
                  <h3>{copy.courseConsultTitle}</h3>
                  <p>
                    {copy.courseConsultDescription}
                  </p>
                </div>
                <a
                  className="button button-gold"
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {copy.courseConsultButton} <FaTelegramPlane aria-hidden="true" />
                </a>
              </section>
              {activeCourse === "blonde" && (
                <div className="course-detail-booking">
                  <a
                    className="button button-burgundy course-detail-book"
                    href="/checkout/blonde-formula"
                    onClick={() => {
                      selectCourse(null);
                    }}
                  >
                    {copy.courseBooking}{blondeCurrency && ` · ${formatCourseAmount(blonde.price, blondeCurrency)}`}{" "}
                    <FaArrowRight aria-hidden="true" />
                  </a>
                  <p className="course-payment-links">
                    <a href="/payment-and-refunds">{copy.coursePaymentLink}</a>
                    <span aria-hidden="true"> · </span>
                    <a href="/legal/public-contract" target="_blank" rel="noopener noreferrer">
                      {copy.courseContractLink}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </section>
          {studentGalleryOpen &&
            studentWorkImages.length > 0 && (
              <div
                className="student-gallery-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={copy.courseGalleryLabel}
                onTouchStart={startStudentWorkSwipe}
                onTouchEnd={endStudentWorkSwipe}
              >
                <button
                  className="student-gallery-close"
                  type="button"
                  aria-label={copy.courseGalleryClose}
                  onClick={() => setStudentGalleryOpen(false)}
                >
                  <FaTimes />
                </button>
                <button
                  className="portfolio-lightbox-arrow portfolio-lightbox-previous"
                  type="button"
                  aria-label={copy.coursePreviousWork}
                  onClick={() =>
                    setStudentPhotoIndex(
                      (index) =>
                        (index - 1 + studentWorkImages.length) %
                        studentWorkImages.length,
                    )
                  }
                  disabled={studentWorkImages.length < 2}
                >
                  <FaChevronLeft />
                </button>
                <div className="student-gallery-empty">
                  <Image
                    key={studentPhotoIndex}
                    src={
                      studentWorkImages[
                        studentPhotoIndex % studentWorkImages.length
                      ].src
                    }
                    alt={
                      studentWorkImages[
                        studentPhotoIndex % studentWorkImages.length
                      ].alt
                    }
                    fill
                    unoptimized
                    sizes="90vw"
                  />
                </div>
                <button
                  className="portfolio-lightbox-arrow portfolio-lightbox-next"
                  type="button"
                  aria-label={copy.courseNextWork}
                  onClick={() =>
                    setStudentPhotoIndex(
                      (index) => (index + 1) % studentWorkImages.length,
                    )
                  }
                  disabled={studentWorkImages.length < 2}
                >
                  <FaChevronRight />
                </button>
              </div>
            )}
        </div>
      )}
    </main>
  );
}
