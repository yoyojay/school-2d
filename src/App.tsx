import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Code2,
  Compass,
  LayoutGrid,
  Library,
  Network,
  PlayCircle,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import {
  ACCESS_POLICY_LABEL,
  INITIAL_BOOKS,
  LIBRARY_WINGS,
  type CourseBook,
  type LibraryWingId,
} from './data/yojoLibrary';
import {
  INITIAL_CONTENT_REFLOW,
  INITIAL_HOMEWORK_QUEUE,
  INITIAL_REDEEM_CODES,
  INITIAL_SHOWCASE_WORKS,
  type ContentReflowItem,
  type HomeworkSubmissionItem,
  type RedeemCodeRecord,
  type ShowcaseWork,
} from './data/yojoEcosystem';
import { SKILL_TREE_ALL_EPISODES } from './data/skillTreeCatalog';
import { IsometricLibraryMap } from './components/IsometricLibraryMap';
import { CourseReaderDrawer } from './components/CourseReaderDrawer';
import { ArchitectureBlueprintModal } from './components/ArchitectureBlueprintModal';
import { StudentHubModal } from './components/StudentHubModal';
import { OperationsStudioModal } from './components/OperationsStudioModal';

const STORAGE_KEYS = {
  books: 'yojo_aicademy_books_v4',
  completed: 'yojo_aicademy_completed_v4',
  notes: 'yojo_aicademy_notes_v4',
  homeworkMap: 'yojo_aicademy_hw_map_v4',
  homeworkQueue: 'yojo_aicademy_hw_queue_v4',
  unlocked: 'yojo_aicademy_unlocked_v4',
  codes: 'yojo_aicademy_codes_v4',
  showcase: 'yojo_aicademy_showcase_v4',
  reflow: 'yojo_aicademy_reflow_v4',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [books, setBooks] = useState<CourseBook[]>(() =>
    readStorage(STORAGE_KEYS.books, INITIAL_BOOKS),
  );
  const [completedList, setCompletedList] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.completed, ['f01-1']),
  );
  const [notesMap, setNotesMap] = useState<Record<string, string>>(() =>
    readStorage(STORAGE_KEYS.notes, {}),
  );
  const [homeworkMap, setHomeworkMap] = useState<Record<string, string>>(() =>
    readStorage(STORAGE_KEYS.homeworkMap, {}),
  );
  const [homeworkQueue, setHomeworkQueue] = useState<HomeworkSubmissionItem[]>(
    () => readStorage(STORAGE_KEYS.homeworkQueue, INITIAL_HOMEWORK_QUEUE),
  );
  const [unlockedList, setUnlockedList] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.unlocked, [
      'free-funnel-cta',
      'free-3-lessons',
      'free-evidence-ar77',
    ]),
  );
  const [redeemCodes, setRedeemCodes] = useState<RedeemCodeRecord[]>(() =>
    readStorage(STORAGE_KEYS.codes, INITIAL_REDEEM_CODES),
  );
  const [showcaseWorks, setShowcaseWorks] = useState<ShowcaseWork[]>(() =>
    readStorage(STORAGE_KEYS.showcase, INITIAL_SHOWCASE_WORKS),
  );
  const [contentReflow, setContentReflow] = useState<ContentReflowItem[]>(() =>
    readStorage(STORAGE_KEYS.reflow, INITIAL_CONTENT_REFLOW),
  );

  // 2D Library navigation & filtering state
  const [activeWing, setActiveWing] = useState<LibraryWingId>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [mobileHeroImgError, setMobileHeroImgError] = useState(false);

  // Modals (none open on arrival)
  const [blueprintModal, setBlueprintModal] = useState<{
    open: boolean;
    tab: 'funnel' | 'server' | 'formats';
  }>({ open: false, tab: 'funnel' });
  const [studentModal, setStudentModal] = useState<{
    open: boolean;
    tab: 'courses' | 'redeem' | 'homework' | 'showcase' | 'qa';
  }>({ open: false, tab: 'courses' });
  const [opsModal, setOpsModal] = useState<{
    open: boolean;
    tab: 'publish' | 'codes' | 'learners' | 'reviews' | 'reflow';
    editBookId?: string | null;
  }>({ open: false, tab: 'publish', editBookId: null });

  // Persist to localStorage
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.books, JSON.stringify(books));
  }, [books]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.completed,
      JSON.stringify(completedList),
    );
  }, [completedList]);
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notesMap));
  }, [notesMap]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.homeworkMap,
      JSON.stringify(homeworkMap),
    );
  }, [homeworkMap]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.homeworkQueue,
      JSON.stringify(homeworkQueue),
    );
  }, [homeworkQueue]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.unlocked,
      JSON.stringify(unlockedList),
    );
  }, [unlockedList]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.codes,
      JSON.stringify(redeemCodes),
    );
  }, [redeemCodes]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.showcase,
      JSON.stringify(showcaseWorks),
    );
  }, [showcaseWorks]);
  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.reflow,
      JSON.stringify(contentReflow),
    );
  }, [contentReflow]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedBookId(null);
        setBlueprintModal((s) => ({ ...s, open: false }));
        setStudentModal((s) => ({ ...s, open: false }));
        setOpsModal((s) => ({ ...s, open: false }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const completedLessonIds = useMemo(
    () => new Set(completedList),
    [completedList],
  );
  const unlockedBookIds = useMemo(() => new Set(unlockedList), [unlockedList]);

  const selectedBook = useMemo(
    () => books.find((b) => b.id === selectedBookId) ?? null,
    [books, selectedBookId],
  );

  const publishedBooks = useMemo(
    () => books.filter((b) => b.publishStatus === 'published'),
    [books],
  );

  const wings = useMemo(
    () => LIBRARY_WINGS.filter((w) => w.id !== 'overview'),
    [],
  );

  const activeWingObj = useMemo(
    () => LIBRARY_WINGS.find((w) => w.id === activeWing) ?? LIBRARY_WINGS[0],
    [activeWing],
  );

  const visibleBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedBooks.filter((book) => {
      const matchesWing =
        activeWing === 'overview' ? true : book.wingId === activeWing;
      if (!matchesWing) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.callNumber.toLowerCase().includes(q) ||
        book.priceLabel.toLowerCase().includes(q) ||
        book.tierName.toLowerCase().includes(q)
      );
    });
  }, [publishedBooks, activeWing, searchQuery]);

  const skillTreeCompletedCount = useMemo(
    () =>
      SKILL_TREE_ALL_EPISODES.filter((ep) =>
        completedLessonIds.has(`skilltree-${ep.num}`),
      ).length,
    [completedLessonIds],
  );

  const handleSelectWing = useCallback((wingId: LibraryWingId) => {
    setActiveWing(wingId);
    const shelfEl = document.getElementById('library-shelf');
    if (wingId !== 'overview' && shelfEl) {
      shelfEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleFocusBook = useCallback(
    (bookId: string) => {
      const target = books.find((b) => b.id === bookId);
      if (target) {
        setActiveWing(target.wingId);
      }
      setSelectedBookId(bookId);
    },
    [books],
  );

  const handleToggleLessonComplete = useCallback(
    (lessonId: string, forceComplete?: boolean) => {
      setCompletedList((prev) => {
        const exists = prev.includes(lessonId);
        if (forceComplete) {
          return exists ? prev : [...prev, lessonId];
        }
        return exists
          ? prev.filter((id) => id !== lessonId)
          : [...prev, lessonId];
      });
    },
    [],
  );

  const handleSaveHomeworkFromReader = useCallback(
    (lessonId: string, content: string) => {
      setHomeworkMap((prev) => ({ ...prev, [lessonId]: content }));
      const book = books.find((b) => b.lessons.some((l) => l.id === lessonId));
      const lesson = book?.lessons.find((l) => l.id === lessonId);
      if (book && lesson) {
        setHomeworkQueue((prev) => [
          {
            id: `hw-${Date.now()}`,
            studentName: '当前体验学员',
            lessonId,
            lessonTitle: lesson.title,
            bookId: book.id,
            bookTitle: book.title,
            content,
            submittedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
            reviewStatus: 'pending',
          },
          ...prev,
        ]);
      }
    },
    [books],
  );

  const handleSubmitHomeworkFromHub = useCallback(
    (
      book: CourseBook,
      lessonId: string,
      lessonTitle: string,
      content: string,
    ) => {
      setHomeworkMap((prev) => ({ ...prev, [lessonId]: content }));
      setHomeworkQueue((prev) => [
        {
          id: `hw-${Date.now()}`,
          studentName: '当前体验学员',
          lessonId,
          lessonTitle,
          bookId: book.id,
          bookTitle: book.title,
          content,
          submittedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
          reviewStatus: 'pending',
        },
        ...prev,
      ]);
    },
    [],
  );

  const handleRedeemCode = useCallback(
    (code: string): { ok: boolean; message: string } => {
      const target = redeemCodes.find((r) => r.code.toUpperCase() === code);
      if (!target) {
        return {
          ok: false,
          message: `未找到卡密 ${code}，请检查拼写或前往运营后台生成。`,
        };
      }
      if (target.status === 'revoked') {
        return { ok: false, message: `卡密 ${code} 已被运营后台作废。` };
      }
      if (target.status === 'redeemed') {
        return { ok: false, message: `卡密 ${code} 已被核销，不可重复使用。` };
      }
      setRedeemCodes((prev) =>
        prev.map((r) =>
          r.code === target.code
            ? { ...r, status: 'redeemed', redeemedBy: '当前体验学员' }
            : r,
        ),
      );
      setUnlockedList((prev) =>
        Array.from(new Set([...prev, ...target.unlockBookIds])),
      );
      return {
        ok: true,
        message: `核销成功！已开通「${target.label}」（共 ${target.unlockBookIds.length} 卷课程权限）。`,
      };
    },
    [redeemCodes],
  );

  const handleReviewHomework = useCallback(
    (id: string, status: 'approved' | 'featured', feedback: string) => {
      const target = homeworkQueue.find((h) => h.id === id);
      setHomeworkQueue((prev) =>
        prev.map((h) =>
          h.id === id
            ? { ...h, reviewStatus: status, mentorFeedback: feedback }
            : h,
        ),
      );
      if (status === 'featured' && target) {
        setShowcaseWorks((prev) => [
          {
            id: `work-${Date.now()}`,
            author: target.studentName,
            role: 'YOJO AIcademy 学员',
            title: `${target.bookTitle} · 精选实战作品`,
            courseLabel: target.bookTitle,
            linkedBookId: target.bookId,
            summary: target.content,
            outcome: '经小宙老师审核精选，已同步至内容回流池',
            reflowedToContent: true,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
        setContentReflow((prev) => [
          {
            id: `rf-${Date.now()}`,
            sourceType: '学员作业',
            title: `经验蒸馏案例：${target.studentName} 在「${target.bookTitle}」完成实战交付`,
            targetChannel: '小红书图文（AI资讯）',
            ctaDestination: '评论「AI学习」→ 微信免费群领职场人版飞书 + 3 节免费课',
            status: 'draft',
          },
          ...prev,
        ]);
      }
    },
    [homeworkQueue],
  );

  // Core 6 signature stations matching the user's mobile & desktop visual reference
  const coreStations = useMemo(
    () => [
      {
        id: 'station-part1',
        kicker: 'Part 1',
        kickerTone: 'blue' as const,
        title: 'AI概念基础',
        meta: '¥999 第一章 · 模型能力与上下文基座',
        icon: Network,
        bookId: 'core-ch1-ai',
      },
      {
        id: 'station-part2',
        kicker: 'Part 2',
        kickerTone: 'blue' as const,
        title: '中年职场人AI',
        meta: '¥999 第二章 · 老本行经验提取与提效',
        icon: Briefcase,
        bookId: 'hall-ch2-midlife',
      },
      {
        id: 'station-part3',
        kicker: 'Part 3',
        kickerTone: 'blue' as const,
        title: '设计师学 AI',
        meta: '¥999 第三章（可单拆）· A01 口播承接',
        icon: Compass,
        bookId: 'core-ch3-design',
      },
      {
        id: 'station-69',
        kicker: '69',
        kickerTone: 'orange' as const,
        title: '入门切片',
        meta: `107 集原生 AI 技能树 · 已学 ${skillTreeCompletedCount}/107 集`,
        icon: Code2,
        bookId: 'entry-69-skilltree',
      },
      {
        id: 'station-fl88',
        kicker: 'FL88',
        kickerTone: 'orange' as const,
        title: '小课',
        meta: '点对点实操加课 · HTML 商业展示页模板',
        icon: PlayCircle,
        bookId: 'entry-fl88-node',
      },
      {
        id: 'station-lab',
        kicker: '实操',
        kickerTone: 'blue' as const,
        title: '练习室',
        meta: '免费飞书手册 + 纯 HTML 互动自检沙盒',
        icon: BookOpen,
        bookId: 'free-funnel-cta',
      },
    ],
    [skillTreeCompletedCount],
  );

  return (
    <div className="yojo-grid-bg min-h-screen text-[#0b1c36]">
      {/* 1. CLEAN 3-ZONE TOP BAR (Brand — 5 Nav Links — 1 Primary Action) */}
      <header className="sticky top-0 z-30 border-b border-[#dbe7fb] bg-[#f4f8ff]/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-5 py-3.5 md:px-6">
          {/* Zone 1: Single-Line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveWing('overview');
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg font-extrabold tracking-tight text-[#0b1c36] whitespace-nowrap shrink-0"
          >
            YOJO AIcademy
          </button>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#4e6280] md:flex">
            <button
              type="button"
              onClick={() => {
                setActiveWing('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative py-1 transition-colors hover:text-[#0b1c36] whitespace-nowrap shrink-0 ${
                activeWing === 'overview' && !selectedBookId
                  ? 'font-semibold text-[#0b1c36]'
                  : ''
              }`}
            >
              <span>图书馆</span>
              {activeWing === 'overview' && !selectedBookId && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1565f5]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleFocusBook('free-3-lessons')}
              className={`relative py-1 transition-colors hover:text-[#0b1c36] whitespace-nowrap shrink-0 ${
                selectedBookId === 'free-3-lessons'
                  ? 'font-semibold text-[#0b1c36]'
                  : ''
              }`}
            >
              <span>免费三节</span>
              {selectedBookId === 'free-3-lessons' && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1565f5]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleFocusBook('entry-69-skilltree')}
              className={`relative py-1 transition-colors hover:text-[#0b1c36] whitespace-nowrap shrink-0 ${
                selectedBookId === 'entry-69-skilltree'
                  ? 'font-semibold text-[#0b1c36]'
                  : ''
              }`}
            >
              <span>69技能树</span>
              {selectedBookId === 'entry-69-skilltree' && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1565f5]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setBlueprintModal({ open: true, tab: 'funnel' })}
              className="py-1 transition-colors hover:text-[#0b1c36] whitespace-nowrap shrink-0"
            >
              架构蓝图
            </button>
            <button
              type="button"
              onClick={() =>
                setOpsModal({ open: true, tab: 'publish', editBookId: null })
              }
              className="py-1 transition-colors hover:text-[#0b1c36] whitespace-nowrap shrink-0"
            >
              运营后台
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setStudentModal({ open: true, tab: 'courses' })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1c36] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#152a4a] whitespace-nowrap shrink-0"
            >
              <span>学员中心</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-10 px-5 pt-6 pb-24 md:space-y-12 md:px-6 md:pt-8 md:pb-16">
        {/* 2A. DESKTOP INTERACTIVE 2D ISOMETRIC LIBRARY MAP (Exact Visual Reference 1) */}
        <IsometricLibraryMap
          onOpenBook={handleFocusBook}
          onSelectWing={handleSelectWing}
        />

        {/* 2B. MOBILE HERO BANNER (Exact Visual Reference 2) */}
        <section className="overflow-hidden rounded-3xl border border-[#d6e4fa] bg-white shadow-[0_12px_32px_rgba(11,28,54,0.06)] md:hidden">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#f4f8ff] via-[#eef5ff] to-[#e4efff] p-5">
            <p className="text-xs font-bold tracking-wider text-[#1565f5]">
              知识图书馆 · 在线学习
            </p>
            <h1 className="mt-1.5 text-3xl font-black tracking-tight text-[#0b1c36]">
              免费三节
            </h1>
            <p className="mt-1.5 text-sm font-medium text-[#4e6280]">
              不讲术语，中年人听得懂
            </p>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleFocusBook('free-3-lessons')}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-5 py-2.5 text-sm font-extrabold text-[#0b1c36] shadow-[0_2px_0_#0b1c36] whitespace-nowrap shrink-0"
              >
                <span>开始学习</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleFocusBook('entry-69-skilltree')}
                className="rounded-xl border border-[#cddcf5] bg-white px-3.5 py-2.5 text-xs font-bold text-[#0b1c36] whitespace-nowrap shrink-0"
              >
                69 · 107集
              </button>
            </div>

            {!mobileHeroImgError && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-[#d6e4fa] bg-white">
                <img
                  src="/assets/aistudio/image_0aa384d9.png"
                  alt="YOJO AIcademy 知识图书馆全景预览"
                  referrerPolicy="no-referrer"
                  onError={() => setMobileHeroImgError(true)}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}
          </div>
        </section>

        {/* 3. SECTION 01: 6 CORE STATION LIST (Exact Match to Reference 2's Clean White Rows) */}
        <section className="space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b1c36] font-mono text-base font-bold text-white">
              01
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#0b1c36] md:text-2xl">
                核心学习入口 · 点开即学
              </h2>
              <p className="mt-0.5 inline-block border-b-2 border-[#1565f5] pb-0.5 text-xs font-medium text-[#4e6280] md:text-sm">
                按小宙老师课程路径排好顺序，选你最需要的一站直接开始
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {coreStations.map((st) => {
              const Icon = st.icon;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleFocusBook(st.bookId)}
                  className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#d8e5fa] bg-white px-4 py-3.5 text-left shadow-[0_4px_14px_rgba(11,28,54,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1565f5] hover:shadow-[0_10px_24px_rgba(21,101,245,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565f5]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#dbe7fb] bg-[#f4f8ff] text-[#0b1c36] transition-colors group-hover:border-[#1565f5] group-hover:bg-[#eef4ff] group-hover:text-[#1565f5]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono text-xs font-extrabold ${
                            st.kickerTone === 'orange'
                              ? 'text-[#e85d35]'
                              : 'text-[#1565f5]'
                          }`}
                        >
                          {st.kicker}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-base font-extrabold text-[#0b1c36] group-hover:text-[#1565f5] transition-colors">
                        {st.title}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-[#647996]">
                        {st.meta}
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="h-5 w-5 shrink-0 text-[#8da2bf] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1565f5]" />
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. SECTION 02: COMPLETE 2D BOOKSHELF CATALOG WITH 5-WING DEEP NAVY GUIDE */}
        <section id="library-shelf" className="scroll-mt-20 space-y-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b1c36] font-mono text-base font-bold text-white">
                02
              </div>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-[#0b1c36] md:text-2xl">
                  {activeWing === 'overview'
                    ? '全部馆藏书架'
                    : activeWingObj.name}
                </h2>
                <p className="mt-0.5 inline-block border-b-2 border-[#1565f5] pb-0.5 text-xs font-medium text-[#4e6280] md:text-sm">
                  {activeWing === 'overview'
                    ? `共 5 大馆区 · ${publishedBooks.length} 卷完整课程（含 59 诊断、199 一对一、3288 陪跑与双蒸馏系统）`
                    : activeWingObj.description}
                </p>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full shrink-0 md:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6e82a0]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索书名、编号、69、59、999..."
                className="w-full rounded-xl border border-[#cddcf5] bg-white py-2.5 pr-4 pl-10 text-sm text-[#0b1c36] placeholder-[#8296b4] shadow-xs focus:border-[#1565f5] focus:outline-none"
              />
            </div>
          </div>

          {/* Deep Navy 5-Wing Filter Strip (Matching 小宙老师 Lesson Slide Contrast Panel) */}
          <div className="rounded-2xl bg-[#0b1c36] p-4 text-white md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 text-xs">
              <span className="font-bold text-white">
                五大馆区筛选（点击切换书架）
              </span>
              <button
                type="button"
                onClick={() => setActiveWing('overview')}
                className={`rounded-lg px-3 py-1 font-bold transition-colors whitespace-nowrap shrink-0 ${
                  activeWing === 'overview'
                    ? 'bg-[#22b573] text-[#052315]'
                    : 'bg-[#152b4f] text-[#c7d7ee] hover:text-white'
                }`}
              >
                {activeWing === 'overview'
                  ? `全部 ${publishedBooks.length} 卷`
                  : '查看全部馆区'}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {wings.map((wing, idx) => {
                const isSelected = activeWing === wing.id;
                const count = publishedBooks.filter(
                  (b) => b.wingId === wing.id,
                ).length;
                return (
                  <button
                    key={wing.id}
                    type="button"
                    onClick={() =>
                      setActiveWing(isSelected ? 'overview' : wing.id)
                    }
                    className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[#22b573] bg-[#163258] ring-1 ring-[#22b573]'
                        : 'border-white/10 bg-[#132645] hover:border-[#3b66a8]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <span className="font-mono text-[#22b573]">
                        {isSelected ? '✓' : `0${idx + 1}`}
                      </span>
                      <span className="truncate">{wing.shortLabel}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums">
                      <span className="truncate text-[#ffc700]">
                        {wing.priceRange.split('·')[0].trim()}
                      </span>
                      <span className="shrink-0 text-[#9cb2d1]">{count} 卷</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2D Bookshelf Cards Grid */}
          {visibleBooks.length === 0 ? (
            <div className="rounded-2xl border border-[#d6e4fa] bg-white p-10 text-center">
              <p className="text-sm font-bold text-[#0b1c36]">
                没有找到匹配的课程书籍
              </p>
              <p className="mt-1 text-xs text-[#647996]">
                清除搜索关键词或切回全部馆区即可查看所有课程。
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveWing('overview');
                }}
                className="mt-4 rounded-xl bg-[#0b1c36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#152a4a]"
              >
                查看全部课程
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleBooks.map((book) => {
                const isUnlocked =
                  book.accessPolicy === 'free' || unlockedBookIds.has(book.id);
                const isSkillTree = Boolean(book.openSource);
                const doneCount = isSkillTree
                  ? skillTreeCompletedCount
                  : book.lessons.filter((l) => completedLessonIds.has(l.id))
                      .length;
                const totalCount = isSkillTree
                  ? SKILL_TREE_ALL_EPISODES.length
                  : book.lessons.length;
                const pct =
                  totalCount > 0
                    ? Math.round((doneCount / totalCount) * 100)
                    : 0;

                return (
                  <article
                    key={book.id}
                    onClick={() => handleFocusBook(book.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFocusBook(book.id);
                      }
                    }}
                    className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[#d8e5fa] bg-white p-5 shadow-[0_4px_16px_rgba(11,28,54,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1565f5] hover:shadow-[0_12px_28px_rgba(21,101,245,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1565f5]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex min-w-0 items-center gap-2 text-[#647996]">
                          <span className="font-mono font-bold text-[#e85d35]">
                            {book.callNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{book.tierName}</span>
                        </div>
                        <span
                          className={`font-mono text-xs font-bold whitespace-nowrap shrink-0 ${
                            isUnlocked ? 'text-[#16a34a]' : 'text-[#1565f5]'
                          }`}
                        >
                          {book.priceLabel}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-base leading-snug font-extrabold text-[#0b1c36] transition-colors group-hover:text-[#1565f5]">
                        {book.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#4e6280]">
                        {book.subtitle}
                      </p>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6c809d]">
                        {book.summary}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2.5 border-t border-[#e8f0fc] pt-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-[#647996] tabular-nums">
                          <span>
                            {isSkillTree
                              ? `原生技能树 · 已学 ${doneCount}/${totalCount} 集`
                              : `${ACCESS_POLICY_LABEL[book.accessPolicy]} · 已学 ${doneCount}/${totalCount} 节`}
                          </span>
                          <span className="font-mono font-semibold text-[#0b1c36]">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e8f0fc]">
                          <div
                            className="h-full rounded-full bg-[#22b573] transition-all duration-200"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-[#4e6280]">
                          {isUnlocked && (
                            <Check className="h-3.5 w-3.5 text-[#22b573]" />
                          )}
                          <span>
                            {isUnlocked ? '已开通学习权限' : '支持试看与卡密解锁'}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-[#1565f5] transition-transform group-hover:translate-x-0.5 whitespace-nowrap shrink-0">
                          <span>打开课程</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. BOTTOM SUMMARY CARD & WORKSPACE SHORTCUTS */}
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#d6e4fa] bg-white px-6 py-6 text-center shadow-[0_6px_20px_rgba(11,28,54,0.04)]">
            <p className="text-sm font-bold text-[#0b1c36] md:text-base">
              例子见得越多，用得越顺手；每天零碎时间学一集，把多年经验蒸馏成自己的内容资产。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setStudentModal({ open: true, tab: 'redeem' })}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#d6e4fa] bg-white p-4 text-left transition-colors hover:border-[#1565f5]"
            >
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-[#1565f5]" />
                <div>
                  <div className="text-sm font-bold text-[#0b1c36]">
                    学员中心与卡密开通
                  </div>
                  <p className="mt-0.5 text-xs text-[#647996]">
                    卡密核销、作业提交、作品墙与直播答疑
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#647996]" />
            </button>

            <button
              type="button"
              onClick={() => setBlueprintModal({ open: true, tab: 'funnel' })}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#d6e4fa] bg-white p-4 text-left transition-colors hover:border-[#1565f5]"
            >
              <div className="flex items-start gap-3">
                <LayoutGrid className="mt-0.5 h-5 w-5 shrink-0 text-[#1565f5]" />
                <div>
                  <div className="text-sm font-bold text-[#0b1c36]">
                    课程架构与漏斗蓝图
                  </div>
                  <p className="mt-0.5 text-xs text-[#647996]">
                    触点串联法、分离式服务器与 A04/A01 分流
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#647996]" />
            </button>

            <button
              type="button"
              onClick={() =>
                setOpsModal({ open: true, tab: 'publish', editBookId: null })
              }
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#d6e4fa] bg-white p-4 text-left transition-colors hover:border-[#1565f5]"
            >
              <div className="flex items-start gap-3">
                <SlidersHorizontal className="mt-0.5 h-5 w-5 shrink-0 text-[#1565f5]" />
                <div>
                  <div className="text-sm font-bold text-[#0b1c36]">
                    无代码课程上架后台
                  </div>
                  <p className="mt-0.5 text-xs text-[#647996]">
                    编排视频/HTML 课节、发卡密与版本回滚
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#647996]" />
            </button>
          </div>
        </section>

        {/* 6. FOOTER */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d2e0f6] pt-6 text-sm text-[#4e6280]">
          <span>YOJO AIcademy | 小宙的AI创业学堂</span>
          <button
            type="button"
            onClick={() => handleFocusBook('free-3-lessons')}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#0b1c36] hover:text-[#1565f5]"
          >
            <span>yojo.yingmind.com</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      </main>

      {/* MOBILE 3-TAB BOTTOM BAR (Exact Match to Reference 2: 图书馆 / 课程 / 我的书架) */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-[#dbe7fb] bg-white/96 px-4 py-2 backdrop-blur-sm md:hidden">
        <button
          type="button"
          onClick={() => {
            setActiveWing('overview');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            activeWing === 'overview' && !selectedBookId
              ? 'text-[#1565f5]'
              : 'text-[#647996]'
          }`}
        >
          <BookOpen className="h-5 w-5" />
          <span>图书馆</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const shelfEl = document.getElementById('library-shelf');
            shelfEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            activeWing !== 'overview' ? 'text-[#1565f5]' : 'text-[#647996]'
          }`}
        >
          <LayoutGrid className="h-5 w-5" />
          <span>课程</span>
        </button>
        <button
          type="button"
          onClick={() => setStudentModal({ open: true, tab: 'courses' })}
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-[#647996]"
        >
          <Library className="h-5 w-5" />
          <span>我的书架</span>
        </button>
      </nav>

      {/* ADAPTIVE COURSE READER DRAWER */}
      {selectedBook && (
        <CourseReaderDrawer
          book={selectedBook}
          completedLessonIds={completedLessonIds}
          homeworkMap={homeworkMap}
          noteText={notesMap[selectedBook.id] ?? ''}
          onToggleLessonComplete={handleToggleLessonComplete}
          onSaveHomework={handleSaveHomeworkFromReader}
          onSaveNote={(bookId, text) =>
            setNotesMap((prev) => ({ ...prev, [bookId]: text }))
          }
          onJumpToBook={handleFocusBook}
          onOpenInStudio={(bookId) => {
            setSelectedBookId(null);
            setOpsModal({ open: true, tab: 'publish', editBookId: bookId });
          }}
          onClose={() => setSelectedBookId(null)}
        />
      )}

      {/* ARCHITECTURE BLUEPRINT MODAL */}
      {blueprintModal.open && (
        <ArchitectureBlueprintModal
          books={books}
          initialTab={blueprintModal.tab}
          onFocusWing={handleSelectWing}
          onFocusBook={handleFocusBook}
          onOpenStudio={() =>
            setOpsModal({ open: true, tab: 'publish', editBookId: null })
          }
          onClose={() => setBlueprintModal((s) => ({ ...s, open: false }))}
        />
      )}

      {/* STUDENT HUB MODAL */}
      {studentModal.open && (
        <StudentHubModal
          books={books}
          initialTab={studentModal.tab}
          completedLessonIds={completedLessonIds}
          unlockedBookIds={unlockedBookIds}
          redeemCodes={redeemCodes}
          homeworkQueue={homeworkQueue}
          showcaseWorks={showcaseWorks}
          onRedeemCode={handleRedeemCode}
          onSubmitHomework={handleSubmitHomeworkFromHub}
          onPublishShowcase={(work) =>
            setShowcaseWorks((prev) => [
              {
                ...work,
                id: `work-${Date.now()}`,
                createdAt: new Date().toISOString().slice(0, 10),
                reflowedToContent: false,
              },
              ...prev,
            ])
          }
          onFocusBook={handleFocusBook}
          onClose={() => setStudentModal((s) => ({ ...s, open: false }))}
        />
      )}

      {/* OPERATIONS & COURSE PUBLISHING STUDIO MODAL */}
      {opsModal.open && (
        <OperationsStudioModal
          books={books}
          initialTab={opsModal.tab}
          initialEditBookId={opsModal.editBookId}
          redeemCodes={redeemCodes}
          homeworkQueue={homeworkQueue}
          contentReflow={contentReflow}
          onSaveBook={(updated) =>
            setBooks((prev) =>
              prev.map((b) => (b.id === updated.id ? updated : b)),
            )
          }
          onCreateBook={(created) => setBooks((prev) => [created, ...prev])}
          onGenerateCode={(record) =>
            setRedeemCodes((prev) => [record, ...prev])
          }
          onRevokeCode={(code) =>
            setRedeemCodes((prev) =>
              prev.map((r) =>
                r.code === code ? { ...r, status: 'revoked' } : r,
              ),
            )
          }
          onReviewHomework={handleReviewHomework}
          onAddReflowItem={(item) =>
            setContentReflow((prev) => [
              { ...item, id: `rf-${Date.now()}` },
              ...prev,
            ])
          }
          onToggleReflowStatus={(id) =>
            setContentReflow((prev) =>
              prev.map((r) =>
                r.id === id
                  ? {
                      ...r,
                      status: r.status === 'published' ? 'draft' : 'published',
                    }
                  : r,
              ),
            )
          }
          onFocusBookIn3D={handleFocusBook}
          onClose={() => setOpsModal((s) => ({ ...s, open: false }))}
        />
      )}
    </div>
  );
}
