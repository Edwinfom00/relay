import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { emailOTP } from "better-auth/plugins/email-otp"
import { organization } from "better-auth/plugins/organization"
import { db } from "@/db"
import {
  ACCEPT_INVITATION_PATH,
  EMAIL_VERIFICATION_PURPOSE,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  RESET_PASSWORD_EXPIRES_IN_SECONDS,
  UNUSED_CODE_PATHS,
  VERIFICATION_CODE_EXPIRES_IN_SECONDS,
  VERIFICATION_CODE_LENGTH,
} from "@/modules/auth/constants"
import {
  notifyNewSignIn,
  notifyPasswordChanged,
  notifyResetPassword,
  notifyVerificationCode,
  notifyWelcome,
  notifyWorkspaceInvitation,
} from "@/modules/auth/server/notifications"
import {
  DEFAULT_WORKSPACE_TYPE,
  INVITATION_EXPIRES_IN_HOURS,
  PERSONAL_WORKSPACE_TYPE,
  WORKSPACE_ERROR_MESSAGES,
  WORKSPACE_OWNER_ROLE,
} from "@/modules/workspaces/constants"
import {
  issueInvitationCode,
  restoreWorkspace,
} from "@/modules/workspaces/server"

const ONE_DAY_IN_SECONDS = 60 * 60 * 24

function assertNotPersonalWorkspace(workspace: Record<string, unknown>) {
  if (workspace.type !== PERSONAL_WORKSPACE_TYPE) return
  throw new APIError("FORBIDDEN", {
    code: WORKSPACE_ERROR_MESSAGES.personalWorkspaceLocked,
    message: "A personal workspace cannot be shared or deleted.",
  })
}

export const auth = betterAuth({
  appName: "Relay",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  disabledPaths: [...UNUSED_CODE_PATHS, ACCEPT_INVITATION_PATH],
  database: drizzleAdapter(db, { provider: "pg", transaction: true }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    resetPasswordTokenExpiresIn: RESET_PASSWORD_EXPIRES_IN_SECONDS,
    sendResetPassword: ({ user, url }) => notifyResetPassword(user, url),
    onPasswordReset: ({ user }) => notifyPasswordChanged(user),
    revokeSessionsOnPasswordReset: true,
  },
  emailVerification: {
    afterEmailVerification: (user) => notifyWelcome(user),
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account",
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  account: {
    encryptOAuthTokens: true,
  },
  session: {
    expiresIn: ONE_DAY_IN_SECONDS * 7,
    updateAge: ONE_DAY_IN_SECONDS,
  },
  advanced: {
    database: {
      joins: true,
    },
  },
  rateLimit: {
    storage: "database",
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          if (user.emailVerified) await notifyWelcome(user)
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          await restoreWorkspace(session.id, session.userId)
          await notifyNewSignIn(session)
        },
      },
    },
  },
  plugins: [
    emailOTP({
      otpLength: VERIFICATION_CODE_LENGTH,
      expiresIn: VERIFICATION_CODE_EXPIRES_IN_SECONDS,
      storeOTP: "encrypted",
      disableSignUp: true,
      sendVerificationOnSignUp: true,
      sendVerificationOTP: async ({ email, otp, type }) => {
        if (type !== EMAIL_VERIFICATION_PURPOSE) return
        await notifyVerificationCode(email, otp)
      },
    }),
    organization({
      creatorRole: WORKSPACE_OWNER_ROLE,
      requireEmailVerificationOnInvitation: true,
      invitationExpiresIn: INVITATION_EXPIRES_IN_HOURS * 60 * 60,
      sendInvitationEmail: async ({ id, email, organization, inviter }) => {
        await notifyWorkspaceInvitation({
          email,
          code: await issueInvitationCode(id),
          inviterName: inviter.user.name,
          workspaceName: organization.name,
          expiresInHours: INVITATION_EXPIRES_IN_HOURS,
        })
      },
      schema: {
        organization: {
          additionalFields: {
            type: {
              type: "string",
              required: true,
              input: false,
              defaultValue: DEFAULT_WORKSPACE_TYPE,
            },
          },
        },
      },
      organizationHooks: {
        beforeCreateInvitation: async ({ organization }) => {
          assertNotPersonalWorkspace(organization)
        },
        beforeDeleteOrganization: async ({ organization }) => {
          assertNotPersonalWorkspace(organization)
        },
      },
    }),
    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
