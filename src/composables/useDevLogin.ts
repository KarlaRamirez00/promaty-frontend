export interface DevLogin {
  email: string
  password: string
}

// Atajo de desarrollo: solo existe con `npm run dev` y si ambas variables están definidas en `.env`.
// Las credenciales nunca viven en el código, y en el build de producción esta rama se elimina.
export function useDevLogin(): DevLogin | null {
  if (!import.meta.env.DEV) return null
  const email = import.meta.env.VITE_DEV_LOGIN_EMAIL
  const password = import.meta.env.VITE_DEV_LOGIN_PASSWORD
  return email && password ? { email, password } : null
}
