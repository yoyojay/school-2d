import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  History,
  Plus,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ACCESS_POLICY_LABEL,
  HTML_SANDBOX_TEMPLATES,
  LESSON_FORMAT_LABEL,
  LIBRARY_WINGS,
  PUBLISH_STATUS_LABEL,
  TOUCHPOINT_MENU_SLOTS,
  detectLessonFormat,
  type AccessPolicy,
  type CourseBook,
  type CourseLesson,
  type CourseVersionSnapshot,
  type LibraryWingId,
  type PublishStatus,
} from '../data/yojoLibrary';
import {
  INITIAL_OPERATIONS_LEARNERS,
  type ContentReflowItem,
  type HomeworkSubmissionItem,
  type RedeemCodeRecord,
} from '../data/yojoEcosystem';

interface OperationsStudioModalProps {
  books: CourseBook[];
  initialTab?: 'publish' | 'codes' | 'learners' | 'reviews' | 'reflow';
  initialEditBookId?: string | null;
  redeemCodes: RedeemCodeRecord[];
  homeworkQueue: HomeworkSubmissionItem[];
  contentReflow: ContentReflowItem[];
  onSaveBook: (updated: CourseBook) => void;
  onCreateBook: (created: CourseBook) => void;
  onGenerateCode: (record: RedeemCodeRecord) => void;
  onRevokeCode: (code: string) => void;
  onReviewHomework: (
    id: string,
    status: 'approved' | 'featured',
    feedback: string,
  ) => void;
  onAddReflowItem: (item: Omit<ContentReflowItem, 'id'>) => void;
  onToggleReflowStatus: (id: string) => void;
  onFocusBookIn3D: (bookId: string) => void;
  onClose: () => void;
}

const SPINE_SWATCHES = [
  '#0b1c36',
  '#1565f5',
  '#22b573',
  '#d97706',
  '#0e7490',
  '#475569',
];

function bumpMinorVersion(ver: string): string {
  const m = ver.match(/^v(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return 'v1.1.0';
  return `v${m[1]}.${Number(m[2]) + 1}.0`;
}

export function OperationsStudioModal({
  books,
  initialTab = 'publish',
  initialEditBookId = null,
  redeemCodes,
  homeworkQueue,
  contentReflow,
  onSaveBook,
  onCreateBook,
  onGenerateCode,
  onRevokeCode,
  onReviewHomework,
  onAddReflowItem,
  onToggleReflowStatus,
  onFocusBookIn3D,
  onClose,
}: OperationsStudioModalProps) {
  const [tab, setTab] = useState<
    'publish' | 'codes' | 'learners' | 'reviews' | 'reflow'
  >(initialTab);

  const [selectedBookId, setSelectedBookId] = useState<string>(
    initialEditBookId ?? books[0]?.id ?? '',
  );
  const [draft, setDraft] = useState<CourseBook | null>(
    () => books.find((b) => b.id === (initialEditBookId ?? books[0]?.id)) ?? null,
  );
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [studioSubTab, setStudioSubTab] = useState<
    'basic' | 'lessons' | 'mobile-qa' | 'versions'
  >('lessons');
  const [changelogInput, setChangelogInput] = useState('');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const [codePreset, setCodePreset] = useState<
    'trial' | 'entry69' | 'core999' | 'system'
  >('trial');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const [reflowTitle, setReflowTitle] = useState('');
  const [reflowChannel, setReflowChannel] = useState<
    '小红书图文（AI资讯）' | '小红书视频（AI概念动画）' | '微信免费群福利帖'
  >('小红书图文（AI资讯）');
  const [reflowCta, setReflowCta] = useState(
    '评论「AI学习」→ 进小红书群留人 → 微信免费群领职场人版飞书 + 3 节免费课',
  );
  const [copiedMenuIdx, setCopiedMenuIdx] = useState<number | null>(null);

  useEffect(() => {
    const found = books.find((b) => b.id === selectedBookId);
    if (found) {
      setDraft(structuredClone(found));
      setActiveLessonIdx(0);
    }
  }, [selectedBookId, books]);

  const showToast = (msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => setSaveToast(null), 2400);
  };

  const handleCreateNewCourse = () => {
    const newId = `custom-${Date.now()}`;
    const num = books.length + 1;
    const initialLesson: CourseLesson = {
      id: `${newId}-l1`,
      title: '第 1 节：纯 HTML 互动跟练（无视频直进讲义）',
      duration: '15 分钟',
      deliverable: '首个互动产出',
      htmlPackage: {
        packageVersion: 'pkg-v1.0.0',
        entryTitle: '新建互动讲义沙盒',
        sandboxCode: HTML_SANDBOX_TEMPLATES.htmlCardBuilder,
        completionEventKey: 'YOJO_HTML_LESSON_COMPLETE',
      },
      articleMarkdown: '无需视频即可快速上架的互动课程，支持随时追加点播视频与作业。',
    };
    const newBook: CourseBook = {
      id: newId,
      callNumber: `NEW-${num}`,
      wingId: 'wing-entry-69',
      bayIndex: 0,
      shelfRow: 0,
      title: `新专题课 ${num}：HTML 互动实战`,
      subtitle: '通过运营后台无代码新建 · 支持 2D 书架即时上架',
      priceLabel: '¥99',
      tierName: '二区启航与诊断馆',
      funnelRole: '专题课新增',
      channelHint: 'YOJO AIcademy 后台直发',
      spineColor: '#1565f5',
      accentColor: '#ffc700',
      thickness: 0.26,
      height: 1.14,
      summary:
        '在运营后台创建的新课程，审核质检通过后切换为「已上架」即可直接出现在 2D 知识图书馆书架上。',
      accessPolicy: 'paid',
      publishStatus: 'draft',
      currentVersion: 'v1.0.0',
      lessons: [initialLesson],
      versionHistory: [
        {
          version: 'v1.0.0',
          updatedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
          author: '小宙老师',
          changelog: '新建课程草稿',
          title: `新专题课 ${num}：HTML 互动实战`,
          subtitle: '通过运营后台无代码新建 · 支持 2D 书架即时上架',
          priceLabel: '¥99',
          accessPolicy: 'paid',
          lessons: [initialLesson],
        },
      ],
      isCustom: true,
    };
    onCreateBook(newBook);
    setSelectedBookId(newBook.id);
    setDraft(structuredClone(newBook));
    setStudioSubTab('basic');
    showToast('已新建草稿课程，完善内容后点击「发布上架书架」即可显示在 2D 书架');
  };

  const updateLesson = (idx: number, updater: (l: CourseLesson) => CourseLesson) => {
    if (!draft) return;
    const nextLessons = draft.lessons.map((l, i) => (i === idx ? updater(l) : l));
    setDraft({ ...draft, lessons: nextLessons });
  };

  const handleAddLesson = () => {
    if (!draft) return;
    const idx = draft.lessons.length + 1;
    const added: CourseLesson = {
      id: `${draft.id}-l-${Date.now()}`,
      title: `第 ${idx} 节：新编排课节`,
      duration: '20 分钟',
      deliverable: '课节产出物',
      articleMarkdown:
        '按需勾选上方「视频点播 / HTML 互动包 / Prompt / 附件 / 作业」自由组合。',
    };
    setDraft({ ...draft, lessons: [...draft.lessons, added] });
    setActiveLessonIdx(draft.lessons.length);
  };

  const handleRemoveLesson = (idx: number) => {
    if (!draft || draft.lessons.length <= 1) return;
    const next = draft.lessons.filter((_, i) => i !== idx);
    setDraft({ ...draft, lessons: next });
    setActiveLessonIdx(Math.max(0, idx - 1));
  };

  const handleCommitVersion = (overrideStatus?: PublishStatus) => {
    if (!draft) return;
    const nextVer = bumpMinorVersion(draft.currentVersion);
    const nextStatus = overrideStatus ?? draft.publishStatus;
    const snapshot: CourseVersionSnapshot = {
      version: nextVer,
      updatedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      author: '小宙老师',
      changelog:
        changelogInput.trim() ||
        `更新课程编排与状态（${PUBLISH_STATUS_LABEL[nextStatus]}）`,
      title: draft.title,
      subtitle: draft.subtitle,
      priceLabel: draft.priceLabel,
      accessPolicy: draft.accessPolicy,
      lessons: structuredClone(draft.lessons),
    };
    const updated: CourseBook = {
      ...draft,
      publishStatus: nextStatus,
      currentVersion: nextVer,
      versionHistory: [snapshot, ...draft.versionHistory],
    };
    onSaveBook(updated);
    setDraft(structuredClone(updated));
    setChangelogInput('');
    showToast(
      `已保存 ${nextVer}（${PUBLISH_STATUS_LABEL[nextStatus]}），2D 知识书架已同步`,
    );
  };

  const handleRollback = (snap: CourseVersionSnapshot) => {
    if (!draft) return;
    const rolled: CourseBook = {
      ...draft,
      title: snap.title,
      subtitle: snap.subtitle,
      priceLabel: snap.priceLabel,
      accessPolicy: snap.accessPolicy,
      lessons: structuredClone(snap.lessons),
      currentVersion: snap.version,
    };
    onSaveBook(rolled);
    setDraft(structuredClone(rolled));
    showToast(`已回滚至历史版本 ${snap.version}`);
  };

  const handleCreateCode = () => {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const presets: Record<
      typeof codePreset,
      Omit<RedeemCodeRecord, 'code' | 'status' | 'createdAt'>
    > = {
      trial: {
        label: '微信免费群 · 三节免费试听卡（防下载 + 水印）',
        policy: 'trial-card',
        unlockBookIds: ['free-funnel-cta', 'free-3-lessons'],
        expiresNote: '进群领 · 仅在线观看带动态水印',
      },
      entry69: {
        label: '¥69 技能树入门课 + FL88 节点',
        policy: 'paid',
        unlockBookIds: ['entry-69-skilltree', 'entry-fl88-node'],
        expiresNote: '永久有效 · 含 Part 1 持续更新 + Part 2 试读',
      },
      core999: {
        label: '¥999 四章核心体系全包卡密',
        policy: 'paid',
        unlockBookIds: [
          'entry-69-skilltree',
          'core-ch1-ai',
          'hall-ch2-midlife',
          'core-ch3-design',
          'core-ch4-opc',
        ],
        expiresNote: '永久有效 · 含不单卖第四章 OPC',
      },
      system: {
        label: '双蒸馏系统（蒸馏工作 + Q 计划 2.0）通票',
        policy: 'paid',
        unlockBookIds: ['sys-distillation', 'sys-project-q', 'vault-3288-cohort'],
        expiresNote: '年度有效 · 含工作库原型与内容生产线',
      },
    };
    const prefixMap = {
      trial: 'YOJO-FREE3',
      entry69: 'YOJO-69',
      core999: 'YOJO-999',
      system: 'YOJO-QPLAN',
    };
    const chosen = presets[codePreset];
    onGenerateCode({
      code: `${prefixMap[codePreset]}-${suffix}`,
      ...chosen,
      status: 'active',
      createdAt: new Date().toISOString().slice(0, 10),
    });
  };

  const activeLesson = draft?.lessons[activeLessonIdx] ?? draft?.lessons[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="YOJO AIcademy 运营后台"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b1c36]/50 p-4 backdrop-blur-[2px] md:p-6"
    >
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#cddcf5] bg-[#f8fbff] text-[#0b1c36] shadow-2xl">
        {/* Top Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dbe7fb] bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0b1c36]">
              YOJO AIcademy 运营后台
            </h2>
            <p className="mt-0.5 text-xs text-[#647996]">
              无代码课程上架与版本回滚 · 卡密发放 · 学员进度 · 作业审核 · 内容回流
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#eef4ff] p-1">
              {(
                [
                  ['publish', '课程上架'],
                  ['codes', '卡密发放'],
                  ['learners', '学员进度'],
                  ['reviews', '作业审核'],
                  ['reflow', '内容回流'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tab === id
                      ? 'bg-[#0b1c36] text-white'
                      : 'text-[#4e6280] hover:text-[#0b1c36]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭运营后台"
              className="rounded-lg p-1.5 text-[#647996] hover:bg-[#eef4ff] hover:text-[#0b1c36]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Toast feedback bar */}
        {saveToast && (
          <div className="border-b border-[#bbf7d0] bg-[#ecfdf5] px-6 py-2 text-xs font-semibold text-[#15803d]">
            ✓ {saveToast}
          </div>
        )}

        {/* TAB 1: NO-CODE COURSE PUBLISHING STUDIO */}
        {tab === 'publish' && (
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            {/* Left Catalog Sidebar */}
            <div className="library-scroll flex w-full shrink-0 flex-col border-b border-[#dbe7fb] bg-white md:w-72 md:border-r md:border-b-0">
              <div className="flex items-center justify-between border-b border-[#e8f0fc] px-4 py-3">
                <span className="text-xs font-bold text-[#4e6280]">
                  书库目录（{books.length} 卷）
                </span>
                <button
                  type="button"
                  onClick={handleCreateNewCourse}
                  className="flex items-center gap-1 rounded-lg bg-[#1565f5] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0f52cc] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>新建课程</span>
                </button>
              </div>
              <div className="library-scroll flex-1 divide-y divide-[#eef4ff] overflow-y-auto">
                {books.map((b) => {
                  const isSel = b.id === selectedBookId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBookId(b.id)}
                      className={`w-full px-4 py-3 text-left transition-colors ${
                        isSel ? 'bg-[#eef4ff]' : 'hover:bg-[#f7faff]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-bold text-[#1565f5]">
                          {b.callNumber} · {b.currentVersion}
                        </span>
                        <span
                          className={
                            b.publishStatus === 'published'
                              ? 'font-semibold text-[#16a34a]'
                              : 'text-[#647996]'
                          }
                        >
                          {PUBLISH_STATUS_LABEL[b.publishStatus]}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-xs font-bold text-[#0b1c36]">
                        {b.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#647996]">
                        {b.tierName} · {b.lessons.length} 节 · {b.priceLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Course Editor */}
            {draft ? (
              <div className="flex min-h-0 flex-1 flex-col">
                {/* Editor Sub-navigation & Status Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dbe7fb] bg-[#f1f6ff] px-5 py-3">
                  <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-white p-1 border border-[#d6e4fa]">
                    {(
                      [
                        ['basic', '1. 建课与权限'],
                        ['lessons', '2. 自由编排课节'],
                        ['mobile-qa', '3. 手机预览质检'],
                        ['versions', '4. 版本与回滚'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setStudioSubTab(id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          studioSubTab === id
                            ? 'bg-[#0b1c36] text-white'
                            : 'text-[#4e6280] hover:text-[#0b1c36]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={draft.publishStatus}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          publishStatus: e.target.value as PublishStatus,
                        })
                      }
                      aria-label="上架状态"
                      className="rounded-lg border border-[#cddcf5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0b1c36]"
                    >
                      {(
                        [
                          'draft',
                          'scheduled',
                          'published',
                          'hidden',
                          'archived',
                        ] as PublishStatus[]
                      ).map((st) => (
                        <option key={st} value={st}>
                          状态：{PUBLISH_STATUS_LABEL[st]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleCommitVersion('published')}
                      className="rounded-lg border-2 border-[#0b1c36] bg-[#ffc700] px-3.5 py-1.5 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                    >
                      发布上架书架
                    </button>
                    {draft.publishStatus === 'published' && (
                      <button
                        type="button"
                        onClick={() => {
                          onFocusBookIn3D(draft.id);
                          onClose();
                        }}
                        className="rounded-lg border border-[#cddcf5] bg-white px-3 py-1.5 text-xs font-semibold text-[#1565f5] hover:border-[#1565f5] whitespace-nowrap shrink-0"
                      >
                        去书架查看
                      </button>
                    )}
                  </div>
                </div>

                {/* Editor Content Area */}
                <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto p-5">
                  {studioSubTab === 'basic' && (
                    <div className="max-w-3xl space-y-4 rounded-2xl border border-[#d6e4fa] bg-white p-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-semibold text-[#4e6280]">
                            课程书名
                          </label>
                          <input
                            value={draft.title}
                            onChange={(e) =>
                              setDraft({ ...draft, title: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-sm text-[#0b1c36]"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#4e6280]">
                            副标题 / 一句话定位
                          </label>
                          <input
                            value={draft.subtitle}
                            onChange={(e) =>
                              setDraft({ ...draft, subtitle: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-sm text-[#0b1c36]"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#4e6280]">
                            课程编号
                          </label>
                          <input
                            value={draft.callNumber}
                            onChange={(e) =>
                              setDraft({ ...draft, callNumber: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 font-mono text-sm text-[#0b1c36]"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#4e6280]">
                            定价标签
                          </label>
                          <input
                            value={draft.priceLabel}
                            onChange={(e) =>
                              setDraft({ ...draft, priceLabel: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 font-mono text-sm text-[#0b1c36]"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#4e6280]">
                            所属知识馆区
                          </label>
                          <select
                            value={draft.wingId}
                            onChange={(e) => {
                              const wId = e.target.value as Exclude<
                                LibraryWingId,
                                'overview'
                              >;
                              const wingObj = LIBRARY_WINGS.find(
                                (w) => w.id === wId,
                              );
                              setDraft({
                                ...draft,
                                wingId: wId,
                                tierName: wingObj?.shortLabel ?? draft.tierName,
                              });
                            }}
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-sm text-[#0b1c36]"
                          >
                            {LIBRARY_WINGS.filter((w) => w.id !== 'overview').map(
                              (w) => (
                                <option key={w.id} value={w.id}>
                                  {w.name}
                                </option>
                              ),
                            )}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-[#4e6280]">
                            访问与解锁权限规则
                          </label>
                          <select
                            value={draft.accessPolicy}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                accessPolicy: e.target.value as AccessPolicy,
                              })
                            }
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-sm text-[#0b1c36]"
                          >
                            {(['free', 'trial-card', 'paid'] as AccessPolicy[]).map(
                              (p) => (
                                <option key={p} value={p}>
                                  {ACCESS_POLICY_LABEL[p]}
                                </option>
                              ),
                            )}
                          </select>
                        </div>
                      </div>

                      {draft.publishStatus === 'scheduled' && (
                        <div>
                          <label className="text-xs font-semibold text-[#1565f5]">
                            定时发布时间
                          </label>
                          <input
                            type="datetime-local"
                            value={draft.scheduledAt ?? '2026-12-31T20:00'}
                            onChange={(e) =>
                              setDraft({ ...draft, scheduledAt: e.target.value })
                            }
                            className="mt-1 rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 font-mono text-xs text-[#0b1c36]"
                          />
                        </div>
                      )}

                      <div>
                        <label className="text-xs font-semibold text-[#4e6280]">
                          主题强调色
                        </label>
                        <div className="mt-2 flex items-center gap-2.5">
                          {SPINE_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => setDraft({ ...draft, spineColor: hex })}
                              className={`h-7 w-7 rounded-lg border-2 transition-transform ${
                                draft.spineColor === hex
                                  ? 'scale-110 border-[#0b1c36]'
                                  : 'border-transparent'
                              }`}
                              style={{ backgroundColor: hex }}
                              aria-label={`强调色 ${hex}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-[#4e6280]">
                          本次保存的版本更新日志
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            value={changelogInput}
                            onChange={(e) => setChangelogInput(e.target.value)}
                            placeholder="例如：新增第 2 节纯 HTML 互动跟练，调整体验卡水印规则"
                            className="flex-1 rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                          />
                          <button
                            type="button"
                            onClick={() => handleCommitVersion()}
                            className="rounded-xl bg-[#0b1c36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#152a4a] whitespace-nowrap shrink-0"
                          >
                            保存当前状态与版本
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {studioSubTab === 'lessons' && activeLesson && (
                    <div className="space-y-5">
                      {/* Lesson Tabs */}
                      <div className="flex flex-wrap items-center gap-2">
                        {draft.lessons.map((l, idx) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setActiveLessonIdx(idx)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                              idx === activeLessonIdx
                                ? 'bg-[#1565f5] text-white'
                                : 'border border-[#d6e4fa] bg-white text-[#4e6280] hover:text-[#0b1c36]'
                            }`}
                          >
                            第 {idx + 1} 节 · {LESSON_FORMAT_LABEL[detectLessonFormat(l)]}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleAddLesson}
                          className="flex items-center gap-1 rounded-lg border border-[#1565f5]/40 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1565f5] hover:bg-[#eef4ff]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>新增课节</span>
                        </button>
                      </div>

                      {/* Lesson Basics */}
                      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#d6e4fa] bg-white p-4 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="text-xs font-semibold text-[#4e6280]">
                            课节标题
                          </label>
                          <input
                            value={activeLesson.title}
                            onChange={(e) =>
                              updateLesson(activeLessonIdx, (l) => ({
                                ...l,
                                title: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-sm text-[#0b1c36]"
                          />
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="text-xs font-semibold text-[#4e6280]">
                              交付物
                            </label>
                            <input
                              value={activeLesson.deliverable}
                              onChange={(e) =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  deliverable: e.target.value,
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-sm text-[#0b1c36]"
                            />
                          </div>
                          {draft.lessons.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveLesson(activeLessonIdx)}
                              aria-label="删除本课节"
                              className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-2 text-[#dc2626] hover:bg-[#fee2e2]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Modular Block Toggles */}
                      <div className="rounded-2xl border border-[#d6e4fa] bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0b1c36]">
                            自由组合本节模块（关闭视频即自动切换为无空播放器模式）
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#1565f5]">
                            当前自动识别：
                            {LESSON_FORMAT_LABEL[detectLessonFormat(activeLesson)]}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {[
                            {
                              label: '视频点播 (CDN)',
                              active: Boolean(activeLesson.video),
                              toggle: () =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  video: l.video
                                    ? undefined
                                    : {
                                        vodAssetId: `vod_yojo_${Date.now().toString().slice(-4)}`,
                                        duration: '15:00',
                                        cdnSignedTtlMin: 15,
                                        allowDownload: false,
                                        watermarkEnabled: true,
                                        chapters: [
                                          { time: '00:00', label: '核心思路拆解' },
                                          { time: '07:30', label: '实战演练' },
                                        ],
                                        subtitleSummary:
                                          '托管于对象存储与点播 CDN，不占应用服务器带宽。',
                                      },
                                })),
                            },
                            {
                              label: 'HTML 独立互动包',
                              active: Boolean(activeLesson.htmlPackage),
                              toggle: () =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  htmlPackage: l.htmlPackage
                                    ? undefined
                                    : {
                                        packageVersion: 'pkg-v1.0.0',
                                        entryTitle: 'HTML 互动跟练讲义',
                                        sandboxCode:
                                          HTML_SANDBOX_TEMPLATES.htmlCardBuilder,
                                        completionEventKey:
                                          'YOJO_HTML_LESSON_COMPLETE',
                                      },
                                })),
                            },
                            {
                              label: '图文讲义',
                              active: Boolean(activeLesson.articleMarkdown),
                              toggle: () =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  articleMarkdown: l.articleMarkdown
                                    ? undefined
                                    : '在此输入文字摘要、操作清单或复盘要点。',
                                })),
                            },
                            {
                              label: 'Prompt 指令',
                              active: Boolean(activeLesson.prompts?.length),
                              toggle: () =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  prompts: l.prompts?.length
                                    ? undefined
                                    : [
                                        {
                                          label: '配套指令模板',
                                          content:
                                            '请帮我按以下结构生成可落地执行清单：...',
                                        },
                                      ],
                                })),
                            },
                            {
                              label: '课后作业',
                              active: Boolean(activeLesson.homeworkPrompt),
                              toggle: () =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  homeworkPrompt: l.homeworkPrompt
                                    ? undefined
                                    : '提交你本节产出的作品链接或复盘笔记。',
                                })),
                            },
                          ].map((mod) => (
                            <button
                              key={mod.label}
                              type="button"
                              onClick={mod.toggle}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                mod.active
                                  ? 'border-[#1565f5] bg-[#eef4ff] text-[#1565f5]'
                                  : 'border-[#d6e4fa] bg-[#f8fbff] text-[#647996] hover:text-[#0b1c36]'
                              }`}
                            >
                              {mod.active ? '✓ 已启用 · ' : '+ 添加 '}
                              {mod.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Video Media Config */}
                      {activeLesson.video && (
                        <div className="space-y-3 rounded-2xl bg-[#0b1c36] p-4 text-white">
                          <div className="flex items-center justify-between text-xs font-bold text-white">
                            <span>视频点播配置（对象存储 + CDN 短期签名）</span>
                            <span className="font-mono text-[#34d399]">
                              TTL {activeLesson.video.cdnSignedTtlMin} 分钟
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                              value={activeLesson.video.vodAssetId}
                              onChange={(e) =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  video: l.video
                                    ? { ...l.video, vodAssetId: e.target.value }
                                    : undefined,
                                }))
                              }
                              placeholder="点播资源 ID"
                              className="rounded-lg border border-white/20 bg-[#132645] px-3 py-1.5 font-mono text-xs text-white"
                            />
                            <label className="flex items-center gap-2 text-xs text-[#c7d7ee]">
                              <input
                                type="checkbox"
                                checked={activeLesson.video.watermarkEnabled}
                                onChange={(e) =>
                                  updateLesson(activeLessonIdx, (l) => ({
                                    ...l,
                                    video: l.video
                                      ? {
                                          ...l.video,
                                          watermarkEnabled: e.target.checked,
                                        }
                                      : undefined,
                                  }))
                                }
                              />
                              <span>启用动态防录屏水印</span>
                            </label>
                            <label className="flex items-center gap-2 text-xs text-[#c7d7ee]">
                              <input
                                type="checkbox"
                                checked={!activeLesson.video.allowDownload}
                                onChange={(e) =>
                                  updateLesson(activeLessonIdx, (l) => ({
                                    ...l,
                                    video: l.video
                                      ? {
                                          ...l.video,
                                          allowDownload: !e.target.checked,
                                        }
                                      : undefined,
                                  }))
                                }
                              />
                              <span>体验卡/付费禁止下载</span>
                            </label>
                          </div>
                        </div>
                      )}

                      {/* HTML Independent Version Package Config */}
                      {activeLesson.htmlPackage && (
                        <div className="space-y-3 rounded-2xl border border-[#bbf7d0] bg-white p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#15803d]">
                            <span>
                              HTML 独立版本包（沙盒隔离容器 + postMessage 完成回传）
                            </span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  updateLesson(activeLessonIdx, (l) => ({
                                    ...l,
                                    htmlPackage: l.htmlPackage
                                      ? {
                                          ...l.htmlPackage,
                                          sandboxCode:
                                            HTML_SANDBOX_TEMPLATES.htmlCardBuilder,
                                        }
                                      : undefined,
                                  }))
                                }
                                className="text-[11px] font-semibold text-[#1565f5] hover:underline"
                              >
                                套用名片工坊包
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLesson(activeLessonIdx, (l) => ({
                                    ...l,
                                    htmlPackage: l.htmlPackage
                                      ? {
                                          ...l.htmlPackage,
                                          sandboxCode:
                                            HTML_SANDBOX_TEMPLATES.promptMatrixInteractive,
                                        }
                                      : undefined,
                                  }))
                                }
                                className="text-[11px] font-semibold text-[#1565f5] hover:underline"
                              >
                                套用自检器包
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <input
                              value={activeLesson.htmlPackage.entryTitle}
                              onChange={(e) =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  htmlPackage: l.htmlPackage
                                    ? {
                                        ...l.htmlPackage,
                                        entryTitle: e.target.value,
                                      }
                                    : undefined,
                                }))
                              }
                              placeholder="互动讲义名称"
                              className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-1.5 text-xs text-[#0b1c36]"
                            />
                            <input
                              value={activeLesson.htmlPackage.packageVersion}
                              onChange={(e) =>
                                updateLesson(activeLessonIdx, (l) => ({
                                  ...l,
                                  htmlPackage: l.htmlPackage
                                    ? {
                                        ...l.htmlPackage,
                                        packageVersion: e.target.value,
                                      }
                                    : undefined,
                                }))
                              }
                              placeholder="独立包版本号，如 pkg-v1.3.0"
                              className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-1.5 font-mono text-xs text-[#0b1c36]"
                            />
                          </div>
                          <textarea
                            rows={5}
                            value={activeLesson.htmlPackage.sandboxCode}
                            onChange={(e) =>
                              updateLesson(activeLessonIdx, (l) => ({
                                ...l,
                                htmlPackage: l.htmlPackage
                                  ? {
                                      ...l.htmlPackage,
                                      sandboxCode: e.target.value,
                                    }
                                  : undefined,
                              }))
                            }
                            className="w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] p-2.5 font-mono text-[11px] text-[#0b1c36]"
                          />
                        </div>
                      )}

                      {/* Article Editor */}
                      {activeLesson.articleMarkdown !== undefined && (
                        <div className="rounded-2xl border border-[#d6e4fa] bg-white p-4">
                          <label className="text-xs font-semibold text-[#4e6280]">
                            图文讲义内容
                          </label>
                          <textarea
                            rows={3}
                            value={activeLesson.articleMarkdown}
                            onChange={(e) =>
                              updateLesson(activeLessonIdx, (l) => ({
                                ...l,
                                articleMarkdown: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                          />
                        </div>
                      )}

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setStudioSubTab('mobile-qa')}
                          className="flex items-center gap-1.5 rounded-xl border border-[#cddcf5] bg-white px-4 py-2 text-xs font-semibold text-[#0b1c36] hover:border-[#1565f5]"
                        >
                          <Smartphone className="h-3.5 w-3.5 text-[#1565f5]" />
                          <span>下一步：手机预览质检</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCommitVersion()}
                          className="rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-2 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e]"
                        >
                          保存新版本并同步
                        </button>
                      </div>
                    </div>
                  )}

                  {studioSubTab === 'mobile-qa' && activeLesson && (
                    <div className="flex flex-col items-center gap-4">
                      <div className="text-center text-xs text-[#4e6280]">
                        375px 手机端实时质检视口 · 自动校验：
                        <span className="ml-1 font-semibold text-[#16a34a]">
                          {activeLesson.video
                            ? '已启用 CDN 签名流与水印层'
                            : '无视频已跳过空播放器，直进互动讲义'}
                        </span>
                      </div>

                      <div className="w-[375px] max-w-full overflow-hidden rounded-[28px] border-2 border-[#0b1c36] bg-[#f4f8ff] shadow-xl">
                        <div className="flex items-center justify-between border-b border-[#dbe7fb] bg-white px-4 py-2.5 font-mono text-[11px] text-[#647996]">
                          <span>YOJO AIcademy · 手机端</span>
                          <span>
                            {LESSON_FORMAT_LABEL[detectLessonFormat(activeLesson)]}
                          </span>
                        </div>
                        <div className="space-y-3 p-4">
                          <div className="text-sm font-extrabold text-[#0b1c36]">
                            {activeLesson.title}
                          </div>

                          {activeLesson.video && (
                            <div className="relative flex aspect-video items-center justify-center rounded-xl bg-[#0b1c36] p-3 text-white">
                              <div className="text-center">
                                <div className="font-mono text-[11px] text-[#ffc700]">
                                  CDN 签名流 · {activeLesson.video.vodAssetId}
                                </div>
                                {activeLesson.video.watermarkEnabled && (
                                  <div className="mt-1 font-mono text-[10px] text-[#34d399]">
                                    动态水印已开启 · 禁止下载
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {activeLesson.htmlPackage && (
                            <iframe
                              title="手机质检沙盒"
                              sandbox="allow-scripts"
                              srcDoc={activeLesson.htmlPackage.sandboxCode}
                              className="h-[310px] w-full rounded-xl border border-[#cddcf5] bg-[#f4f8ff]"
                            />
                          )}

                          {activeLesson.articleMarkdown && (
                            <p className="rounded-xl border border-[#dbe7fb] bg-white p-3 text-xs leading-relaxed text-[#334a6b]">
                              {activeLesson.articleMarkdown}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {studioSubTab === 'versions' && (
                    <div className="max-w-3xl space-y-4">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-[#0b1c36]">
                        <History className="h-4 w-4 text-[#1565f5]" />
                        <span>版本历史与一键回滚（当前：{draft.currentVersion}）</span>
                      </div>
                      <div className="divide-y divide-[#e8f0fc] rounded-2xl border border-[#d6e4fa] bg-white">
                        {draft.versionHistory.map((snap, idx) => (
                          <div
                            key={`${snap.version}-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                          >
                            <div>
                              <div className="font-mono font-bold text-[#1565f5]">
                                {snap.version} · {snap.updatedAt} · {snap.author}
                              </div>
                              <div className="mt-0.5 font-medium text-[#0b1c36]">
                                {snap.changelog}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#647996]">
                                包含 {snap.lessons.length} 节 ·{' '}
                                {ACCESS_POLICY_LABEL[snap.accessPolicy]}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRollback(snap)}
                              className="flex items-center gap-1 rounded-lg border border-[#cddcf5] bg-[#f4f8ff] px-3 py-1.5 text-xs font-semibold text-[#1565f5] hover:border-[#1565f5] whitespace-nowrap shrink-0"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>回滚至此版本</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 2: REDEEM CODE ISSUANCE */}
        {tab === 'codes' && (
          <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[#d6e4fa] bg-white p-5">
                <div>
                  <h3 className="text-base font-extrabold text-[#0b1c36]">
                    卡密批量生成与权限发放
                  </h3>
                  <p className="mt-1 text-xs text-[#647996]">
                    生成的卡密实时生效，可直接复制到「学员中心 → 卡密开通」完成核销测试。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={codePreset}
                    onChange={(e) =>
                      setCodePreset(e.target.value as typeof codePreset)
                    }
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                  >
                    <option value="trial">
                      微信免费群 · 三节试听卡（防下载 + 水印）
                    </option>
                    <option value="entry69">¥69 技能树入门课 + FL88 节点</option>
                    <option value="core999">¥999 四章核心体系全包</option>
                    <option value="system">
                      双蒸馏系统（蒸馏工作 + Q 计划 2.0）
                    </option>
                  </select>
                  <button
                    type="button"
                    onClick={handleCreateCode}
                    className="rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-2 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                  >
                    生成新卡密
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#d6e4fa] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#e5eefc] bg-[#f4f8ff] text-[#4e6280]">
                    <tr>
                      <th className="px-4 py-3 font-bold">卡密编码</th>
                      <th className="px-4 py-3 font-bold">对应权益</th>
                      <th className="px-4 py-3 font-bold">权限规则</th>
                      <th className="px-4 py-3 font-bold">状态</th>
                      <th className="px-4 py-3 text-right font-bold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef4ff]">
                    {redeemCodes.map((rc) => (
                      <tr key={rc.code}>
                        <td className="px-4 py-3 font-mono font-bold text-[#1565f5]">
                          {rc.code}
                        </td>
                        <td className="px-4 py-3 text-[#0b1c36]">
                          <div className="font-semibold">{rc.label}</div>
                          <div className="text-[11px] text-[#647996]">
                            {rc.expiresNote}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#334a6b]">
                          {ACCESS_POLICY_LABEL[rc.policy]}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              rc.status === 'active'
                                ? 'font-semibold text-[#16a34a]'
                                : 'text-[#8296b4]'
                            }
                          >
                            {rc.status === 'active'
                              ? '待核销'
                              : rc.status === 'redeemed'
                                ? `已核销 · ${rc.redeemedBy ?? ''}`
                                : '已作废'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard
                                  ?.writeText(rc.code)
                                  .catch(() => {});
                                setCopiedCode(rc.code);
                                window.setTimeout(() => setCopiedCode(null), 1500);
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-[#1565f5] hover:underline"
                            >
                              {copiedCode === rc.code ? (
                                <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {copiedCode === rc.code ? '已复制' : '复制'}
                              </span>
                            </button>
                            {rc.status === 'active' && (
                              <button
                                type="button"
                                onClick={() => onRevokeCode(rc.code)}
                                className="font-semibold text-[#dc2626] hover:underline"
                              >
                                作废
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LEARNER PROGRESS */}
        {tab === 'learners' && (
          <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto p-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  学员 5 步路径进度与 HTML 沙盒回传看板
                </h3>
                <span className="font-mono text-xs text-[#647996]">
                  路径：入门 → 跟练 → 做出作品 → 发布/交付 → 复盘进阶
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#d6e4fa] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#e5eefc] bg-[#f4f8ff] text-[#4e6280]">
                    <tr>
                      <th className="px-4 py-3 font-bold">学员</th>
                      <th className="px-4 py-3 font-bold">当前层级</th>
                      <th className="px-4 py-3 font-bold">5 步路径所处阶段</th>
                      <th className="px-4 py-3 font-bold">完课进度</th>
                      <th className="px-4 py-3 font-bold">HTML 沙盒回传</th>
                      <th className="px-4 py-3 text-right font-bold">最近活跃</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef4ff]">
                    {INITIAL_OPERATIONS_LEARNERS.map((lr) => {
                      const pct = Math.round(
                        (lr.completedLessons / lr.totalLessons) * 100,
                      );
                      return (
                        <tr key={lr.id}>
                          <td className="px-4 py-3 font-bold text-[#0b1c36]">
                            {lr.name}
                          </td>
                          <td className="px-4 py-3 text-[#334a6b]">{lr.tier}</td>
                          <td className="px-4 py-3 font-mono font-semibold text-[#1565f5]">
                            {lr.pathStage}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-[#0b1c36]">
                            {lr.completedLessons}/{lr.totalLessons} ({pct}%)
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums font-semibold text-[#16a34a]">
                            {lr.htmlSyncCount} 次通过
                          </td>
                          <td className="px-4 py-3 text-right text-[#647996]">
                            {lr.lastActive}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: HOMEWORK REVIEW QUEUE */}
        {tab === 'reviews' && (
          <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto p-6">
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-[#0b1c36]">
                作业审核与一键精选至作品墙
              </h3>
              {homeworkQueue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#d6e4fa] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0b1c36]">
                      {item.studentName} · {item.bookTitle}
                    </span>
                    <span className="font-mono font-semibold text-[#1565f5]">
                      {item.reviewStatus === 'featured'
                        ? '已精选入作品墙'
                        : item.reviewStatus === 'approved'
                          ? '已通过审核'
                          : '待审核'}{' '}
                      · {item.submittedAt}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#647996]">
                    关联课节：{item.lessonTitle}
                  </div>
                  <p className="mt-2 rounded-xl bg-[#f4f8ff] p-3 text-xs leading-relaxed text-[#334a6b]">
                    {item.content}
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      value={feedbackDrafts[item.id] ?? item.mentorFeedback ?? ''}
                      onChange={(e) =>
                        setFeedbackDrafts({
                          ...feedbackDrafts,
                          [item.id]: e.target.value,
                        })
                      }
                      placeholder="填写小宙老师 / 助教点评建议..."
                      className="flex-1 rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-1.5 text-xs text-[#0b1c36]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onReviewHomework(
                          item.id,
                          'approved',
                          feedbackDrafts[item.id] ||
                            '小宙老师：结构清晰，实操落地达标！',
                        );
                        showToast('已标记为审核通过');
                      }}
                      className="rounded-xl border border-[#bbf7d0] bg-[#ecfdf5] px-3 py-1.5 text-xs font-bold text-[#15803d] hover:bg-[#dcfce7] whitespace-nowrap shrink-0"
                    >
                      通过审核
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onReviewHomework(
                          item.id,
                          'featured',
                          feedbackDrafts[item.id] ||
                            '小宙老师：极具代表性的实操作品，已入选作品墙并加入前端内容回流池！',
                        );
                        showToast(
                          '已精选进入「学员中心 → 作品墙」并同步至「内容回流」',
                        );
                      }}
                      className="flex items-center gap-1 rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-3 py-1.5 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>精选入作品墙 + 内容回流</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: CONTENT REFLOW FLYWHEEL */}
        {tab === 'reflow' && (
          <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* 4-Slot Unified Menu & WeChat Welcome Copy Kit */}
              <div className="rounded-2xl border border-[#d6e4fa] bg-white p-5">
                <h3 className="text-sm font-extrabold text-[#0b1c36]">
                  运营套件：四处统一菜单与微信欢迎语改版话术（点击一键复制）
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {TOUCHPOINT_MENU_SLOTS.map((slot, idx) => (
                    <div
                      key={slot.slot}
                      className="rounded-xl border border-[#dbe7fb] bg-[#f4f8ff] p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#1565f5]">
                          {slot.slot}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard
                              ?.writeText(slot.copy)
                              .catch(() => {});
                            setCopiedMenuIdx(idx);
                            window.setTimeout(() => setCopiedMenuIdx(null), 1500);
                          }}
                          className="text-[11px] font-bold text-[#16a34a] hover:underline whitespace-nowrap shrink-0"
                        >
                          {copiedMenuIdx === idx ? '✓ 已复制' : '复制话术'}
                        </button>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-[#334a6b]">
                        {slot.copy}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#d6e4fa] bg-white p-5">
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  内容回流中枢（A04 两类内容合规回流：AI 资讯 + AI 概念动画）
                </h3>
                <p className="mt-1 text-xs text-[#647996]">
                  A04 黄金准则：每篇回流内容先确认能承接到「CTA AI学习 → 免费三节 → 69 技能树 → 四处菜单 59/199 → 999 / 3288」，禁用“创业赚钱”，统一用「经验蒸馏 / 第二曲线 / 内容资产」。
                </p>
                <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-4">
                  <input
                    value={reflowTitle}
                    onChange={(e) => setReflowTitle(e.target.value)}
                    placeholder="回流选题标题（如：15年老手把经验蒸馏成第二曲线）"
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36] md:col-span-2"
                  />
                  <select
                    value={reflowChannel}
                    onChange={(e) =>
                      setReflowChannel(e.target.value as typeof reflowChannel)
                    }
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                  >
                    <option value="小红书图文（AI资讯）">
                      小红书图文（AI资讯）
                    </option>
                    <option value="小红书视频（AI概念动画）">
                      小红书视频（AI概念动画）
                    </option>
                    <option value="微信免费群福利帖">微信免费群福利帖</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!reflowTitle.trim()) return;
                      onAddReflowItem({
                        sourceType: '作品墙精选',
                        title: reflowTitle.trim(),
                        targetChannel: reflowChannel,
                        ctaDestination: reflowCta,
                        status: 'draft',
                      });
                      setReflowTitle('');
                      showToast('已加入 A04 合规内容回流选题库');
                    }}
                    className="rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-2 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e]"
                  >
                    加入回流队列
                  </button>
                </div>
                <input
                  value={reflowCta}
                  onChange={(e) => setReflowCta(e.target.value)}
                  placeholder="对应引导 CTA 路径"
                  className="mt-2.5 w-full rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-1.5 text-xs text-[#334a6b]"
                />
              </div>

              <div className="divide-y divide-[#e8f0fc] rounded-2xl border border-[#d6e4fa] bg-white">
                {contentReflow.map((rf) => (
                  <div
                    key={rf.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs"
                  >
                    <div>
                      <div className="text-[11px] font-bold text-[#1565f5]">
                        {rf.sourceType} · 分发渠道：{rf.targetChannel}
                      </div>
                      <div className="mt-1 font-bold text-[#0b1c36]">
                        {rf.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#647996]">
                        引导钩子：{rf.ctaDestination}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleReflowStatus(rf.id)}
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        rf.status === 'published'
                          ? 'border-[#bbf7d0] bg-[#ecfdf5] text-[#15803d]'
                          : 'border-[#cddcf5] bg-[#f4f8ff] text-[#1565f5]'
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>
                        {rf.status === 'published' ? '已回流发布' : '标记已发布'}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
