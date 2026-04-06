import { defineConfig, type DefaultTheme } from 'vitepress'
import { imperialComfortWomenSidebar } from './generated/imperialComfortWomen.js'

const aboutSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '단체 소개',
    items: [
      { text: '소개', link: '/about/' },
      { text: '창립 배경과 문제의식', link: '/about/founding' }
    ]
  }
]

const activitiesSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '활동 기록',
    items: [
      { text: '활동 기록 허브', link: '/activities/' },
      { text: '활동 연표', link: '/activities/timeline' }
    ]
  },
  {
    text: '심포지엄',
    items: [
      { text: '2015 창립총회와 기념 심포지엄', link: '/activities/symposia/2015-06-20-launch' },
      { text: '2016 제2회 심포지엄', link: '/activities/symposia/2016-08-20-second-symposium' }
    ]
  },
  {
    text: '행사와 좌담회',
    items: [
      { text: '2020 Zoom 집담회', link: '/activities/events/2020-10-15-zoom-discussion' },
      { text: '2020 서평 좌담회', link: '/activities/events/2020-10-30-review-roundtable' }
    ]
  }
]

const booksSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: '개요',
    items: [
      { text: '책 아카이브', link: '/books/' },
      { text: '제국의 위안부 허브', link: '/books/imperial-comfort-women/' }
    ]
  },
  ...imperialComfortWomenSidebar
]

export default defineConfig({
  lang: 'ko-KR',
  title: '동아시아와 화해와 평화의 목소리',
  description: '동아시아와 화해와 평화의 목소리 활동 기록, 소송 자료, 관련 문헌을 정리한 문서 사이트',
  cleanUrls: false,
  ignoreDeadLinks: [
    /^https?:\/\//,
    /^\/files\/records\/defendant-examination-record-2016-11-29\.hwp$/
  ],
  head: [
    ['meta', { name: 'theme-color', content: '#9f2d2d' }],
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }]
  ],
  themeConfig: {
    siteTitle: '동아시아와 화해와 평화의 목소리',
    nav: [
      { text: '홈', link: '/' },
      { text: '단체 소개', link: '/about/' },
      { text: '활동 기록', link: '/activities/' },
      { text: '소송 자료', link: '/lawsuits/' },
      { text: '책', link: '/books/' }
    ],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '검색',
                buttonAriaLabel: '검색'
              },
              modal: {
                noResultsText: '검색 결과가 없습니다',
                resetButtonTitle: '검색어 지우기',
                backButtonTitle: '닫기',
                displayDetails: '상세 목록 보기',
                footer: {
                  selectText: '선택',
                  selectKeyAriaLabel: '엔터',
                  navigateText: '이동',
                  navigateUpKeyAriaLabel: '위 화살표',
                  navigateDownKeyAriaLabel: '아래 화살표',
                  closeText: '닫기',
                  closeKeyAriaLabel: 'ESC'
                }
              }
            }
          }
        }
      }
    },
    outline: {
      level: [2, 3],
      label: '이 페이지에서'
    },
    docFooter: {
      prev: '이전',
      next: '다음'
    },
    sidebar: {
      '/about/': aboutSidebar,
      '/activities/': activitiesSidebar,
      '/books/': booksSidebar,
      '/lawsuits/': [
        {
          text: '개요',
          items: [
            { text: '소송 자료 허브', link: '/lawsuits/' },
            { text: '연표', link: '/lawsuits/timeline' },
            { text: '파일과 판결문', link: '/lawsuits/files' },
            { text: '링크 상태표', link: '/lawsuits/links' }
          ]
        },
        {
          text: '공판기',
          collapsed: false,
          items: [
            { text: '제1회 공판기', link: '/lawsuits/trial-notes/first-hearing' },
            { text: '제2회 공판기', link: '/lawsuits/trial-notes/second-hearing' },
            { text: '제3회 공판기', link: '/lawsuits/trial-notes/third-hearing' },
            { text: '제4회 공판기', link: '/lawsuits/trial-notes/fourth-hearing' },
            { text: '최후진술', link: '/lawsuits/trial-notes/final-statement-first-trial' },
            { text: '형사소송에서 승소한 이유', link: '/lawsuits/trial-notes/why-the-criminal-case-was-won' }
          ]
        },
        {
          text: '소송 자료',
          collapsed: false,
          items: [
            { text: '공판 제출 증거자료', link: '/lawsuits/case-files/first-trial-exhibits' },
            { text: '검찰기소장 반박문', link: '/lawsuits/case-files/prosecution-indictment-rebuttal' },
            { text: '제1회 공판기일 제출 의견서', link: '/lawsuits/case-files/first-hearing-opinion' },
            { text: '공판준비 의견서', link: '/lawsuits/case-files/pretrial-opinion' },
            { text: '공판준비명령 답변서', link: '/lawsuits/case-files/reply-to-pretrial-order' },
            { text: '민사 1심 최종답변서', link: '/lawsuits/case-files/civil-final-answer' },
            { text: '1심 판결문 전문', link: '/lawsuits/case-files/first-trial-judgment' },
            { text: '변호인 최종변론', link: '/lawsuits/case-files/defense-closing-argument' },
            { text: '시민·독자의 탄원서', link: '/lawsuits/case-files/citizen-petition' },
            { text: '피고인 신문 녹취서', link: '/lawsuits/case-files/defendant-examination-record' },
            { text: '2심 최종 진술서', link: '/lawsuits/case-files/appeal-final-statement' },
            { text: '2심 판결문 해설', link: '/lawsuits/case-files/appeal-judgment-reading' },
            { text: '대법원 파기환송', link: '/lawsuits/case-files/supreme-court-remand-2023' }
          ]
        },
        {
          text: '입장과 성명',
          collapsed: false,
          items: [
            { text: '사실관계 및 기타 사항 공유', link: '/lawsuits/case-files/fact-sharing-by-jongjoo-jung' },
            { text: '지식인 194명 성명', link: '/lawsuits/case-files/intellectuals-statement-194' },
            { text: '일본·미국 지식인 항의성명', link: '/lawsuits/case-files/international-intellectuals-protest-statement' },
            { text: '가라타니 고진 글', link: '/lawsuits/case-files/karatani-kojin-on-park-yuha' },
            { text: '가처분신청 기각 요청 성명', link: '/lawsuits/case-files/injunction-dismissal-petition-statement' },
            { text: '고발직전 심포지엄 발제문', link: '/lawsuits/case-files/pre-indictment-symposium-paper-2014' }
          ]
        },
        {
          text: '배경 자료',
          collapsed: false,
          items: [
            { text: '외교부 실태조사 중간보고서', link: '/lawsuits/background/mofa-interim-report-1992' },
            { text: '조선인포로심문 조서', link: '/lawsuits/background/korean-pow-interrogation-records' },
            { text: '사르빈강에 노을이 진다 1965', link: '/lawsuits/background/sunset-on-the-sarbin-river-1965' }
          ]
        }
      ]
    }
  }
})
