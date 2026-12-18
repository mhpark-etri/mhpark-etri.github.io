<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useChallengeStore } from '../stores/challenge'
  import AppIcon from '../components/ui/AppIcon.vue'
  import ScenarioCard from '../components/ui/ScenarioCard.vue'
  import forkImg from '../assets/fork.jpg'
  import google1Img from '../assets/google-1.png'
  import google2Img from '../assets/google-2.png'
  import step1Img from '../assets/submit-step-1.png'
  import step2Img from '../assets/submit-step-2.png'
  import step3Img from '../assets/submit-step-3.jpg'
  import step4Img from '../assets/submit-step-4.jpg'
  import step5Img from '../assets/submit-step-5.png'

  interface SubmitStep {
    step: number
    title: string
    summary: string
    actions?: string[]
    subNote?: string
    highlightLabel?: string
    highlight?: string
    image: string
    imageAlt: string
  }

  const store = useChallengeStore()

  const repository =
    import.meta.env.VITE_GITHUB_SUBMISSION_REPOSITORY?.trim() || 'mhpark-etri/mhpark-etri.github.io'
  const repositoryUrl =
    repository && /^[\w.-]+\/[\w.-]+$/.test(repository) ? `https://github.com/${repository}` : ''

  const submitSteps: SubmitStep[] = [
    {
      step: 1,
      title: '구글 드라이브에 압축 파일을 올리세요.',
      summary:
        '제출 파일 구성에 맞춘 ZIP 파일을 Google Drive에 업로드한 뒤, 이미지의 빨간 번호 순서대로 눌러주세요.',
      actions: [
        '업로드한 파일 오른쪽의 더보기(⋮)를 누르세요.',
        '메뉴에서 공유에 마우스를 올리세요.',
        '옆에 나타나는 공유를 눌러 설정 창을 여세요.',
      ],
      highlightLabel: '메뉴 선택 순서',
      highlight: '더보기(⋮) → 공유 → 공유',
      image: google1Img,
      imageAlt: '1단계: Google Drive에 업로드한 ZIP 파일의 더보기 메뉴에서 공유를 선택하는 화면',
    },
    {
      step: 2,
      title: '채점 계정에 공유 권한을 부여하세요',
      summary: '이미지의 빨간 번호에 맞춰 채점 계정을 추가하고 공유를 완료하세요.',
      actions: [
        '사용자 추가 입력란에 dongoh@etri.re.kr을 입력하고 계정을 선택하세요. 권한은 캡처처럼 편집자로 설정하세요.',
        '전송을 눌러 채점 계정에 파일을 공유하세요.',
      ],
      subNote:
        '공유를 완료한 뒤 파일의 공유 창에서 링크 복사를 눌러 URL을 복사하세요. 다음 단계에서 GitHub 제출 파일에 붙여 넣습니다.',
      highlightLabel: '공유할 채점 계정',
      highlight: 'dongoh@etri.re.kr',
      image: google2Img,
      imageAlt: '2단계: 공유 창에 dongoh@etri.re.kr 계정을 추가하고 전송 버튼을 누르는 화면',
    },
    {
      step: 3,
      title: '제출할 링크를 파일에 입력하세요',
      summary: '아래 태스크 카드에서 GitHub 제출을 연 뒤, 이미지의 번호 순서대로 입력하세요.',
      actions: [
        '파일명에 태스크번호_팀명.txt를 입력하세요. \n예: 01_team-alpha.txt',
        '본문에 해당 태스크의 Google Drive 공유 URL을 한 줄로 붙여 넣으세요.',
        'Commit changes…를 누르세요.',
      ],
      subNote: '',
      highlightLabel: '태스크 번호',
      highlight:
        '01: 기본 협업-지도 제작\n02: 기본 협업-사람 찾기\n03: 재난 대응-지도 제작\n04: 재난 대응-FireEdit\n05: 재난 대응-화재 사람 찾기\n06: 오더 피킹-지도 제작\n07: 오더 피킹-오더 피킹',
      image: step1Img,
      imageAlt: '3단계: 태스크번호_팀명.txt 및 구글 드라이브 공유 링크 입력 화면',
    },
    {
      step: 4,
      title: '파일 변경을 저장하세요',
      summary: '이미지의 번호에 맞춰 변경 내용을 저장하세요.',
      actions: [
        'Commit message는 자동으로 입력된 내용을 그대로 두세요.',
        'Propose changes를 눌러 내 Fork의 새 브랜치에 파일을 저장하세요.',
      ],
      subNote: '다음 단계에서 원본 저장소에 PR을 보내야 제출 요청이 등록됩니다.',
      highlightLabel: 'Commit message (수정하지 않아도 됩니다)',
      highlight: 'Create 01_team-alpha.txt',
      image: step2Img,
      imageAlt: '4단계: 자동 입력된 Commit message를 확인하고 Propose changes를 누르는 화면',
    },
    {
      step: 5,
      title: '변경 내용을 확인하세요',
      summary:
        'Comparing changes 화면에서 제출할 파일과 링크가 맞는지 확인하세요. base repository가 원본 제출 저장소이고 base가 main인지 확인한 뒤, 초록색 Create pull request를 누릅니다.',
      subNote:
        'head repository는 내 Fork, compare는 파일을 저장한 브랜치입니다. 캡처의 계정명은 예시이므로 아래 원본 저장소명을 기준으로 확인하세요.',
      highlightLabel: 'base repository → base',
      highlight: `${repository} → main`,
      image: step3Img,
      imageAlt: '5단계: 제출 대상과 변경 내용을 확인하고 Create pull request를 누르는 화면',
    },
    {
      step: 6,
      title: 'PR을 보내 제출을 완료하세요',
      summary:
        'Open a pull request 화면에서 제목에 태스크 번호와 팀명이 맞게 들어갔는지 확인하세요. 자동 입력된 제목을 그대로 사용해도 됩니다.\n하단의 Create pull request를 한 번 더 누르면 PR이 생성됩니다.',
      subNote: 'PR(Pull Request)은 내 Fork의 제출 파일을 원본 저장소에 반영해 달라는 요청입니다.',
      highlightLabel: 'PR 제목 예시',
      highlight: 'Create 01_team-alpha.txt',
      image: step4Img,
      imageAlt:
        '6단계: Open a pull request 화면에서 제목을 확인하고 Create pull request 버튼을 누르는 화면',
    },
    {
      step: 7,
      title: '내 제출 내역을 확인하세요',
      summary: '이미지의 번호에 맞춰 내 제출 요청이 등록되었는지 확인하세요.',
      actions: [
        '원본 제출 저장소의 Pull requests 탭을 여세요.',
        '목록에서 내 태스크 번호와 팀명이 포함된 PR을 확인하세요. 해당 PR이 보이면 제출 요청이 등록된 것입니다.',
      ],
      subNote:
        'PR을 열어 Files changed에서 파일명과 링크를 다시 확인하세요. PR 생성은 제출 요청의 등록이며, 채점 완료를 의미하지는 않습니다.',
      highlightLabel: '확인할 항목',
      highlight: '태스크 번호 · 팀명 · 제출 링크',
      image: step5Img,
      imageAlt: '7단계: 원본 저장소의 Pull requests 목록에서 제출한 PR을 확인하는 화면',
    },
  ]

  const formatIndex = ref(0)
  const formatTabs = ['01 · 02 · 03 · 05 정책', '06 · 07 정책', '04 · Fire Edit', '트랙 D · O']
  const formatNotes = computed(() => [
    {
      text: `파일명 예시의 TEAM은 팀명입니다.${formatIndex.value !== 2 ? ' 태스크 번호는 01처럼 두 자리로 작성하세요.' : ''}`,
      emphasis: false,
    },
    ...(formatIndex.value < 2
      ? [
          {
            text: '내부 경로는 submission.json에 맞추고, 파일수는 2,000개 이하로 준비하세요.',
            emphasis: false,
          },
          { text: '보조 규칙이 없으면 README.md에 ‘없음’으로 적어 주세요.', emphasis: true },
        ]
      : []),
  ])

  function onFormatKey(event: KeyboardEvent, index: number) {
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % formatTabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + formatTabs.length) % formatTabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = formatTabs.length - 1
    else return
    event.preventDefault()
    formatIndex.value = next
    const tab = (
      event.currentTarget as HTMLElement
    ).parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
    tab?.focus()
  }

  const currentIndex = ref(0)
  const imageErrorMap = ref<Record<number, boolean>>({})

  const currentStep = computed(() => submitSteps[currentIndex.value])

  function goToStep(index: number) {
    currentIndex.value = index
  }

  function nextStep() {
    currentIndex.value = (currentIndex.value + 1) % submitSteps.length
  }

  function prevStep() {
    currentIndex.value = (currentIndex.value - 1 + submitSteps.length) % submitSteps.length
  }

  function handleImageError(step: number) {
    imageErrorMap.value[step] = true
  }

  function submissionUrl(folder?: string) {
    if (!folder) return repositoryUrl
    return `${repositoryUrl}/new/main/submit/${folder.split('/').map(encodeURIComponent).join('/')}`
  }
</script>

<template>
  <div class="page-stack flex flex-col gap-6">
    <div class="page-heading">
      <div>
        <span class="eyebrow">SUBMIT</span>
        <h1><strong>Submit</strong></h1>
        <p class="font-medium">참여한 태스크마다 GitHub에서 PR을 하나씩 열어 제출하세요.</p>
      </div>
      <div
        v-if="repositoryUrl"
        class="data-page-actions"
      >
        <a
          :href="repositoryUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="data-page-action release-shortcut"
        >
          <AppIcon
            name="file"
            :size="17"
          />
          제출 저장소
        </a>
      </div>
    </div>

    <!-- 통합 제출 가이드 카드 (상단: 제출 파일 형식 / 하단: GitHub 제출 방법) -->
    <section
      class="submit-guide flex flex-col"
      aria-label="제출 안내"
    >
      <section
        class="drive-guide p-5 pb-4"
        aria-labelledby="drive-guide-title"
      >
        <h2
          id="drive-guide-title"
          class="text-[17px] font-bold tracking-tight text-[#191f28]"
        >
          제출 파일 형식 및 사전 준비
        </h2>
        <p class="mt-2 mb-4 text-sm leading-relaxed text-[#6b7684]">
          아래 제출 파일 형식에서 태스크에 맞는 파일 구조를 확인하세요. 업로드한 결과물의 공유
          링크는 태스크번호_팀명.txt 파일에 한 줄로 입력해 GitHub로 제출합니다.
        </p>
        <details
          class="fork-guide submission-format-card"
          aria-labelledby="file-guide-title"
        >
          <summary>
            <span class="file-guide-badge">태스크별 안내</span>
            <span class="fork-heading">
              <b id="file-guide-title">태스크별 제출 파일 구성</b>
              <small>참여한 태스크의 파일 형식과 구성을 확인하세요.</small>
            </span>
            <AppIcon
              name="chevron"
              :size="18"
            />
          </summary>
          <div class="format-toggle-content">
            <div
              class="format-tabs"
              role="tablist"
              aria-label="태스크별 제출 형식"
            >
              <button
                v-for="(label, index) in formatTabs"
                :id="`format-tab-${index}`"
                :key="label"
                type="button"
                role="tab"
                :aria-selected="formatIndex === index"
                :aria-controls="`format-panel-${index}`"
                :tabindex="formatIndex === index ? 0 : -1"
                :class="{ active: formatIndex === index }"
                @click="formatIndex = index"
                @keydown="onFormatKey($event, index)"
              >
                <span>{{ label.replace(/ 정책$| · Fire Edit$/, '') }}</span>
                <span>
                  {{ index === 3 ? '작업 분할' : index === 2 ? 'Fire Edit' : '강화학습 정책' }}
                </span>
              </button>
            </div>
            <div
              v-show="formatIndex === 0"
              id="format-panel-0"
              role="tabpanel"
              aria-labelledby="format-tab-0"
              tabindex="0"
              class="format-panel"
            >
              <div class="format-panel-heading">
                <span>
                  <span class="guide-label">01 · 02 · 03 · 05</span>
                  <b class="text-[15.5px] font-bold text-[#191f28]">강화학습 정책</b>
                  <span class="guide-note">태스크번호_TEAM_20261120.zip</span>
                </span>
                <aside
                  class="format-panel-notes"
                  aria-label="파일 준비 시 참고 사항"
                >
                  <p
                    v-for="note in formatNotes"
                    :key="note.text"
                    :class="{ 'format-note-emphasis': note.emphasis }"
                  >
                    {{ note.text }}
                  </p>
                </aside>
              </div>
              <div class="guide-body">
                <p>
                  아래 파일과 폴더를 ZIP 파일 하나로 묶어 Google Drive에 태스크별로 업로드해 주세요.
                </p>
                <pre class="drive-tree"><code>태스크번호_TEAM_20261120.zip
├── submission.json
├── README.md
├── policy/
│   ├── policy.py
│   └── weights.pt
└── training/
    ├── train.py
    └── runs/train/
        ├── config.json
        └── log.jsonl</code></pre>
                <div class="file-descriptions">
                  <p>
                    <code>submission.json</code>
                    : 과제, 정책 파일·클래스, 가중치, 규격 버전, 시드, 학습 명령, 설정·기록 경로
                  </p>
                  <p>
                    <code>README.md</code>
                    : 학습·평가 실행 방법, 패키지와 버전, 학습 시간과 장비, 보조 규칙
                  </p>
                  <p>
                    <code>policy.py</code>
                    : 정책 코드
                  </p>
                  <p>
                    <code>weights.pt</code>
                    : 학습한 가중치
                  </p>
                  <p>
                    <code>train.py</code>
                    : 전체 학습 코드
                  </p>
                  <p>
                    <code>config.json</code>
                    : 학습 설정과 시드
                  </p>
                  <p>
                    <code>log.jsonl</code>
                    : 학습 기록
                  </p>
                </div>
              </div>
            </div>
            <div
              v-show="formatIndex === 1"
              id="format-panel-1"
              role="tabpanel"
              aria-labelledby="format-tab-1"
              tabindex="0"
              class="format-panel"
            >
              <div class="format-panel-heading">
                <span>
                  <span class="guide-label">06 · 07</span>
                  <b class="text-[15.5px] font-bold text-[#191f28]">강화학습 정책</b>
                  <span class="guide-note">태스크번호_TEAM_20261120.zip</span>
                </span>
                <aside
                  class="format-panel-notes"
                  aria-label="파일 준비 시 참고 사항"
                >
                  <p
                    v-for="note in formatNotes"
                    :key="note.text"
                    :class="{ 'format-note-emphasis': note.emphasis }"
                  >
                    {{ note.text }}
                  </p>
                </aside>
              </div>
              <div class="guide-body">
                <p>
                  아래 파일과 폴더를 ZIP 파일 하나로 묶어 Google Drive에 태스크별로 업로드해 주세요.
                </p>
                <pre class="drive-tree"><code>태스크번호_TEAM_20261120.zip
├── submission.json
├── README.md
├── policy/
│   ├── policy.py
│   └── weights.pt
└── training/
    ├── train.py
    ├── config.json
    └── train_log.json</code></pre>
                <div class="file-descriptions">
                  <p>
                    <code>submission.json</code>
                    : 과제, 정책 파일·클래스, 가중치, 규격 버전, 시드, 학습 명령, 설정·기록 경로
                  </p>
                  <p>
                    <code>README.md</code>
                    : 학습·평가 실행 방법, 패키지와 버전, 학습 시간과 장비, 보조 규칙
                  </p>
                  <p>
                    <code>training/config.json</code>
                    : 학습 설정, 시드
                  </p>
                  <p>
                    <code>training/train_log.json</code>
                    : 학습 기록
                  </p>
                </div>
              </div>
            </div>
            <div
              v-show="formatIndex === 2"
              id="format-panel-2"
              role="tabpanel"
              aria-labelledby="format-tab-2"
              tabindex="0"
              class="format-panel"
            >
              <div class="format-panel-heading">
                <span>
                  <span class="guide-label">04 · Fire Edit</span>
                  <b class="text-[15.5px] font-bold text-[#191f28]">편집된 프레임과 처리 시간</b>
                  <span class="guide-note">04_TEAM_20261120.zip</span>
                </span>
                <aside
                  class="format-panel-notes"
                  aria-label="파일 준비 시 참고 사항"
                >
                  <p
                    v-for="note in formatNotes"
                    :key="note.text"
                    :class="{ 'format-note-emphasis': note.emphasis }"
                  >
                    {{ note.text }}
                  </p>
                </aside>
              </div>
              <div class="guide-body">
                <p>
                  아래 파일들과 ZIP을 ZIP 파일 하나로 묶어 Google Drive에 태스크별로 업로드해
                  주세요.
                </p>
                <pre class="drive-tree"><code>04_TEAM_20261120.zip
├── log.txt
├── frames.zip
└── README.md</code></pre>
                <div class="file-descriptions">
                  <p>
                    <code>log.txt</code>
                    : 프레임별 처리 시간 6,705줄
                  </p>
                  <p>
                    <code>frames.zip</code>
                    : 편집된 프레임 6,705장 (약 9 GB)
                  </p>
                  <p>
                    <code>README.md</code>
                    : 팀 이름, 모델 설명, 사용 GPU
                  </p>
                </div>
              </div>
            </div>
            <div
              v-show="formatIndex === 3"
              id="format-panel-3"
              role="tabpanel"
              aria-labelledby="format-tab-3"
              tabindex="0"
              class="format-panel"
            >
              <div class="format-panel-heading">
                <span>
                  <span class="guide-label">트랙 D · O</span>
                  <b class="text-[15.5px] font-bold text-[#191f28]">작업 분할</b>
                  <span class="guide-note">작업분할_TEAM_20261120.zip</span>
                </span>
                <aside
                  class="format-panel-notes"
                  aria-label="파일 준비 시 참고 사항"
                >
                  <p
                    v-for="note in formatNotes"
                    :key="note.text"
                    :class="{ 'format-note-emphasis': note.emphasis }"
                  >
                    {{ note.text }}
                  </p>
                </aside>
              </div>
              <div class="guide-body">
                <p>아래 파일과 폴더를 ZIP 파일 하나로 묶어주세요.</p>
                <pre class="drive-tree"><code>작업분할_TEAM_20261120.zip
├── manifest.json
├── plans/
│   └── &lt;문항 ID&gt;.py
└── method/</code></pre>
                <div class="file-descriptions">
                  <p>
                    <code>manifest.json</code>
                    : 자기 신고서 (형식:
                    <code>llmtd-submission/0</code>
                    )
                  </p>
                  <p>
                    <code>plans/&lt;문항 ID&gt;.py</code>
                    : 문항마다 계획 파일을 하나씩 넣어주세요.
                  </p>
                  <p>
                    <code>method/</code>
                    : 계획을 만든 스크립트, 프롬프트, 설정, 실행 설명 등 방법 자료를 포함하세요.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </details>
      </section>
      <details class="fork-guide">
        <summary>
          <span class="file-guide-badge">처음 한 번만</span>
          <span class="fork-heading">
            <b>GitHub Fork 만들기</b>
            <small>이미 Fork가 있다면 바로 아래 제출 단계로 이동하세요.</small>
          </span>
          <AppIcon
            name="chevron"
            :size="18"
          />
        </summary>
        <div class="fork-content">
          <img
            :src="forkImg"
            alt="GitHub Fork 생성 화면 하단의 Create fork 버튼"
            class="fork-image"
          />
          <div class="fork-instructions">
            <h3>내 계정에 제출 저장소를 복사하세요</h3>
            <ol>
              <li>
                아래 버튼으로 Fork 생성 페이지를 엽니다. GitHub 로그인이 필요하면 먼저 로그인하세요.
              </li>
              <a
                :href="repositoryUrl + '/fork'"
                target="_blank"
                rel="noopener noreferrer"
                class="next-step-cta"
              >
                Fork 만들기 ↗
              </a>
              <li>
                Owner가 내 계정인지 확인하고, 하단의
                <strong class="bg-green-700 p-1.5 rounded-lg text-white">Create fork</strong>
                를 누르세요.
              </li>
              <li>생성이 끝나면 이 페이지로 돌아와 아래 제출 단계를 진행하세요.</li>
            </ol>
          </div>
        </div>
      </details>
      <details
        class="fork-guide submit-method-guide"
        aria-labelledby="web-guide-title"
      >
        <summary>
          <span class="file-guide-badge">제출 {{ submitSteps.length }}단계</span>
          <span class="fork-heading">
            <b id="web-guide-title">태스크 제출 방법</b>
            <small>파일 작성부터 PR 제출 확인까지 순서대로 따라 해 보세요.</small>
          </span>
          <AppIcon
            name="chevron"
            :size="18"
          />
        </summary>
        <div class="submit-method-content">
          <!-- <div class="mb-3 flex justify-end">
            <span class="step-pill-counter">{{ currentStep.step }} / {{ submitSteps.length }}</span>
          </div> -->
          <div class="grid items-center gap-7 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,0.9fr)]">
            <!-- 왼쪽: 크게 확보된 캡처 이미지 + 하단 숫자 페이지네이션 -->
            <div class="flex flex-col gap-3.5">
              <button
                type="button"
                class="step-image-frame group"
                :aria-label="`${currentStep.step}단계 이미지 (클릭하면 다음 단계로 이동)`"
                @click="nextStep"
              >
                <img
                  v-if="!imageErrorMap[currentStep.step]"
                  :src="currentStep.image"
                  :alt="currentStep.imageAlt"
                  class="step-image"
                  @error="handleImageError(currentStep.step)"
                />
                <div
                  v-else
                  class="step-image-placeholder"
                >
                  <span class="step-chip">STEP {{ currentStep.step }}</span>
                  <p class="text-sm font-bold text-[#191f28]">{{ currentStep.title }}</p>
                  <p class="text-xs text-[#6b7684]">이미지를 불러올 수 없습니다</p>
                </div>

                <span class="next-image-toast">클릭해서 다음 단계 보기</span>
              </button>

              <!-- 하단 숫자 버튼 -->
              <div
                class="flex flex-wrap items-center justify-center gap-1.5"
                role="group"
                aria-label="제출 단계 선택"
              >
                <button
                  type="button"
                  class="step-nav-arrow"
                  aria-label="이전 단계"
                  @click="prevStep"
                >
                  ‹
                </button>

                <button
                  v-for="(item, idx) in submitSteps"
                  :key="item.step"
                  type="button"
                  :aria-pressed="currentIndex === idx"
                  :aria-label="`${item.step}단계: ${item.title}`"
                  class="step-number-btn"
                  :class="{ active: currentIndex === idx }"
                  @click="goToStep(idx)"
                >
                  {{ item.step }}
                </button>

                <button
                  type="button"
                  class="step-nav-arrow"
                  aria-label="다음 단계"
                  @click="nextStep"
                >
                  ›
                </button>
              </div>
            </div>

            <!-- 오른쪽: 단계별 설명 -->
            <div class="flex h-full flex-col justify-between gap-5 py-1">
              <div class="flex flex-col gap-3">
                <div>
                  <span class="step-chip">STEP {{ currentStep.step }}</span>
                </div>

                <h3
                  class="whitespace-pre-line break-keep text-[19px] leading-snug font-bold tracking-tight text-[#191f28]"
                >
                  {{ currentStep.title }}
                </h3>

                <p
                  class="whitespace-pre-line break-keep text-[15px] leading-[1.65] font-medium text-[#333d4b]"
                >
                  {{ currentStep.summary }}
                </p>

                <ol
                  v-if="currentStep.actions"
                  class="step-action-list"
                  aria-label="이미지 번호별 안내"
                >
                  <li
                    v-for="(action, index) in currentStep.actions"
                    :key="index"
                    class="whitespace-pre-line"
                  >
                    <span class="step-action-number">{{ ['①', '②', '③'][index] }}</span>
                    <span>{{ action }}</span>
                  </li>
                </ol>

                <p
                  v-if="currentStep.subNote"
                  class="whitespace-pre-line break-keep text-[13.5px] leading-relaxed text-[#6b7684]"
                >
                  {{ currentStep.subNote }}
                </p>

                <div
                  v-if="currentStep.highlight"
                  class="step-highlight-pill mt-1"
                >
                  <span
                    v-if="currentStep.highlightLabel"
                    class="text-[11px] font-semibold text-[#6b7684]"
                  >
                    {{ currentStep.highlightLabel }}
                  </span>
                  <code class="whitespace-pre-line text-[14px] font-bold text-[#1b64da]">
                    {{ currentStep.highlight }}
                  </code>
                </div>
              </div>

              <div class="flex items-center justify-between pt-2">
                <span class="text-xs text-[#8b95a1]">사진 클릭 시 다음 단계</span>
                <button
                  type="button"
                  class="next-step-cta"
                  @click="nextStep"
                >
                  {{ currentIndex === submitSteps.length - 1 ? '처음부터 다시' : '다음 단계' }}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </details>
    </section>

    <p
      v-if="!repositoryUrl"
      class="panel"
      role="status"
    >
      제출 저장소 링크가 아직 설정되지 않았습니다.
    </p>
    <p
      v-if="store.loading"
      class="panel"
      role="status"
    >
      태스크를 불러오는 중입니다…
    </p>
    <section
      v-else-if="store.error"
      class="panel"
      role="alert"
    >
      <h2><strong>태스크를 불러올 수 없습니다.</strong></h2>
      <p class="form-error">{{ store.error }}</p>
      <button
        class="table-action"
        type="button"
        @click="store.load"
      >
        다시 시도
      </button>
    </section>
    <section
      v-else
      class="scenario-grid grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      aria-label="태스크별 제출 링크"
    >
      <ScenarioCard
        v-for="(scenario, index) in store.scenarios"
        :key="scenario.id"
        :scenario="scenario"
        :number="index + 1"
      >
        <div
          v-for="task in scenario.tasks"
          :key="task.id"
          class="download-task-row"
        >
          <component
            :is="repositoryUrl ? 'a' : 'div'"
            :href="repositoryUrl ? submissionUrl(task.submissionFolder) : undefined"
            :target="repositoryUrl ? '_blank' : undefined"
            :rel="repositoryUrl ? 'noopener noreferrer' : undefined"
            class="download-task-link"
          >
            <span>
              <b class="font-bold">{{ task.name }}</b>
              <span class="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                <small class="txt-badge">{{ task.id.replace('task-', '') }}</small>
                <small>
                  {{
                    !repositoryUrl
                      ? '링크 준비 중'
                      : task.submissionFolder
                        ? 'GitHub 제출'
                        : 'GitHub 저장소'
                  }}
                </small>
              </span>
            </span>
            <AppIcon
              v-if="repositoryUrl"
              name="chevron"
            />
          </component>
        </div>
      </ScenarioCard>
    </section>
  </div>
</template>

<style scoped>
  .step-action-list {
    display: grid;
    /* gap: 14px; */
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .step-action-list li {
    --action-line-height: 24.5px;
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    align-items: start;
    gap: 4px;
    color: #333d4b;
    font-size: 14px;
    line-height: var(--action-line-height);
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
  .step-action-number {
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: start;
    height: var(--action-line-height);
    color: #191f28;
    font-size: 24px;
    font-weight: 400;
    line-height: 1;
  }
  .submit-method-content {
    padding: 0 18px 18px;
  }
  .fork-guide.submission-format-card {
    margin: 0;
    border-color: #e5e8eb;
    border-radius: 12px;
    background: #fff;
  }
  .file-guide-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 78px;
    line-height: 1.5;
    padding: 5px 9px;
    border-radius: 6px;
    background: #e8f3ff;
    color: #1b64da;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }
  .submission-format-card > summary .fork-heading {
    flex: 1;
    min-width: 0;
  }
  .format-option.submission-format-card,
  .format-option.submission-format-card[open] {
    background: #fff;
    border-color: #dce7f5;
  }
  .format-option.submission-format-card:hover {
    border-color: #9fc3f5;
  }
  .submission-format-card .format-tabs {
    background: #fff;
    border-bottom: 1px solid #e5edf8;
    border-radius: 0;
    padding: 0;
    gap: 12px;
  }
  .submission-format-card .format-tabs button {
    border-radius: 0;
    border-bottom: 2px solid transparent;
  }
  .submission-format-card .format-tabs button.active {
    background: #fff;
    border-bottom-color: #3182f6;
    box-shadow: none;
  }
  .submission-format-card .format-panel {
    background: #fff;
    border-color: #e5edf8;
  }
  .format-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px;
    border: 1px solid #e5e8eb;
    border-radius: 10px;
    background: #f9fafb;
    color: #333d4b;
    font-size: 14px;
    font-weight: 700;
    list-style: none;
    cursor: pointer;
  }
  .format-toggle::-webkit-details-marker {
    display: none;
  }
  .format-toggle:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 2px;
  }
  .link-file-guide[open] > .format-toggle svg {
    transform: rotate(90deg);
  }
  .format-toggle-content {
    padding: 0 18px 18px;
  }
  .format-tabs {
    display: flex;
    gap: 4px;
    padding: 5px;
    margin-bottom: 16px;
    border-radius: 12px;
    background: #f2f4f6;
  }
  .format-tabs button {
    flex: 1;
    padding: 11px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 700;
    color: #6b7684;
    cursor: pointer;
  }
  .format-tabs button.active {
    background: #fff;
    color: #1b64da;
    box-shadow: 0 2px 6px #191f2810;
  }
  .format-tabs button:focus-visible,
  .format-panel:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 2px;
  }
  .format-panel {
    padding: 20px;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #f9fafb;
  }
  .format-panel-heading {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px 28px;
    align-items: start;
    /* margin-bottom: 16px; */
  }
  .format-panel-notes {
    display: grid;
    gap: 3px;
    align-self: start;
    margin-top: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    background: #f0f6ff;
    color: #334b6b;
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  .format-panel-notes p {
    margin: 0;
  }
  .format-panel-notes .format-note-emphasis {
    color: #c43e3e;
    font-weight: 700;
  }
  .format-panel-heading > span {
    display: grid;
    gap: 4px;
    padding-top: 0;
    margin-bottom: 0;
  }
  .format-panel .guide-body {
    padding: 0;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    column-gap: 28px;
    align-items: start;
  }
  .format-panel .guide-body > p:first-child {
    grid-column: 1 / -1;
  }
  .format-panel .drive-tree {
    grid-column: 1;
    grid-row: 2;
    margin: 0;
  }
  .format-panel .file-descriptions {
    grid-column: 2;
    grid-row: 2;
    display: grid;
    gap: 0.55rem;
    align-content: start;
  }
  .link-file-guide {
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid #e5e8eb;
  }
  @media (max-width: 767px) {
    .format-panel-heading {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .format-panel-heading > span {
      padding-top: 0;
    }
    .format-tabs button {
      padding: 10px 5px;
      font-size: 11px;
    }
    .format-panel {
      padding: 16px;
    }
    .format-panel .guide-body {
      display: flex;
      flex-direction: column;
      align-items: stretch;
    }
  }
  .drive-guide .guide-body {
    min-width: 0;
  }
  .drive-guide .drive-tree {
    overflow-x: auto;
    padding: 14px;
    font-size: 11px;
    line-height: 1.8;
    white-space: pre;
  }
  .drive-guide .drive-tree code {
    padding: 0;
    border: 0;
    background: transparent;
    font-size: inherit;
  }
  .submission-intro {
    padding: 16px 16px 20px;
    /* background: linear-gradient(120deg, #f4f8ff, #fff); */
  }
  .submission-intro h2 {
    /* margin: 12px 0 8px; */
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.04em;
    color: #191f28;
  }
  .submission-intro p {
    max-width: 740px;
    font-size: 13px;
    line-height: 1.8;
    color: #6b7684;
    word-break: keep-all;
  }
  .submission-format {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 40px;
    margin: 20px 0 12px;
  }
  .submission-format > div {
    display: grid;
    gap: 6px;
  }
  .submission-format span {
    font-size: 12px;
    color: #6b7684;
  }
  .submission-format code,
  .submission-format b {
    font-size: 15px;
    font-weight: 700;
    color: #1b64da;
  }
  .fork-guide {
    margin: 0 20px 16px;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #fff;
  }
  .fork-guide summary {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px;
    cursor: pointer;
    list-style: none;
  }
  .fork-guide summary::-webkit-details-marker {
    display: none;
  }
  .fork-guide summary > svg {
    margin-left: auto;
    flex-shrink: 0;
  }
  .fork-guide[open] summary > svg {
    transform: rotate(90deg);
  }
  .fork-badge {
    background: #eaf7f2;
    color: #16805d;
    padding: 5px 9px;
    font-size: 11px;
    font-weight: 700;
    border-radius: 6px;
    white-space: nowrap;
  }
  .fork-heading {
    display: grid;
    gap: 4px;
  }
  .fork-heading b {
    color: #333d4b;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.5;
  }
  .fork-heading small {
    color: #8b95a1;
    font-size: 12px;
  }
  .fork-content {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 24px;
    padding: 0 18px 18px;
    align-items: center;
  }
  .fork-image {
    width: 100%;
    border: 1px solid #eef0f3;
    border-radius: 8px;
  }
  .fork-instructions h3 {
    font-size: 16px;
    font-weight: 700;
    color: #191f28;
  }
  .fork-instructions ol {
    list-style: decimal;
    padding-left: 20px;
    margin: 14px 0;
    display: grid;
    gap: 10px;
    font-size: 13px;
    line-height: 1.7;
    color: #4e5968;
  }
  /* .fork-instructions p {
    margin-top: 12px;
    font-size: 12px;
    line-height: 1.7;
    color: #8b95a1;
  } */
  .fork-guide summary:focus-visible,
  .step-number-btn:focus-visible,
  .next-step-cta:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 3px;
  }
  @media (max-width: 767px) {
    .submission-intro {
      padding: 20px;
    }
    .submission-intro h2 {
      font-size: 21px;
    }
    .fork-content {
      grid-template-columns: 1fr;
    }
    .fork-guide summary {
      flex-wrap: wrap;
      gap: 10px;
    }
    .fork-heading {
      flex: 1;
      min-width: 160px;
    }
  }
  .guide-body code,
  .guide-body pre {
    background-color: #ffffff;
    border: 1px solid #e5e8eb;
    padding: 2px 5px;
    border-radius: 5px;
    color: #333d4b;
  }

  .download-task-link .txt-badge {
    background: #e8f3ff;
  }

  .submit-guide {
    overflow: hidden;
    border: 1px solid #e5e8eb;
    border-radius: 14px;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
  }

  /* 상단 2열 제출 파일 형식 박스 */
  .format-option {
    border: 1px solid #eef0f3;
    border-radius: 12px;
    background: #f9fafb;
    transition:
      border-color 0.15s ease,
      background-color 0.15s ease;
  }

  .format-option:hover {
    border-color: #d1d6db;
  }

  .format-option[open] {
    background: #f9fafb;
    border-color: #d1d6db;
  }

  .format-option summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem 1.1rem;
    cursor: pointer;
    list-style: none;
  }

  .format-option summary::-webkit-details-marker {
    display: none;
  }

  .format-option summary:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: -3px;
    border-radius: 12px;
  }

  .format-option summary > span {
    display: grid;
    gap: 0.15rem;
  }

  .guide-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: #6b7684;
  }

  .guide-note {
    font-size: 0.8rem;
    color: #8b95a1;
  }

  .fire-edit .guide-label {
    color: var(--orange);
  }

  .format-option[open] summary > svg {
    transform: rotate(90deg);
  }

  .guide-body {
    display: grid;
    gap: 0.55rem;
    margin: 0;
    padding: 0.2rem 1.1rem 1rem;
    font-size: 0.82rem;
    line-height: 1.6;
    color: #4e5968;
  }

  /* 하단 GitHub 제출 단계 UI */
  .step-pill-counter {
    padding: 0.25rem 0.7rem;
    border-radius: 999px;
    background: #f2f4f6;
    color: #4e5968;
    font-size: 0.8rem;
    font-weight: 700;
  }

  .step-image-frame {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    aspect-ratio: 16 / 9.2;
    overflow: hidden;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #f9fafb;
    cursor: pointer;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  .step-image-frame:hover {
    border-color: #3182f6;
    box-shadow: 0 6px 16px rgba(49, 130, 246, 0.08);
  }

  .step-image-frame:focus-visible {
    outline: 2px solid #3182f6;
    outline-offset: 2px;
  }

  .step-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    background: #ffffff;
  }

  .step-image-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    width: 100%;
    height: 100%;
    padding: 1.25rem;
    text-align: center;
  }

  .next-image-toast {
    position: absolute;
    right: 0.75rem;
    bottom: 0.75rem;
    padding: 0.35rem 0.75rem;
    border-radius: 999px;
    background: rgba(25, 31, 40, 0.78);
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 600;
    opacity: 0;
    transform: translateY(2px);
    transition:
      opacity 0.15s ease,
      transform 0.15s ease;
  }

  .step-image-frame:hover .next-image-toast {
    opacity: 1;
    transform: translateY(0);
  }

  .step-number-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    background: #f2f4f6;
    color: #4e5968;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .step-number-btn:hover {
    background: #e5e8eb;
    color: #191f28;
  }

  .step-number-btn.active {
    background: #3182f6;
    color: #ffffff;
  }

  .step-nav-arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    color: #8b95a1;
    font-size: 1.1rem;
    font-weight: 700;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  .step-nav-arrow:hover {
    background: #f2f4f6;
    color: #191f28;
  }

  .step-chip {
    display: inline-block;
    padding: 0.22rem 0.6rem;
    border-radius: 6px;
    background: #e8f3ff;
    color: #1b64da;
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.02em;
  }

  .step-highlight-pill {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    padding: 0.75rem 0.95rem;
    border-radius: 12px;
    background: #f4f8ff;
    word-break: break-all;
  }

  .next-step-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.45rem 0.85rem;
    border-radius: 8px;
    background: #e8f3ff;
    color: #1b64da;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .next-step-cta:hover {
    background: #d3e6ff;
  }

  .format-tabs button > span {
    display: block;
  }
  .format-tabs button > span + span {
    margin-top: 4px;
    font-size: 11px;
    font-weight: 500;
  }
  .file-descriptions,
  .format-panel,
  .fork-instructions {
    min-width: 0;
  }

  @media (max-width: 767px) {
    .drive-guide {
      padding: 16px 12px;
    }
    .fork-guide {
      margin: 0 12px 16px;
    }
    .fork-guide > summary {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 18px;
      gap: 8px 12px;
      padding: 16px;
      align-items: start;
    }
    .fork-guide > summary > .file-guide-badge {
      grid-column: 1;
      justify-self: start;
      min-width: 78px;
    }
    .fork-guide > summary > .fork-heading {
      grid-column: 1;
      grid-row: 2;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .fork-guide > summary > svg {
      grid-column: 2;
      grid-row: 1 / span 2;
      align-self: center;
    }
    .fork-heading small {
      line-height: 1.65;
    }
    .format-toggle-content,
    .submit-method-content {
      padding: 0 12px 16px;
    }
    .fork-content {
      padding: 0 12px 16px;
      gap: 16px;
      min-width: 0;
    }
    .submission-format-card .format-tabs {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px;
    }
    .submission-format-card .format-tabs button {
      flex: 1 1 0;
      min-width: 0;
      min-height: 56px;
      padding: 10px 2px;
      font-size: 11px;
      line-height: 1.5;
      white-space: normal;
    }
    .format-tabs button > span + span {
      font-size: 10px;
    }
    .format-panel {
      padding: 12px;
    }
    .format-panel .guide-body {
      gap: 12px;
    }
    .format-panel .file-descriptions {
      gap: 8px;
      overflow-wrap: anywhere;
    }
    .drive-guide .drive-tree {
      max-width: 100%;
      padding: 10px;
    }
    .format-panel-heading .guide-note {
      overflow-wrap: anywhere;
    }
    .submit-method-content > .grid {
      gap: 20px;
      min-width: 0;
    }
    .submit-method-content > .grid > div {
      min-width: 0;
    }
    .step-image-frame {
      min-width: 0;
    }
    .step-number-btn,
    .step-nav-arrow {
      width: 36px;
      height: 44px;
    }
    .step-highlight-pill {
      overflow-wrap: anywhere;
    }
    .next-step-cta {
      min-height: 44px;
    }
  }
</style>
