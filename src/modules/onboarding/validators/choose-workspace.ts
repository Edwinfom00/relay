import { z } from "zod"
import { INVITATION_CODE_LENGTH } from "@/lib/invitation-code"
import {
  isWorkspaceAddress,
  WORKSPACE_ADDRESS_MAX_LENGTH,
} from "@/lib/workspace-address"
import { isWorkspaceLogo } from "@/lib/workspace-logo"
import {
  ONBOARDING_VALIDATION_MESSAGES,
  ORGANIZATION_NAME_MAX_LENGTH,
} from "@/modules/onboarding/constants/steps"
import { WORKSPACE_CHOICES } from "@/modules/onboarding/constants/workspace-choices"

const INVITATION_CODE_PATTERN = new RegExp(`^\\d{${INVITATION_CODE_LENGTH}}$`)

export const chooseWorkspaceSchema = z
  .object({
    choice: z.enum(WORKSPACE_CHOICES),
    organizationName: z
      .string()
      .trim()
      .max(
        ORGANIZATION_NAME_MAX_LENGTH,
        ONBOARDING_VALIDATION_MESSAGES.organizationNameTooLong
      ),
    address: z.string().max(WORKSPACE_ADDRESS_MAX_LENGTH),
    logo: z
      .string()
      .refine(isWorkspaceLogo, ONBOARDING_VALIDATION_MESSAGES.logoInvalid),
    invitationCode: z.string().max(INVITATION_CODE_LENGTH),
  })
  .refine(
    ({ choice, organizationName }) =>
      choice !== "create" || organizationName.length > 0,
    {
      path: ["organizationName"],
      message: ONBOARDING_VALIDATION_MESSAGES.organizationNameRequired,
    }
  )
  .refine(
    ({ choice, address }) =>
      choice !== "create" || isWorkspaceAddress(address),
    {
      path: ["address"],
      message: ONBOARDING_VALIDATION_MESSAGES.addressInvalid,
    }
  )
  .refine(
    ({ choice, invitationCode }) =>
      choice !== "join" ||
      invitationCode === "" ||
      INVITATION_CODE_PATTERN.test(invitationCode),
    {
      path: ["invitationCode"],
      message: ONBOARDING_VALIDATION_MESSAGES.invitationCodeIncomplete,
    }
  )

export type ChooseWorkspaceValues = z.infer<typeof chooseWorkspaceSchema>
