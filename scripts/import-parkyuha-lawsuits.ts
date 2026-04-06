import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { NodeHtmlMarkdown } from 'node-html-markdown'
import he from 'he'

type PostCategory = 'trial-note' | 'case-file' | 'background'

interface WordPressTitle {
  rendered: string
}

interface WordPressContent {
  rendered: string
}

interface WordPressPost {
  id: number
  date: string
  link: string
  title: WordPressTitle
  content: WordPressContent
}

interface PostDefinition {
  id: number
  category: PostCategory
  lang: 'ko'
  dest: string
  preludeLines?: string[]
}

interface GeneratedPost {
  id: number
  title: string
  date: string
  target: string
  route: string
  sourceUrl: string
}

interface TimelineItem {
  date: string
  body: string
}

interface MirroredAsset {
  sourceUrl: string
  localPath: string
}

interface RouteRedirect {
  sourceUrl: string
  route: string
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const docsDir = path.join(rootDir, 'docs')

const nhm = new NodeHtmlMarkdown({
  bulletMarker: '-',
  codeFence: '```',
  emDelimiter: '*',
  strongDelimiter: '**',
  useInlineLinks: true
})

const posts: PostDefinition[] = [
  {
    id: 5294,
    category: 'trial-note',
    lang: 'ko',
    dest: 'lawsuits/trial-notes/first-hearing.md'
  },
  {
    id: 5398,
    category: 'trial-note',
    lang: 'ko',
    dest: 'lawsuits/trial-notes/second-hearing.md'
  },
  {
    id: 5548,
    category: 'trial-note',
    lang: 'ko',
    dest: 'lawsuits/trial-notes/third-hearing.md'
  },
  {
    id: 5589,
    category: 'trial-note',
    lang: 'ko',
    dest: 'lawsuits/trial-notes/fourth-hearing.md'
  },
  {
    id: 5725,
    category: 'trial-note',
    lang: 'ko',
    dest: 'lawsuits/trial-notes/final-statement-first-trial.md'
  },
  {
    id: 5960,
    category: 'trial-note',
    lang: 'ko',
    dest: 'lawsuits/trial-notes/why-the-criminal-case-was-won.md',
    preludeLines: [
      '## 관련 문서',
      '',
      '- [형사 1심 판결문 전문](/lawsuits/case-files/first-trial-judgment)',
      '- [형사 2심 판결문 읽기](/lawsuits/case-files/appeal-judgment-reading)',
      ''
    ]
  },
  {
    id: 5502,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/first-trial-exhibits.md',
    preludeLines: [
      '## 로컬 파일',
      '',
      '- [저장소 보관 PDF](/files/records/first-trial-exhibits-2016-07-18.pdf)',
      '- [원문 외부 PDF](https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC%EC%9E%AC%ED%8C%90%EC%9E%90%EB%A3%8C%EB%A6%AC%EC%8A%A4%ED%8A%B8%EC%B6%94%EA%B0%80%EC%84%A4%EB%AA%8520160718.pdf)',
      ''
    ]
  },
  {
    id: 5769,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/first-trial-judgment.md',
    preludeLines: [
      '## 로컬 파일',
      '',
      '- [저장소 보관 PDF](/files/judgments/first-trial-judgment-2015gohap329.pdf)',
      '- [원문 외부 PDF](https://voiceearp.blob.core.windows.net/download/parkyuha.org/%ED%98%95%EC%82%AC1%EC%8B%AC-%ED%8C%90%EA%B2%B0%EB%AC%B8-%EC%A0%84%EB%AC%B8-%EC%84%9C%EC%9A%B8%EB%8F%99%EB%B6%80%EC%A7%80%EB%B0%A9%EB%B2%95%EC%9B%90%5F2015%EA%B3%A0%ED%95%A9329.pdf)',
      ''
    ]
  },
  {
    id: 5787,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/defense-closing-argument.md',
    preludeLines: [
      '## 로컬 파일',
      '',
      '- [저장소 보관 PDF](/files/records/defense-closing-argument-first-trial.pdf)',
      '- [원문 외부 PDF](https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC1%EC%8B%AC-%EB%B3%80%ED%98%B8%EC%9D%B8-%EC%B5%9C%EC%A2%85%EB%B3%80%EB%A1%A0.pdf)',
      ''
    ]
  },
  {
    id: 6057,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/citizen-petition.md'
  },
  {
    id: 6203,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/defendant-examination-record.md',
    preludeLines: [
      '## 로컬 파일',
      '',
      '- [저장소 보관 HWP](/files/records/defendant-examination-record-2016-11-29.hwp)',
      '- [원문 외부 HWP](https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%EB%B0%95%EC%9C%A0%ED%95%98-%ED%94%BC%EA%B3%A0%EC%9D%B8%EC%8B%A0%EB%AC%B8%EC%82%AC%ED%95%AD-11.29%20.hwp)',
      ''
    ]
  },
  {
    id: 3183,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/prosecution-indictment-rebuttal.md',
    preludeLines: [
      '## 관련 문서',
      '',
      '- [형사 1심 제1회 공판기일 제출 의견서](/lawsuits/case-files/first-hearing-opinion)',
      '- [형사 1심 제1회 공판기](/lawsuits/trial-notes/first-hearing)',
      ''
    ]
  },
  {
    id: 5237,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/first-hearing-opinion.md',
    preludeLines: [
      '## 관련 문서',
      '',
      '- [형사 1심 제1회 공판기](/lawsuits/trial-notes/first-hearing)',
      '- [형사 1심 검찰기소장 반박문](/lawsuits/case-files/prosecution-indictment-rebuttal)',
      ''
    ]
  },
  {
    id: 5362,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/reply-to-pretrial-order.md'
  },
  {
    id: 5357,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/pretrial-opinion.md'
  },
  {
    id: 4595,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/civil-final-answer.md',
    preludeLines: [
      '## 로컬 파일',
      '',
      '- [저장소 보관 PDF](/files/civil/civil-final-answer.pdf)',
      '- [원문 외부 PDF](https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%EB%AF%BC%EC%82%AC1%EC%8B%AC-%EC%86%90%ED%95%B4%EB%B0%B0%EC%83%81%EC%86%8C%EC%86%A1-%EC%B5%9C%EC%A2%85%EB%8B%B5%EB%B3%80%EC%84%9C.pdf)',
      ''
    ]
  },
  {
    id: 4983,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/fact-sharing-by-jongjoo-jung.md'
  },
  {
    id: 4515,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/intellectuals-statement-194.md'
  },
  {
    id: 4553,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/international-intellectuals-protest-statement.md'
  },
  {
    id: 3987,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/karatani-kojin-on-park-yuha.md'
  },
  {
    id: 4639,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/injunction-dismissal-petition-statement.md'
  },
  {
    id: 4427,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/pre-indictment-symposium-paper-2014.md'
  },
  {
    id: 6275,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/appeal-final-statement.md',
    preludeLines: [
      '## 로컬 파일',
      '',
      '- [저장소 보관 PDF](/files/judgments/appeal-final-statement-2017-09-27.pdf)',
      '- [원문 외부 PDF](https://parkyuha.org/wp-content/uploads/2017/09/%ED%98%95%EC%82%AC2%EC%8B%AC%EC%B5%9C%EC%A2%85%EC%A7%84%EC%88%A01%EC%B5%9C%EC%A2%85.pdf)',
      ''
    ]
  },
  {
    id: 6360,
    category: 'case-file',
    lang: 'ko',
    dest: 'lawsuits/case-files/appeal-judgment-reading.md',
    preludeLines: [
      '## 관련 문서',
      '',
      '- [형사 2심 최종 진술서](/lawsuits/case-files/appeal-final-statement)',
      '- [대법원 파기환송 자료](/lawsuits/case-files/supreme-court-remand-2023)',
      ''
    ]
  },
  {
    id: 3939,
    category: 'background',
    lang: 'ko',
    dest: 'lawsuits/background/mofa-interim-report-1992.md'
  },
  {
    id: 3178,
    category: 'background',
    lang: 'ko',
    dest: 'lawsuits/background/korean-pow-interrogation-records.md'
  },
  {
    id: 4530,
    category: 'background',
    lang: 'ko',
    dest: 'lawsuits/background/sunset-on-the-sarbin-river-1965.md'
  }
]

const mirroredAssets: MirroredAsset[] = [
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC%EC%9E%AC%ED%8C%90%EC%9E%90%EB%A3%8C%EB%A6%AC%EC%8A%A4%ED%8A%B8%EC%B6%94%EA%B0%80%EC%84%A4%EB%AA%8520160718.pdf',
    localPath: '/files/records/first-trial-exhibits-2016-07-18.pdf'
  },
  {
    sourceUrl:
      'https://voiceearp.blob.core.windows.net/download/parkyuha.org/%ED%98%95%EC%82%AC1%EC%8B%AC-%ED%8C%90%EA%B2%B0%EB%AC%B8-%EC%A0%84%EB%AC%B8-%EC%84%9C%EC%9A%B8%EB%8F%99%EB%B6%80%EC%A7%80%EB%B0%A9%EB%B2%95%EC%9B%90%5F2015%EA%B3%A0%ED%95%A9329.pdf',
    localPath: '/files/judgments/first-trial-judgment-2015gohap329.pdf'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC1%EC%8B%AC-%EB%B3%80%ED%98%B8%EC%9D%B8-%EC%B5%9C%EC%A2%85%EB%B3%80%EB%A1%A0.pdf',
    localPath: '/files/records/defense-closing-argument-first-trial.pdf'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%EB%B0%95%EC%9C%A0%ED%95%98-%ED%94%BC%EA%B3%A0%EC%9D%B8%EC%8B%A0%EB%AC%B8%EC%82%AC%ED%95%AD-11.29%20.hwp',
    localPath: '/files/records/defendant-examination-record-2016-11-29.hwp'
  },
  {
    sourceUrl:
      'https://parkyuha.org/wp-content/uploads/2017/09/%ED%98%95%EC%82%AC2%EC%8B%AC%EC%B5%9C%EC%A2%85%EC%A7%84%EC%88%A01%EC%B5%9C%EC%A2%85.pdf',
    localPath: '/files/judgments/appeal-final-statement-2017-09-27.pdf'
  },
  {
    sourceUrl: 'https://parkyuha.org/wp-content/uploads/2023/10/2017도18697.pdf',
    localPath: '/files/judgments/supreme-court-press-release-2017do18697.pdf'
  },
  {
    sourceUrl:
      'https://voiceearp.blob.core.windows.net/download/parkyuha.org/%EB%8C%80%EB%B2%95%EC%9B%90)%EB%B0%95%EC%9C%A0%ED%95%98(2017%EB%8F%8418697)%20%ED%8C%90%EA%B2%B0%EB%AC%B8_231026_171042.pdf',
    localPath: '/files/judgments/supreme-court-2017do18697.pdf'
  },
  {
    sourceUrl:
      'https://voiceearp.blob.core.windows.net/download/parkyuha.org/%EB%AF%BC%EC%82%AC1%EC%8B%AC%EC%86%90%ED%95%B4%EB%B0%B0%EC%83%81%EC%B2%AD%EA%B5%AC%EC%86%8C%EC%9E%A5-%EC%9B%90%EB%AC%B8.pdf',
    localPath: '/files/civil/civil-damages-complaint-original.pdf'
  },
  {
    sourceUrl:
      'https://voiceearp.blob.core.windows.net/download/parkyuha.org/%EB%AF%BC%EC%82%AC1%EC%8B%AC%EC%86%90%ED%95%B4%EB%B0%B0%EC%83%81%EC%B2%AD%EA%B5%AC%EC%9C%84%EC%9E%84%EC%9E%A5-%EC%9B%90%EB%AC%B8.pdf',
    localPath: '/files/civil/civil-damages-power-of-attorney.pdf'
  },
  {
    sourceUrl:
      'https://voiceearp.blob.core.windows.net/download/parkyuha.org/%ED%95%9C%EC%96%91%EB%8C%80%ED%95%99%EA%B5%90-%EB%B2%95%EC%A0%81-%EB%8C%80%EC%9D%91%EB%B0%A9%EC%95%88-%EB%B3%B4%EA%B3%A0%EC%84%9C.pdf',
    localPath: '/files/civil/legal-response-report-2014.pdf'
  },
  {
    sourceUrl:
      'https://voiceearp.blob.core.windows.net/download/parkyuha.org/%EB%8F%84%EC%84%9C%EC%B6%9C%ED%8C%90%EB%93%B1%EA%B8%88%EC%A7%80-%EB%B0%8F-%EC%A0%91%EA%B7%BC%EA%B8%88%EC%A7%80-%EA%B0%80%EC%B2%98%EB%B6%84-%EC%9C%84%EC%9E%84%EC%9E%A5.pdf',
    localPath: '/files/civil/injunction-power-of-attorney.pdf'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%EA%B2%80%EC%B0%B0%EA%B8%B0%EC%86%8C%EC%9E%A5-%EB%B3%B8%EB%AC%B8.pdf',
    localPath: '/files/records/prosecution-indictment-original.pdf'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%EB%AF%BC%EC%82%AC1%EC%8B%AC-%EC%86%90%ED%95%B4%EB%B0%B0%EC%83%81%EC%86%8C%EC%86%A1-%EC%B5%9C%EC%A2%85%EB%8B%B5%EB%B3%80%EC%84%9C.pdf',
    localPath: '/files/civil/civil-final-answer.pdf'
  }
]

const routeRedirects: RouteRedirect[] = [
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC1%EC%8B%AC-%EA%B2%80%EC%B0%B0%EA%B8%B0%EC%86%8C%EC%9E%A5-%EB%B0%98%EB%B0%95%EB%AC%B8.pdf',
    route: '/lawsuits/case-files/prosecution-indictment-rebuttal'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC1%EC%8B%AC--%EA%B3%B5%ED%8C%90%EC%A4%80%EB%B9%84%EC%9D%98%EA%B2%AC%EC%84%9C.pdf',
    route: '/lawsuits/case-files/pretrial-opinion'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC1%EC%8B%AC%EA%B3%B5%ED%8C%90%EC%A4%80%EB%B9%84%EB%AA%85%EB%A0%B9%EC%97%90-%EB%8C%80%ED%95%9C-%EB%8B%B5%EB%B3%80%EC%84%9C-1.pdf',
    route: '/lawsuits/case-files/reply-to-pretrial-order'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%ED%98%95%EC%82%AC1%EC%8B%AC---%EC%A0%9C1%ED%9A%8C-%EA%B3%B5%ED%8C%90%EC%A0%9C%EC%B6%9C-%EC%9D%98%EA%B2%AC%EC%84%9C-%EB%B0%95%EC%9C%A0%ED%95%98-%EB%B3%80%ED%98%B8%EC%9D%B8.pdf',
    route: '/lawsuits/case-files/first-hearing-opinion'
  },
  {
    sourceUrl: 'https://1drv.ms/f/s!AnwanEpaKEWBgQGZQfCN9GUQXugz',
    route: '/lawsuits/case-files/first-trial-exhibits'
  },
  {
    sourceUrl: 'https://1drv.ms/b/s!AnwanEpaKEWBgUTjAayKQD0j1Cu0',
    route: '/lawsuits/case-files/defendant-examination-record'
  },
  {
    sourceUrl:
      'https://github.com/VoiceOfEarp/Court-Records/raw/master/pdf/%EB%AF%BC%EC%82%AC1%EC%8B%AC-%EC%86%90%ED%95%B4%EB%B0%B0%EC%83%81%EC%86%8C%EC%86%A1-%EC%B5%9C%EC%A2%85%EB%8B%B5%EB%B3%80%EC%84%9C.pdf',
    route: '/lawsuits/case-files/civil-final-answer'
  }
]

const routeByArchiveId = new Map(posts.map((post) => [post.id, routePathForDest(post.dest)]))
const mirroredAssetMap = createMirroredAssetMap()
const routeRedirectMap = createRouteRedirectMap()

function routePathForDest(dest: string): string {
  return `/${dest.replace(/\.md$/, '')}`
}

function normalizeMarkdown(markdown: string): string {
  return markdown
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function normalizeLookupUrl(value: string): string {
  return value.trim().replace(/&amp;/g, '&').replace(/\/$/, '')
}

function createUrlVariants(value: string): string[] {
  const variants = new Set<string>()
  const normalized = normalizeLookupUrl(value)

  variants.add(normalized)

  try {
    variants.add(normalizeLookupUrl(decodeURI(normalized)))
  } catch {}

  try {
    variants.add(normalizeLookupUrl(encodeURI(normalized)))
  } catch {}

  return [...variants]
}

function createMirroredAssetMap(): Map<string, string> {
  const map = new Map<string, string>()

  for (const asset of mirroredAssets) {
    for (const variant of createUrlVariants(asset.sourceUrl)) {
      map.set(variant, asset.localPath)
    }
  }

  return map
}

function createRouteRedirectMap(): Map<string, string> {
  const map = new Map<string, string>()

  for (const redirect of routeRedirects) {
    for (const variant of createUrlVariants(redirect.sourceUrl)) {
      map.set(variant, redirect.route)
    }
  }

  return map
}

function resolveKnownUrl(url: string): string | undefined {
  for (const variant of createUrlVariants(url)) {
    const redirectedRoute = routeRedirectMap.get(variant)
    if (redirectedRoute) {
      return redirectedRoute
    }

    const matchedAsset = mirroredAssetMap.get(variant)
    if (matchedAsset) {
      return matchedAsset
    }

    const archiveMatch = variant.match(/^https?:\/\/parkyuha\.org\/archives\/(\d+)$/)
    if (archiveMatch) {
      const route = routeByArchiveId.get(Number(archiveMatch[1]))
      if (route) {
        return route
      }
    }
  }

  return undefined
}

function rewriteKnownHtmlAnchors(htmlContent: string): string {
  return htmlContent.replace(/href="([^"]+)"/g, (_fullMatch, href: string) => {
    const rewritten = resolveKnownUrl(href)
    return `href="${rewritten ?? href}"`
  })
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`request failed: ${response.status} ${response.statusText} (${url})`)
  }

  return (await response.json()) as T
}

function escapeFrontmatterText(value: string): string {
  return value.replaceAll('"', '\\"')
}

async function writePost(postDefinition: PostDefinition): Promise<GeneratedPost> {
  const post = await fetchJson<WordPressPost>(
    `https://parkyuha.org/wp-json/wp/v2/posts/${postDefinition.id}`
  )

  const title = he.decode(post.title.rendered).trim()
  const html = rewriteKnownHtmlAnchors(he.decode(post.content.rendered))
  const markdown = normalizeMarkdown(nhm.translate(html))
  const date = post.date.slice(0, 10)
  const target = path.join(docsDir, postDefinition.dest)

  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(
    target,
    [
      '---',
      `title: "${escapeFrontmatterText(title)}"`,
      `date: ${date}`,
      'sourceType: wp-post',
      `sourceUrl: ${post.link}`,
      `category: ${postDefinition.category}`,
      `lang: ${postDefinition.lang}`,
      'outline: [2, 3]',
      '---',
      '',
      '<!-- Generated from parkyuha.org WordPress REST API. Shared persistent edits belong in scripts/import-parkyuha-lawsuits.ts. -->',
      '',
      `# ${title}`,
      '',
      '<div class="doc-meta">',
      `작성일: ${date}<br>`,
      `원문: <a href="${post.link}" target="_blank" rel="noreferrer">${post.link}</a>`,
      '</div>',
      '',
      ...(postDefinition.preludeLines ?? []),
      markdown,
      ''
    ].join('\n'),
    'utf8'
  )

  return {
    id: postDefinition.id,
    title,
    date,
    target,
    route: routePathForDest(postDefinition.dest),
    sourceUrl: post.link
  }
}

function buildTimelineItems(pageHtml: string): TimelineItem[] {
  const sectionStart = pageHtml.indexOf('<h1>4. 발간에서 현재까지</h1>')
  const sectionEnd = pageHtml.indexOf('<p>링크:', sectionStart)
  const timelineSection =
    sectionStart === -1
      ? pageHtml
      : pageHtml.slice(sectionStart, sectionEnd === -1 ? undefined : sectionEnd)

  const blocks = [
    ...timelineSection.matchAll(
      /<p>\s*(\d{4}년\s*\d{1,2}월(?:\s*\d{1,2}일)?)\s*<\/p>\s*([\s\S]*?)(?=<p>\s*\d{4}년\s*\d{1,2}월(?:\s*\d{1,2}일)?\s*<\/p>|$)/g
    )
  ]

  return blocks.map((match) => ({
    date: match[1].replace(/\s+/g, ' ').trim(),
    body: normalizeMarkdown(nhm.translate(rewriteKnownHtmlAnchors(match[2].trim())))
  }))
}

async function writeTimeline(): Promise<number> {
  const page = await fetchJson<WordPressPost>('https://parkyuha.org/wp-json/wp/v2/pages/4198')
  const html = he.decode(page.content.rendered)
  const items = buildTimelineItems(html)
  const target = path.join(docsDir, 'lawsuits/timeline.md')

  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(
    target,
    [
      '---',
      'title: "발간에서 현재까지 연표"',
      'outline: false',
      'sourceType: wp-page',
      'sourceUrl: https://parkyuha.org/lawsuits',
      '---',
      '',
      '<!-- Generated from parkyuha.org WordPress REST API. Shared persistent edits belong in scripts/import-parkyuha-lawsuits.ts. -->',
      '',
      '# 발간에서 현재까지 연표',
      '',
      '<div class="lawsuits-note">',
      '원문 `lawsuits` 페이지의 연표 구간을 기반으로, 날짜별 사건 흐름과 연결 자료를 함께 다시 정리한 목록입니다. 이번엔 적어도 링크가 살아 있게 만들었습니다. 그 정도는 해야 사람 노릇이죠.',
      '</div>',
      '',
      '## 연표',
      '',
      ...items.flatMap((item) => [`### ${item.date}`, '', item.body, '']),
      '## 원문',
      '',
      '- [재판 경과 원문 페이지](https://parkyuha.org/lawsuits)'
    ].join('\n'),
    'utf8'
  )

  return items.length
}

async function main(): Promise<void> {
  const generatedPosts: GeneratedPost[] = []

  for (const postDefinition of posts) {
    generatedPosts.push(await writePost(postDefinition))
  }

  const timelineCount = await writeTimeline()

  console.log('generated posts:')
  for (const item of generatedPosts) {
    console.log(`- ${item.id} ${item.date} ${item.title} -> ${path.relative(rootDir, item.target)}`)
  }
  console.log(`timeline entries: ${timelineCount}`)
}

await main()
