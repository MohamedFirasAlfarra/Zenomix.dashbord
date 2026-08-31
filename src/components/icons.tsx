import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { config, type IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faCircleExclamation, faTriangleExclamation, faArrowLeft, faArrowRight,
  faUpRightFromSquare, faAward, faBaby, faEuroSign, faChartColumn, faBell,
  faRobot, faBriefcase, faBuilding, faCalculator, faCalendar, faCalendarDays,
  faCalendarWeek, faCheck, faCheckDouble, faCircleCheck, faSquareCheck,
  faChevronDown, faChevronLeft, faChevronRight, faCircle, faClipboardList,
  faClock, faMugHot, faCompass, faCopy, faTurnDown, faDownload, faPenToSquare,
  faEye, faEyeSlash, faFileExcel, faFileLines, faFilter, faFolderTree,
  faFolderClosed, faGlobe, faGraduationCap, faHashtag, faHeartPulse,
  faClockRotateLeft, faHouse, faImage, faCircleInfo, faLayerGroup,
  faTableColumns, faSpinner, faLock, faRightFromBracket, faEnvelope,
  faLocationDot, faBars, faComment, faDesktop, faMoon, faEllipsis,
  faEllipsisVertical, faLocationArrow, faUmbrellaBeach, faPaperclip, faPhone,
  faPhoneVolume, faPlay, faPlus, faPrint, faArrowsRotate, faRotateLeft,
  faScaleBalanced, faScroll, faMagnifyingGlass, faMagnifyingGlassMinus,
  faPaperPlane, faShield, faShieldHalved, faFaceSmile, faWandMagicSparkles,
  faSquare, faSun, faCloudSun, faTag, faTrash, faArrowTrendUp, faUpload,
  faUser, faCircleUser, faUsers, faLinkSlash, faXmark, faCircleXmark,
  faTruck, faBolt, faIndustry, faHospital, faFlask, faStore, faLandmark,
} from '@fortawesome/free-solid-svg-icons';

/**
 * ICON-SCHICHT
 * =============================================================
 * Warum diese Datei existiert:
 *
 * Das Projekt verwendete an rund 500 Stellen Icons aus einer anderen Bibliothek.
 * Ein direkter Austausch hätte jede dieser Stellen berührt – mit
 * entsprechendem Risiko für Tippfehler und übersehene Aufrufe.
 *
 * Stattdessen exportiert dieses Modul Komponenten mit exakt denselben
 * Namen und derselben Signatur, nur mit FontAwesome als Unterbau.
 * Dadurch war lediglich die Import-Zeile in 26 Dateien anzupassen:
 *
 *   - import { Users } from 'lucide-react';
 *   + import { Users } from './icons';
 *
 * Nebeneffekt: Ein künftiger Wechsel der Icon-Bibliothek betrifft
 * wieder nur diese eine Datei.
 *
 * WICHTIG – autoAddCss:
 * FontAwesome schleust standardmäßig eigenes CSS in den <head> ein.
 * Dieses CSS ist nicht in einem Tailwind-Layer und würde deshalb die
 * Größenklassen (h-4 w-4) überstimmen – alle Icons wären gleich groß.
 * Deshalb wird das Einschleusen abgeschaltet; die Größe steuern
 * ausschließlich die Tailwind-Klassen an der jeweiligen Verwendung.
 *
 * Datenschutz: Die Icons kommen als npm-Paket aus dem eigenen Bundle.
 * Das FontAwesome-CDN wird bewusst NICHT verwendet – es würde die
 * IP-Adresse der Beschäftigten an einen Drittanbieter übertragen und
 * damit denselben Fehler wiederholen, der bei Google Fonts und den
 * Unsplash-Avataren bereits behoben wurde.
 */

config.autoAddCss = false;

export interface IconProps {
  className?: string;
  /** Für rein dekorative Icons; Standard ist bereits aria-hidden */
  title?: string;
}

/** Erzeugt aus einer FontAwesome-Definition eine Komponente im gewohnten Stil. */
const make = (icon: IconDefinition, displayName: string) => {
  const Component = ({ className, title }: IconProps) => (
    <FontAwesomeIcon
      icon={icon}
      className={className}
      title={title}
      /* Icons sind hier durchgehend dekorativ – die Bedeutung steht im
         begleitenden Text oder im aria-label des Elternelements. */
      aria-hidden={title ? undefined : true}
    />
  );
  // Hilft beim Lesen der React-Entwicklerwerkzeuge: sonst hießen alle
  // 98 Komponenten gleich.
  Component.displayName = displayName;
  return Component;
};

/* ---- Hinweise und Status ---- */
export const AlertCircle = make(faCircleExclamation, 'AlertCircle');
export const AlertTriangle = make(faTriangleExclamation, 'AlertTriangle');
export const Info = make(faCircleInfo, 'Info');
export const CheckCircle2 = make(faCircleCheck, 'CheckCircle2');
export const XCircle = make(faCircleXmark, 'XCircle');
export const Check = make(faCheck, 'Check');
export const CheckCheck = make(faCheckDouble, 'CheckCheck');
export const CheckSquare = make(faSquareCheck, 'CheckSquare');
export const Circle = make(faCircle, 'Circle');
export const X = make(faXmark, 'X');

/* ---- Navigation und Richtung ---- */
export const ArrowLeft = make(faArrowLeft, 'ArrowLeft');
export const ArrowRight = make(faArrowRight, 'ArrowRight');
export const ArrowUpRight = make(faUpRightFromSquare, 'ArrowUpRight');
export const ExternalLink = make(faUpRightFromSquare, 'ExternalLink');
export const ChevronDown = make(faChevronDown, 'ChevronDown');
export const ChevronLeft = make(faChevronLeft, 'ChevronLeft');
export const ChevronRight = make(faChevronRight, 'ChevronRight');
export const CornerDownLeft = make(faTurnDown, 'CornerDownLeft');
export const Menu = make(faBars, 'Menu');
export const Home = make(faHouse, 'Home');
export const Compass = make(faCompass, 'Compass');
export const Navigation = make(faLocationArrow, 'Navigation');
export const MoreHorizontal = make(faEllipsis, 'MoreHorizontal');
export const MoreVertical = make(faEllipsisVertical, 'MoreVertical');

/* ---- Bereiche der Anwendung ---- */
export const LayoutDashboard = make(faTableColumns, 'LayoutDashboard');
export const Users = make(faUsers, 'Users');
export const User = make(faUser, 'User');
export const UserCircle2 = make(faCircleUser, 'UserCircle2');
export const Building = make(faBuilding, 'Building');
export const Building2 = make(faBuilding, 'Building2');
export const Briefcase = make(faBriefcase, 'Briefcase');
export const Calculator = make(faCalculator, 'Calculator');
export const BadgeEuro = make(faEuroSign, 'BadgeEuro');
export const BarChart3 = make(faChartColumn, 'BarChart3');
export const ScrollText = make(faScroll, 'ScrollText');
export const Scale = make(faScaleBalanced, 'Scale');
export const FolderKanban = make(faFolderTree, 'FolderKanban');
export const FolderLock = make(faFolderClosed, 'FolderLock');
export const Layers = make(faLayerGroup, 'Layers');
export const ClipboardList = make(faClipboardList, 'ClipboardList');

/* ---- Zeit und Kalender ---- */
export const Clock = make(faClock, 'Clock');
export const Clock3 = make(faClock, 'Clock3');
export const History = make(faClockRotateLeft, 'History');
export const Calendar = make(faCalendar, 'Calendar');
export const CalendarDays = make(faCalendarDays, 'CalendarDays');
export const CalendarRange = make(faCalendarWeek, 'CalendarRange');
export const Coffee = make(faMugHot, 'Coffee');
export const Sun = make(faSun, 'Sun');
export const Sunset = make(faCloudSun, 'Sunset');
export const Moon = make(faMoon, 'Moon');
export const Palmtree = make(faUmbrellaBeach, 'Palmtree');

/* ---- Dateien und Dokumente ---- */
export const FileText = make(faFileLines, 'FileText');
export const FileSpreadsheet = make(faFileExcel, 'FileSpreadsheet');
export const Image = make(faImage, 'Image');
export const Paperclip = make(faPaperclip, 'Paperclip');
export const Download = make(faDownload, 'Download');
export const Upload = make(faUpload, 'Upload');
export const Printer = make(faPrint, 'Printer');
export const Copy = make(faCopy, 'Copy');
export const Tag = make(faTag, 'Tag');
export const Hash = make(faHashtag, 'Hash');

/* ---- Aktionen ---- */
export const Plus = make(faPlus, 'Plus');
export const Edit2 = make(faPenToSquare, 'Edit2');
export const Trash2 = make(faTrash, 'Trash2');
export const Search = make(faMagnifyingGlass, 'Search');
export const SearchX = make(faMagnifyingGlassMinus, 'SearchX');
export const Filter = make(faFilter, 'Filter');
export const RefreshCw = make(faArrowsRotate, 'RefreshCw');
export const RotateCcw = make(faRotateLeft, 'RotateCcw');
export const Play = make(faPlay, 'Play');
export const Square = make(faSquare, 'Square');
export const Send = make(faPaperPlane, 'Send');
export const Loader2 = make(faSpinner, 'Loader2');

/* ---- Sicherheit ---- */
export const Shield = make(faShield, 'Shield');
export const ShieldCheck = make(faShieldHalved, 'ShieldCheck');
/* Bewusst ein Warndreieck statt eines Schildes: der Eintrag meldet einen
   Verstoß, kein Schutzmerkmal – das soll optisch unterscheidbar sein. */
export const ShieldAlert = make(faTriangleExclamation, 'ShieldAlert');
export const Lock = make(faLock, 'Lock');
export const Eye = make(faEye, 'Eye');
export const EyeOff = make(faEyeSlash, 'EyeOff');
export const LogOut = make(faRightFromBracket, 'LogOut');

/* ---- Kommunikation ---- */
export const Bell = make(faBell, 'Bell');
export const Mail = make(faEnvelope, 'Mail');
export const MessageSquare = make(faComment, 'MessageSquare');
export const Phone = make(faPhone, 'Phone');
export const PhoneCall = make(faPhoneVolume, 'PhoneCall');
export const Globe = make(faGlobe, 'Globe');

/* ---- Sonstiges ---- */
export const MapPin = make(faLocationDot, 'MapPin');
export const Bot = make(faRobot, 'Bot');
export const Sparkles = make(faWandMagicSparkles, 'Sparkles');
export const Award = make(faAward, 'Award');
export const GraduationCap = make(faGraduationCap, 'GraduationCap');
export const HeartPulse = make(faHeartPulse, 'HeartPulse');
export const Baby = make(faBaby, 'Baby');
export const Smile = make(faFaceSmile, 'Smile');
export const TrendingUp = make(faArrowTrendUp, 'TrendingUp');
export const Monitor = make(faDesktop, 'Monitor');
export const WifiOff = make(faLinkSlash, 'WifiOff');

/* ---- Firmen-Ikonen ---- */
export const Truck = make(faTruck, 'Truck');
export const Bolt = make(faBolt, 'Bolt');
export const Industry = make(faIndustry, 'Industry');
export const Hospital = make(faHospital, 'Hospital');
export const Flask = make(faFlask, 'Flask');
export const Store = make(faStore, 'Store');
export const Landmark = make(faLandmark, 'Landmark');
