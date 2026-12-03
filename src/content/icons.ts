import {
  Building2,
  CalendarCheck,
  Car,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Gauge,
  Package,
  QrCode,
  ReceiptIndianRupee,
  RotateCcw,
  ShieldCheck,
  Truck,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

/** Icons the admin panel can pick for steps and modules. Add one here to make it selectable. */
export const ICONS = {
  "building": Building2,
  "calendar-check": CalendarCheck,
  "car": Car,
  "circle-check": CircleCheck,
  "clipboard-check": ClipboardCheck,
  "clipboard-list": ClipboardList,
  "file-text": FileText,
  "gauge": Gauge,
  "package": Package,
  "qr-code": QrCode,
  "receipt": ReceiptIndianRupee,
  "rotate-ccw": RotateCcw,
  "shield-check": ShieldCheck,
  "truck": Truck,
  "users": Users,
  "wallet": Wallet,
  "wrench": Wrench,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as [IconName, ...IconName[]];
