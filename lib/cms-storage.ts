import fs from 'node:fs/promises'
import path from 'node:path'
import { parseSource, serializeEntry } from 'v0-cms/core'
import { catalogSchema, normalizeCatalogForSave, type CmsCatalog } from '@/lib/cms-schema'

const CATALOG_RELATIVE_PATH = '.v0-cms/catalog/portfolio.md'
const DEFAULT_GITHUB_REPO = 'harshalsawatkar/perry-ai'
const DEFAULT_GITHUB_BRANCH = 'main'

export type StorageMode = 'github' | 'local' | 'unconfigured'

export type CatalogLoadResult = {
  mode: Exclude<StorageMode, 'unconfigured'>
  catalog: CmsCatalog
  sha: string | null
  repo?: string
  branch?: string
}

export type CatalogSaveResult = {
  mode: Exclude<StorageMode, 'unconfigured'>
  sha: string | null
  commitSha?: string
  commitUrl?: string
  repo?: string
  branch?: string
}

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim()
  if (!token) return null
  const repo = (process.env.GITHUB_REPO?.trim() || DEFAULT_GITHUB_REPO).replace(/^\/+|\/+$/g, '')
  const branch = process.env.GITHUB_BRANCH?.trim() || DEFAULT_GITHUB_BRANCH
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    throw new Error('GITHUB_REPO must match "owner/repo".')
  }
  return { token, repo, branch }
}

export function getStorageMode(): StorageMode {
  if (process.env.GITHUB_TOKEN?.trim()) return 'github'
  if (process.env.NODE_ENV !== 'production') return 'local'
  return 'unconfigured'
}

function parseCatalogMarkdown(raw: string): CmsCatalog {
  const { data } = parseSource(raw)
  return catalogSchema.parse(data)
}

function githubApiUrl(repo: string, filePath: string, ref?: string): string {
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/')
  const base = `https://api.github.com/repos/${repo}/contents/${encodedPath}`
  return ref ? `${base}?ref=${encodeURIComponent(ref)}` : base
}

async function readFromGitHub(): Promise<CatalogLoadResult> {
  const cfg = getGitHubConfig()
  if (!cfg) throw new Error('GITHUB_TOKEN is not configured.')
  const res = await fetch(githubApiUrl(cfg.repo, CATALOG_RELATIVE_PATH, cfg.branch), {
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    cache: 'no-store',
  })
  if (!res.ok) {
    throw new Error(`GitHub read failed (HTTP ${res.status}). Check GITHUB_TOKEN, GITHUB_REPO, and GITHUB_BRANCH.`)
  }
  const json = (await res.json()) as { content?: string; encoding?: string; sha?: string }
  if (!json.content || json.encoding !== 'base64' || !json.sha) {
    throw new Error('Unexpected GitHub contents API response.')
  }
  const raw = Buffer.from(json.content, 'base64').toString('utf8')
  return {
    mode: 'github',
    catalog: parseCatalogMarkdown(raw),
    sha: json.sha,
    repo: cfg.repo,
    branch: cfg.branch,
  }
}

async function writeToGitHub(
  markdown: string,
  sha: string | null,
  commitMessage: string,
): Promise<CatalogSaveResult> {
  const cfg = getGitHubConfig()
  if (!cfg) throw new Error('GITHUB_TOKEN is not configured.')
  if (!sha) {
    throw new Error('Missing current file SHA. Reload the CMS before saving.')
  }
  const res = await fetch(githubApiUrl(cfg.repo, CATALOG_RELATIVE_PATH), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({
      message: commitMessage,
      content: Buffer.from(markdown, 'utf8').toString('base64'),
      sha,
      branch: cfg.branch,
    }),
    cache: 'no-store',
  })
  if (res.status === 409) {
    throw new Error('CONFLICT: portfolio.md was updated elsewhere. Reload and reapply your changes.')
  }
  if (!res.ok) {
    throw new Error(`GitHub save failed (HTTP ${res.status}). Ensure GITHUB_TOKEN has Contents Read & Write access.`)
  }
  const json = (await res.json()) as {
    content?: { sha?: string }
    commit?: { sha?: string; html_url?: string }
  }
  return {
    mode: 'github',
    sha: json.content?.sha ?? null,
    commitSha: json.commit?.sha,
    commitUrl: json.commit?.html_url,
    repo: cfg.repo,
    branch: cfg.branch,
  }
}

async function readFromLocal(): Promise<CatalogLoadResult> {
  const absPath = path.join(process.cwd(), CATALOG_RELATIVE_PATH)
  const raw = await fs.readFile(absPath, 'utf8')
  return { mode: 'local', catalog: parseCatalogMarkdown(raw), sha: null }
}

async function writeToLocal(markdown: string): Promise<CatalogSaveResult> {
  const absPath = path.join(process.cwd(), CATALOG_RELATIVE_PATH)
  await fs.writeFile(absPath, markdown, 'utf8')
  return { mode: 'local', sha: null }
}

export async function loadCatalog(): Promise<CatalogLoadResult> {
  const mode = getStorageMode()
  if (mode === 'github') return readFromGitHub()
  if (mode === 'local') return readFromLocal()
  throw new Error('CMS storage is not configured in production. Set GITHUB_TOKEN in Vercel environment variables.')
}

export async function saveCatalog(
  catalog: CmsCatalog,
  sha: string | null,
  commitMessage = 'Update portfolio video catalog via CMS',
): Promise<CatalogSaveResult> {
  const normalized = normalizeCatalogForSave(catalogSchema.parse(catalog))
  const markdown = serializeEntry(normalized, '')
  const mode = getStorageMode()
  if (mode === 'github') return writeToGitHub(markdown, sha, commitMessage)
  if (mode === 'local') return writeToLocal(markdown)
  throw new Error('CMS storage is not configured in production. Set GITHUB_TOKEN in Vercel environment variables.')
}
