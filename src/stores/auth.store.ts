import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { login as requestLogin, type LoginCredentials } from '@/services'
import { clearToken, getToken, setToken } from '@/lib/authToken'
import { decodeJwt } from '@/lib/jwt'
import type { JwtClaims } from '@/types/auth'

function claimsFromToken(token: string | null): JwtClaims | null {
  return token ? decodeJwt(token) : null
}

// exp del JWT viene en segundos desde epoch (estándar), Date.now() en milisegundos.
function isExpired(claims: JwtClaims | null): boolean {
  return !claims || claims.exp * 1000 <= Date.now()
}

export const useAuthStore = defineStore('auth', () => {
  // Un token vencido guardado de una sesión anterior se descarta al arrancar — sin esto,
  // isAuthenticated quedaba en true (el token seguía ahí) y la app mostraba Home con una sesión
  // muerta hasta que la primera llamada real al backend respondía 401 y recién ahí redirigía.
  const initialToken = getToken()
  const initialClaims = claimsFromToken(initialToken)
  if (initialToken && isExpired(initialClaims)) clearToken()

  const token = ref<string | null>(isExpired(initialClaims) ? null : initialToken)
  const claims = ref<JwtClaims | null>(isExpired(initialClaims) ? null : initialClaims)

  const isAuthenticated = computed(() => token.value !== null)
  const role = computed(() => claims.value?.role ?? null)
  // Los tokens emitidos antes del claim no lo traen: sin él se trata como rol normal.
  const isSystemRole = computed(() => claims.value?.isSystemRole === true)
  const userName = computed(() => claims.value?.name ?? null)
  // Solo para consultas al backend: nunca se muestra en pantalla.
  const userId = computed(() => (claims.value?.sub ? Number(claims.value.sub) : null))
  const permissions = computed<string[]>(() => claims.value?.permissions ?? [])
  const allowedAllProjects = computed(() => claims.value?.allowedAllProjects ?? false)
  const projectIds = computed<number[]>(() => claims.value?.projectIds ?? [])

  async function login(credentials: LoginCredentials, remember = false): Promise<void> {
    const issuedToken = await requestLogin(credentials)
    setToken(issuedToken, remember)
    token.value = issuedToken
    claims.value = claimsFromToken(issuedToken)
  }

  function logout(): void {
    clearToken()
    token.value = null
    claims.value = null
  }

  function validateSession(): boolean {
    if (token.value && isExpired(claims.value)) logout()
    return isAuthenticated.value
  }

  return {
    token,
    isAuthenticated,
    role,
    isSystemRole,
    userName,
    userId,
    permissions,
    allowedAllProjects,
    projectIds,
    login,
    logout,
    validateSession,
  }
})
