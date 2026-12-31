export const INVITATION_CODE_LENGTH = 8

export const INVITATION_CODE_GROUP_LENGTH = 4

export function formatInvitationCode(code: string) {
  return `${code.slice(0, INVITATION_CODE_GROUP_LENGTH)} ${code.slice(INVITATION_CODE_GROUP_LENGTH)}`
}
