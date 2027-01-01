import type { IconType } from "react-icons"
import {
  PiAirplaneTiltFill,
  PiBriefcaseFill,
  PiCodeBold,
  PiFolderSimpleFill,
  PiGraduationCapFill,
  PiHeartFill,
  PiHouseSimpleFill,
  PiReceiptFill,
  PiShoppingCartSimpleFill,
  PiUsersFill,
} from "react-icons/pi"
import type { FolderIcon } from "@/lib/mail-folders"

export const MAIL_FOLDER_ICONS: Record<FolderIcon, IconType> = {
  folder: PiFolderSimpleFill,
  briefcase: PiBriefcaseFill,
  receipt: PiReceiptFill,
  users: PiUsersFill,
  cart: PiShoppingCartSimpleFill,
  plane: PiAirplaneTiltFill,
  graduation: PiGraduationCapFill,
  code: PiCodeBold,
  heart: PiHeartFill,
  home: PiHouseSimpleFill,
}
