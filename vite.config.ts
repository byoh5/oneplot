import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function withTrailingSlash(pathValue: string): string {
  return pathValue.endsWith('/') ? pathValue : `${pathValue}/`
}

function resolveBasePath(): string {
  if (process.env.BASE_PATH) {
    return withTrailingSlash(process.env.BASE_PATH)
  }

  if (process.env.GITHUB_ACTIONS !== 'true') {
    return '/'
  }

  const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]

  if (!repositoryName || repositoryName.endsWith('.github.io')) {
    return '/'
  }

  return `/${repositoryName}/`
}

export default defineConfig({
  plugins: [react()],
  base: resolveBasePath(),
})
