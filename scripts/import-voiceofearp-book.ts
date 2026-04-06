import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'

interface ManifestEntry {
  groupKey: string
  groupLabel: string
  orderKey: string
  orderValue: number
  route: string
  slug: string
  sourceFile: string
  sourceUrl: string
  title: string
}

interface SidebarGroup {
  collapsed: boolean
  items: Array<{ text: string; link: string }>
  text: string
}

const execFileAsync = promisify(execFile)

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const docsDir = path.join(rootDir, 'docs')
const generatedDir = path.join(docsDir, '.vitepress', 'generated')
const bookDocsDir = path.join(docsDir, 'books', 'imperial-comfort-women')
const publicImageDir = path.join(docsDir, 'public', 'books', 'imperial-comfort-women', 'images')

const sourceRepoGit = 'https://github.com/VoiceOfEarp/books.git'
const sourceRepoWeb = 'https://github.com/VoiceOfEarp/books'
const sourceBookWeb =
  'https://github.com/VoiceOfEarp/books/tree/master/books/%EC%A0%9C%EA%B5%AD%EC%9D%98-%EC%9C%84%EC%95%88%EB%B6%80'
const sourceWebsiteFallback =
  'https://voiceofearp.github.io/website/books/%EC%A0%9C%EA%B5%AD%EC%9D%98%EC%9C%84%EC%95%88%EB%B6%80/'
const sourcePdfFallback = 'https://drive.google.com/file/d/0BzyDl5n0BFcqU3lXUHZjeVc4Z28/view?usp=sharing'

const groupLabels = new Map<string, string>([
  ['0', '서문'],
  ['1', '제1부: 국가의 관리, 업자의 가담'],
  ['2', '제2부: 기억의 투쟁'],
  ['3', '제3부: 냉전 종식과 위안부 문제'],
  ['4', '제4부: 제국과 냉전을 넘어서'],
  ['5', '후기와 참고'],
  ['6', '부록']
])

async function main(): Promise<void> {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'voiceofearp-book-'))
  const cloneDir = path.join(tempDir, 'repo')

  try {
    await execFileAsync('git', ['clone', '--depth', '1', sourceRepoGit, cloneDir], {
      maxBuffer: 32 * 1024 * 1024
    })

    const sourceCommit = await resolveCommit(cloneDir)
    const sourceReadme = await fs.readFile(path.join(cloneDir, 'readme.md'), 'utf8')
    const sourceBookDir = path.join(cloneDir, 'books', '제국의-위안부')
    const sourceIndex = await fs.readFile(path.join(sourceBookDir, 'index.md'), 'utf8')
    const sourceWebsite = extractLink(sourceReadme, /voiceofearp\.github\.io/) ?? sourceWebsiteFallback
    const sourcePdfUrl = extractLink(sourceReadme, /drive\.google\.com/) ?? sourcePdfFallback
    const titleMap = buildTitleMap(sourceIndex)
    const manifest = await buildManifest(sourceBookDir, titleMap)
    const routeMap = new Map<string, string>(
      manifest.map((entry) => [sanitizeStem(path.basename(entry.sourceFile, '.md')), entry.route])
    )
    const preface = extractPreface(sourceIndex)

    await fs.rm(bookDocsDir, { force: true, recursive: true })
    await fs.rm(publicImageDir, { force: true, recursive: true })
    await fs.mkdir(bookDocsDir, { recursive: true })
    await fs.mkdir(publicImageDir, { recursive: true })
    await fs.mkdir(generatedDir, { recursive: true })

    const copiedImageCount = await copyImages(path.join(sourceBookDir, 'images'), publicImageDir)

    for (const entry of manifest) {
      await writeChapter(entry, {
        routeMap,
        sourceBookDir,
        sourceCommit
      })
    }

    await fs.writeFile(
      path.join(bookDocsDir, 'index.md'),
      renderBookHub({
        imageCount: copiedImageCount,
        manifest,
        preface,
        sourceBookWeb,
        sourceCommit,
        sourcePdfUrl,
        sourceWebsite
      }),
      'utf8'
    )

    await fs.writeFile(
      path.join(generatedDir, 'imperialComfortWomen.ts'),
      renderSidebarModule(manifest),
      'utf8'
    )

    console.log(
      `Imported ${manifest.length} chapters and ${copiedImageCount} images from VoiceOfEarp/books (${sourceCommit}).`
    )
  } finally {
    await fs.rm(tempDir, { force: true, recursive: true })
  }
}

async function resolveCommit(repoDir: string): Promise<string> {
  const { stdout } = await execFileAsync('git', ['-C', repoDir, 'rev-parse', 'HEAD'], {
    maxBuffer: 1024 * 1024
  })

  return stdout.trim()
}

function extractLink(markdown: string, matcher: RegExp): string | null {
  for (const match of markdown.matchAll(/\[[^\]]+\]\((https?:\/\/[^)]+)\)/g)) {
    if (matcher.test(match[1])) {
      return match[1]
    }
  }

  return null
}

function buildTitleMap(sourceIndex: string): Map<string, string> {
  const titleMap = new Map<string, string>()

  for (const match of sourceIndex.matchAll(/\[([^\]]+)\]\(([^)]+)\.html\)/g)) {
    const title = normalizeWhitespace(match[1])
    const fileName = `${match[2]}.md`
    titleMap.set(fileName, title)
  }

  return titleMap
}

async function buildManifest(sourceBookDir: string, titleMap: Map<string, string>): Promise<ManifestEntry[]> {
  const entries = await fs.readdir(sourceBookDir, { withFileTypes: true })
  const manifest: ManifestEntry[] = []

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md') || entry.name === 'index.md') {
      continue
    }

    const sourcePath = path.join(sourceBookDir, entry.name)
    const raw = await fs.readFile(sourcePath, 'utf8')
    const slug = sanitizeStem(path.basename(entry.name, '.md'))
    const orderMatch = slug.match(/^(\d+)-(\d+)-(\d+)(?:-|$)/)

    if (!orderMatch) {
      throw new Error(`Unexpected chapter filename: ${entry.name}`)
    }

    const groupKey = orderMatch[1]
    const orderKey = `${orderMatch[1]}-${orderMatch[2]}-${orderMatch[3]}`
    const title = titleMap.get(entry.name) ?? extractFirstHeading(raw) ?? slug

    manifest.push({
      groupKey,
      groupLabel: groupLabels.get(groupKey) ?? `기타 ${groupKey}`,
      orderKey,
      orderValue:
        Number(orderMatch[1]) * 1_000_000 + Number(orderMatch[2]) * 1_000 + Number(orderMatch[3]),
      route: `/books/imperial-comfort-women/${slug}`,
      slug,
      sourceFile: entry.name,
      sourceUrl: toGitHubBlobUrl(entry.name),
      title
    })
  }

  manifest.sort((left, right) => left.orderValue - right.orderValue || left.title.localeCompare(right.title, 'ko'))

  return manifest
}

function sanitizeStem(stem: string): string {
  return stem.normalize('NFC').trim().replace(/\s+/g, '-').replace(/-+/g, '-')
}

function extractFirstHeading(markdown: string): string | null {
  const match = markdown.match(/^#\s+(.+)$/m)
  return match ? normalizeWhitespace(match[1]) : null
}

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function toGitHubBlobUrl(fileName: string): string {
  const encodedSegments = ['books', '제국의-위안부', fileName].map((segment) => encodeURIComponent(segment))
  return `${sourceRepoWeb}/blob/master/${encodedSegments.join('/')}`
}

function rewriteContent(markdown: string, routeMap: Map<string, string>): string {
  let rewritten = markdown.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '').trim()

  rewritten = rewritten.replace(
    /!\[([^\]]*)\]\((?:images\/)?(Image_[^)]+\.(?:png|jpg|jpeg|gif))\)/gi,
    (_match, alt, fileName: string) => `![${alt}](/books/imperial-comfort-women/images/${fileName})`
  )

  rewritten = rewritten.replace(/\]\(([^)]+)\.html\)/g, (_match, target: string) => {
    const slug = sanitizeStem(path.basename(target, '.html'))
    const route = routeMap.get(slug)

    return route ? `](${route})` : `](${target}.html)`
  })

  return rewritten
}

function toAnchor(label: string, href: string): string {
  return `<a href="${href}" target="_blank" rel="noreferrer">${label}</a>`
}

async function writeChapter(
  entry: ManifestEntry,
  options: {
    routeMap: Map<string, string>
    sourceBookDir: string
    sourceCommit: string
  }
): Promise<void> {
  const sourcePath = path.join(options.sourceBookDir, entry.sourceFile)
  const raw = await fs.readFile(sourcePath, 'utf8')
  const rewritten = rewriteContent(raw, options.routeMap)
  const body = stripFirstHeading(rewritten)
  const output = [
    '---',
    `title: ${yamlString(entry.title)}`,
    `order: ${yamlString(entry.orderKey)}`,
    `sourceUrl: ${yamlString(entry.sourceUrl)}`,
    `sourceRepo: ${yamlString(sourceRepoWeb)}`,
    `sourceCommit: ${yamlString(options.sourceCommit)}`,
    "bookSlug: 'imperial-comfort-women'",
    '---',
    '',
    `# ${entry.title}`,
    '',
    '<div class="doc-meta">',
    '  <div><strong>책</strong>: 제국의 위안부</div>',
    `  <div><strong>구간</strong>: ${entry.groupLabel}</div>`,
    `  <div><strong>정렬</strong>: ${entry.orderKey}</div>`,
    `  <div><strong>원문</strong>: ${toAnchor('GitHub 원본', entry.sourceUrl)}</div>`,
    '</div>',
    '',
    body,
    ''
  ].join('\n')

  await fs.writeFile(path.join(bookDocsDir, `${entry.slug}.md`), output, 'utf8')
}

function stripFirstHeading(markdown: string): string {
  const stripped = markdown.replace(/^#\s+.+\n+/, '')
  return stripped.trim()
}

async function copyImages(sourceDir: string, destDir: string): Promise<number> {
  const entries = await fs.readdir(sourceDir, { withFileTypes: true })
  let count = 0

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue
    }

    await fs.copyFile(path.join(sourceDir, entry.name), path.join(destDir, entry.name))
    count += 1
  }

  return count
}

function extractPreface(sourceIndex: string): string {
  const match = sourceIndex.match(/<pre>\s*([\s\S]+?)\s*<\/pre>/)

  if (!match) {
    return ''
  }

  const [firstParagraph] = match[1]
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => normalizeWhitespace(paragraph))
    .filter(Boolean)

  return firstParagraph ?? ''
}

function renderBookHub(options: {
  imageCount: number
  manifest: ManifestEntry[]
  preface: string
  sourceBookWeb: string
  sourceCommit: string
  sourcePdfUrl: string
  sourceWebsite: string
}): string {
  const groups = groupManifest(options.manifest)
  const lines: string[] = [
    '---',
    "title: '제국의 위안부'",
    'outline: [2, 3]',
    '---',
    '',
    '# 제국의 위안부',
    '',
    '<div class="doc-meta">',
    `  <div><strong>출처 저장소</strong>: ${toAnchor('VoiceOfEarp/books', sourceRepoWeb)}</div>`,
    `  <div><strong>원문 폴더</strong>: ${toAnchor('GitHub 원문 폴더', options.sourceBookWeb)}</div>`,
    `  <div><strong>원문 웹</strong>: ${toAnchor('기존 웹판', options.sourceWebsite)}</div>`,
    `  <div><strong>원본 PDF</strong>: ${toAnchor('제2판 PDF', options.sourcePdfUrl)}</div>`,
    `  <div><strong>가져온 기준</strong>: <code>${options.sourceCommit.slice(0, 12)}</code></div>`,
    `  <div><strong>구성</strong>: 장 문서 ${options.manifest.length}개, 이미지 ${options.imageCount}개</div>`,
    '</div>',
    '',
    '<div class="lawsuits-note">',
    '이 섹션은 <code>scripts/import-voiceofearp-book.ts</code>로 GitHub 저장소의 Markdown과 이미지 자산을 로컬 문서로 다시 생성합니다.',
    '</div>',
    ''
  ]

  if (options.preface) {
    lines.push(`> ${options.preface}`, '')
  }

  lines.push('## 읽기 시작', '')

  for (const entry of options.manifest.slice(0, 3)) {
    lines.push(`- [${entry.title}](${entry.route})`)
  }

  lines.push('', '## 목차', '')

  for (const group of groups) {
    lines.push(`### ${group.text}`, '')
    for (const item of group.items) {
      lines.push(`- [${item.text}](${item.link})`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

function groupManifest(manifest: ManifestEntry[]): SidebarGroup[] {
  return [...groupLabels.entries()]
    .map(([groupKey, groupLabel]) => {
      const items = manifest
        .filter((entry) => entry.groupKey === groupKey)
        .map((entry) => ({ link: entry.route, text: entry.title }))

      return {
        collapsed: false,
        items,
        text: groupLabel
      }
    })
    .filter((group) => group.items.length > 0)
}

function renderSidebarModule(manifest: ManifestEntry[]): string {
  const groups = groupManifest(manifest)

  return [
    "import type { DefaultTheme } from 'vitepress'",
    '',
    `export const imperialComfortWomenSidebar: DefaultTheme.SidebarItem[] = ${JSON.stringify(groups, null, 2)}`
  ].join('\n')
}

function yamlString(value: string): string {
  return JSON.stringify(value)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
