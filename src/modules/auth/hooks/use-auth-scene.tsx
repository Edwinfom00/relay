"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { AuthScene } from "@/modules/auth/@types"
import { EMPTY_AUTH_SCENE } from "@/modules/auth/constants/scenes"

type AuthSceneContextValue = {
  scene: AuthScene
  setScene: (scene: AuthScene) => void
}

const AuthSceneContext = createContext<AuthSceneContextValue | null>(null)

export function AuthSceneProvider({ children }: { children: React.ReactNode }) {
  const [scene, setScene] = useState(EMPTY_AUTH_SCENE)

  return (
    <AuthSceneContext value={{ scene, setScene }}>{children}</AuthSceneContext>
  )
}

function useAuthSceneContext() {
  const context = useContext(AuthSceneContext)
  if (!context) {
    throw new Error("useAuthScene must be used within AuthSceneProvider")
  }
  return context
}

export function useAuthScene() {
  return useAuthSceneContext().scene
}

export function usePublishAuthScene({
  address = EMPTY_AUTH_SCENE.address,
  code = EMPTY_AUTH_SCENE.code,
  notchCount = EMPTY_AUTH_SCENE.notchCount,
  isComplete = EMPTY_AUTH_SCENE.isComplete,
}: Partial<AuthScene>) {
  const { setScene } = useAuthSceneContext()

  useEffect(() => {
    setScene({ address, code, notchCount, isComplete })
    return () => setScene(EMPTY_AUTH_SCENE)
  }, [setScene, address, code, notchCount, isComplete])
}
