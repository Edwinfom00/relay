import { AuthLayoutView } from "@/modules/auth/ui/views/auth-layout-view"

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <AuthLayoutView>{children}</AuthLayoutView>
}
