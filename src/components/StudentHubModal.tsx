import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  KeyRound,
  Send,
  X,
} from 'lucide-react';
import {
  ACCESS_POLICY_LABEL,
  type CourseBook,
} from '../data/yojoLibrary';
import {
  DIGITAL_EMPLOYEES_AND_WELFARE,
  INITIAL_QA_RECORDS,
  LEARNING_PATH_5_STEPS,
  SHELF_CATEGORY_LABEL,
  wingToShelfCategory,
  type HomeworkSubmissionItem,
  type RedeemCodeRecord,
  type ShelfCategory,
  type ShowcaseWork,
} from '../data/yojoEcosystem';

interface StudentHubModalProps {
  books: CourseBook[];
  initialTab?: 'courses' | 'redeem' | 'homework' | 'showcase' | 'qa';
  completedLessonIds: Set<string>;
  unlockedBookIds: Set<string>;
  redeemCodes: RedeemCodeRecord[];
  homeworkQueue: HomeworkSubmissionItem[];
  showcaseWorks: ShowcaseWork[];
  onRedeemCode: (code: string) => { ok: boolean; message: string };
  onSubmitHomework: (
    book: CourseBook,
    lessonId: string,
    lessonTitle: string,
    content: string,
  ) => void;
  onPublishShowcase: (
    work: Omit<ShowcaseWork, 'id' | 'createdAt' | 'reflowedToContent'>,
  ) => void;
  onFocusBook: (bookId: string) => void;
  onClose: () => void;
}

export function StudentHubModal({
  books,
  initialTab = 'courses',
  completedLessonIds,
  unlockedBookIds,
  redeemCodes,
  homeworkQueue,
  showcaseWorks,
  onRedeemCode,
  onSubmitHomework,
  onPublishShowcase,
  onFocusBook,
  onClose,
}: StudentHubModalProps) {
  const [tab, setTab] = useState<'courses' | 'redeem' | 'homework' | 'showcase' | 'qa'>(
    initialTab,
  );
  const [shelfFilter, setShelfFilter] = useState<'all' | ShelfCategory>('all');
  const [codeInput, setCodeInput] = useState('');
  const [redeemFeedback, setRedeemFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const publishedBooks = books.filter((b) => b.publishStatus === 'published');
  const [hwBookId, setHwBookId] = useState(publishedBooks[0]?.id ?? '');
  const [hwContent, setHwContent] = useState('');
  const [hwSubmittedTip, setHwSubmittedTip] = useState(false);

  const [workAuthor, setWorkAuthor] = useState('YOJO 学员');
  const [workRole, setWorkRole] = useState('AI 实战创作者');
  const [workTitle, setWorkTitle] = useState('');
  const [workSummary, setWorkSummary] = useState('');
  const [workOutcome, setWorkOutcome] = useState('');

  const filteredBooks = publishedBooks.filter((b) =>
    shelfFilter === 'all' ? true : wingToShelfCategory(b.wingId) === shelfFilter,
  );

  const handleRedeem = () => {
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    const res = onRedeemCode(clean);
    setRedeemFeedback(res);
    if (res.ok) setCodeInput('');
  };

  const handleHomeworkSubmit = () => {
    const book = publishedBooks.find((b) => b.id === hwBookId);
    if (!book || !hwContent.trim()) return;
    const targetLesson =
      book.lessons.find((l) => Boolean(l.homeworkPrompt)) ?? book.lessons[0];
    if (!targetLesson) return;
    onSubmitHomework(book, targetLesson.id, targetLesson.title, hwContent.trim());
    setHwContent('');
    setHwSubmittedTip(true);
    window.setTimeout(() => setHwSubmittedTip(false), 2400);
  };

  const handleAddShowcase = () => {
    if (!workTitle.trim() || !workSummary.trim()) return;
    onPublishShowcase({
      author: workAuthor.trim() || 'YOJO 学员',
      role: workRole.trim() || 'AI 创作者',
      title: workTitle.trim(),
      courseLabel: 'YOJO AIcademy 实战产出',
      linkedBookId: 'entry-69-skilltree',
      summary: workSummary.trim(),
      outcome: workOutcome.trim() || '已完成线上发布与同学互评',
    });
    setWorkTitle('');
    setWorkSummary('');
    setWorkOutcome('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="YOJO AIcademy 学员中心"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b1c36]/50 p-4 backdrop-blur-[2px] md:p-6"
    >
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#cddcf5] bg-[#f8fbff] text-[#0b1c36] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dbe7fb] bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0b1c36]">
              YOJO AIcademy 学员中心
            </h2>
            <p className="mt-0.5 text-xs text-[#647996]">
              承接小悠福利文件与数字员工超市 · 卡密开通 · 作业与作品墙
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#eef4ff] p-1">
              {(
                [
                  ['courses', '我的课程与货架'],
                  ['redeem', '卡密开通'],
                  ['homework', '作业提交'],
                  ['showcase', '作品墙'],
                  ['qa', '直播/答疑记录'],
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
              aria-label="关闭学员中心"
              className="rounded-lg p-1.5 text-[#647996] hover:bg-[#eef4ff] hover:text-[#0b1c36]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="yojo-grid-bg library-scroll flex-1 overflow-y-auto px-6 py-5">
          {tab === 'courses' && (
            <div className="space-y-6">
              {/* 5-Step Learning Path Bar (Deep Navy Accent Panel) */}
              <div className="rounded-2xl bg-[#0b1c36] p-5 text-white">
                <h3 className="text-base font-bold text-white">
                  学习路径：入门 → 跟练 → 做出作品 → 发布/交付 → 复盘进阶
                </h3>
                <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                  {LEARNING_PATH_5_STEPS.map((st) => (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => {
                        onFocusBook(st.bookId);
                        onClose();
                      }}
                      className="group rounded-xl border border-white/12 bg-[#132645] p-3 text-left transition-colors hover:border-[#22b573] hover:bg-[#173057]"
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] font-bold text-[#34d399]">
                        <span>
                          {st.step} · {st.label}
                        </span>
                        <ArrowUpRight className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                      </div>
                      <div className="mt-1.5 text-xs font-bold text-white">
                        {st.title}
                      </div>
                      <div className="mt-1 text-[11px] leading-snug text-[#9cb2d1]">
                        {st.deliverable}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Course Shelves Filter */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-extrabold text-[#0b1c36]">
                    课程货架（我的课程与解锁状态）
                  </h3>
                  <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#d6e4fa] bg-white p-1">
                    {(
                      [
                        ['all', '全部货架'],
                        ['free-trial', '免费体验课'],
                        ['topic-course', '专题课'],
                        ['bootcamp', '陪跑营'],
                        ['digital-employee', '双蒸馏与模板包'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setShelfFilter(id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          shelfFilter === id
                            ? 'bg-[#1565f5] text-white'
                            : 'text-[#4e6280] hover:text-[#0b1c36]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {filteredBooks.map((book) => {
                    const isUnlocked =
                      book.accessPolicy === 'free' || unlockedBookIds.has(book.id);
                    const done = book.lessons.filter((l) =>
                      completedLessonIds.has(l.id),
                    ).length;
                    const shelfCat = wingToShelfCategory(book.wingId);
                    return (
                      <div
                        key={book.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#d6e4fa] bg-white p-4 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#647996]">
                            <span>
                              <span className="font-mono font-bold text-[#0b1c36]">
                                {book.callNumber}
                              </span>{' '}
                              · {SHELF_CATEGORY_LABEL[shelfCat]}
                            </span>
                            <span
                              className={
                                isUnlocked
                                  ? 'font-semibold text-[#16a34a]'
                                  : 'font-semibold text-[#1565f5]'
                              }
                            >
                              {isUnlocked ? '已开通' : book.priceLabel}
                            </span>
                          </div>
                          <div className="mt-1.5 text-sm font-extrabold text-[#0b1c36]">
                            {book.title}
                          </div>
                          <p className="mt-1 text-xs text-[#647996]">
                            {book.subtitle}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#e8f0fc] pt-3 text-xs">
                          <span className="font-mono tabular-nums text-[#647996]">
                            进度 {done}/{book.lessons.length} 节 ·{' '}
                            {ACCESS_POLICY_LABEL[book.accessPolicy]}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onFocusBook(book.id);
                              onClose();
                            }}
                            className="font-bold text-[#1565f5] hover:underline whitespace-nowrap shrink-0"
                          >
                            打开课程
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Welfare Files & Digital Employee Supermarket */}
              <div>
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  小悠福利文件 & 数字员工超市
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {DIGITAL_EMPLOYEES_AND_WELFARE.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-[#d6e4fa] bg-white p-4"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#1565f5]">
                          {item.category} · {item.priceLabel}
                        </div>
                        <div className="mt-1 text-sm font-bold text-[#0b1c36]">
                          {item.name}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#647996]">
                          {item.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onFocusBook(item.linkedBookId);
                          onClose();
                        }}
                        className="mt-1 text-xs font-bold text-[#1565f5] hover:underline whitespace-nowrap shrink-0"
                      >
                        前往领取
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'redeem' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#d6e4fa] bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-base font-extrabold text-[#0b1c36]">
                  <KeyRound className="h-4 w-4 text-[#1565f5]" />
                  <span>卡密开通（支持体验卡 / 专题课 / 999 体系 / 双蒸馏包）</span>
                </div>
                <p className="mt-1 text-xs text-[#647996]">
                  输入你在小悠私域或运营后台领取的卡密，立即解锁对应馆区课程权限；体验卡将自动启用防下载与动态水印规则。
                </p>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleRedeem()}
                    placeholder="输入卡密，例如 YOJO-FREE-3、YOJO-69-TREE 或 YOJO-999-ALL"
                    className="flex-1 rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3.5 py-2.5 font-mono text-sm text-[#0b1c36] placeholder-[#8296b4] focus:border-[#1565f5] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleRedeem}
                    className="rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-5 py-2.5 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                  >
                    立即核销开通
                  </button>
                </div>

                {redeemFeedback && (
                  <p
                    className={`mt-3 text-xs font-semibold ${
                      redeemFeedback.ok ? 'text-[#16a34a]' : 'text-[#dc2626]'
                    }`}
                  >
                    {redeemFeedback.message}
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#0b1c36]">
                  当前可用测试卡密（点击填入直接验证，与「运营后台 → 卡密发放」实时联动）
                </h3>
                <div className="mt-3 divide-y divide-[#e8f0fc] rounded-2xl border border-[#d6e4fa] bg-white">
                  {redeemCodes.map((rc) => (
                    <div
                      key={rc.code}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div>
                        <div className="font-mono font-bold text-[#1565f5]">
                          {rc.code}
                        </div>
                        <div className="mt-0.5 text-[#334a6b]">
                          {rc.label} · {rc.expiresNote}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={
                            rc.status === 'active'
                              ? 'font-semibold text-[#16a34a]'
                              : 'text-[#8296b4]'
                          }
                        >
                          {rc.status === 'active'
                            ? '可核销'
                            : rc.status === 'redeemed'
                              ? `已核销 (${rc.redeemedBy ?? '学员'})`
                              : '已作废'}
                        </span>
                        {rc.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => setCodeInput(rc.code)}
                            className="font-bold text-[#1565f5] hover:underline whitespace-nowrap shrink-0"
                          >
                            填入测试
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'homework' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#d6e4fa] bg-white p-5 shadow-xs">
                <h3 className="text-base font-extrabold text-[#0b1c36]">
                  提交新作业（提交后同步进入「运营后台 → 作业审核」）
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                  <select
                    value={hwBookId}
                    onChange={(e) => setHwBookId(e.target.value)}
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36] focus:border-[#1565f5] focus:outline-none"
                  >
                    {publishedBooks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.callNumber} · {b.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={hwContent}
                    onChange={(e) => setHwContent(e.target.value)}
                    placeholder="填写你的 HTML 作品链接、复盘摘要或实操成果..."
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36] placeholder-[#8296b4] focus:border-[#1565f5] focus:outline-none md:col-span-2"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#16a34a]">
                    {hwSubmittedTip
                      ? '✓ 作业已提交至审核队列！可前往运营后台体验导师点评。'
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={handleHomeworkSubmit}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-2 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e] whitespace-nowrap shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>提交作业</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#0b1c36]">
                  我的与班级作业提交记录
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
                          ? '已入选作品墙'
                          : item.reviewStatus === 'approved'
                            ? '审核通过'
                            : '待导师审核'}{' '}
                        · {item.submittedAt}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#334a6b]">
                      {item.content}
                    </p>
                    {item.mentorFeedback && (
                      <div className="mt-2.5 border-t border-[#e8f0fc] pt-2 text-xs font-medium text-[#15803d]">
                        {item.mentorFeedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'showcase' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {showcaseWorks.map((work) => (
                  <div
                    key={work.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#d6e4fa] bg-white p-4 shadow-xs"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[#1565f5]">
                        {work.courseLabel}
                      </div>
                      <h4 className="mt-1.5 text-sm font-extrabold text-[#0b1c36]">
                        {work.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4e6280]">
                        {work.summary}
                      </p>
                    </div>
                    <div className="mt-4 space-y-2 border-t border-[#e8f0fc] pt-3 text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-[#15803d]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{work.outcome}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#647996]">
                        <span>
                          {work.author} · {work.role}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onFocusBook(work.linkedBookId);
                            onClose();
                          }}
                          className="font-bold text-[#1565f5] hover:underline"
                        >
                          看同款课程
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Publish new student work to wall */}
              <div className="rounded-2xl border border-[#d6e4fa] bg-white p-4">
                <h3 className="text-sm font-bold text-[#0b1c36]">
                  发布你的作品到作品墙（优质作品可被运营后台一键回流至前端内容）
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                  <input
                    value={workAuthor}
                    onChange={(e) => setWorkAuthor(e.target.value)}
                    placeholder="你的名字"
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                  />
                  <input
                    value={workRole}
                    onChange={(e) => setWorkRole(e.target.value)}
                    placeholder="职业 / 方向"
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                  />
                  <input
                    value={workTitle}
                    onChange={(e) => setWorkTitle(e.target.value)}
                    placeholder="作品名称（如：个人 AI 报价工具）"
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                  />
                  <input
                    value={workSummary}
                    onChange={(e) => setWorkSummary(e.target.value)}
                    placeholder="一句话介绍你做了什么、用了哪节课的方法"
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36] md:col-span-2"
                  />
                  <input
                    value={workOutcome}
                    onChange={(e) => setWorkOutcome(e.target.value)}
                    placeholder="交付成果（如：已上线 / 接到首单）"
                    className="rounded-xl border border-[#cddcf5] bg-[#f8fbff] px-3 py-2 text-xs text-[#0b1c36]"
                  />
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddShowcase}
                    className="rounded-xl border-2 border-[#0b1c36] bg-[#ffc700] px-4 py-2 text-xs font-extrabold text-[#0b1c36] hover:bg-[#ffd22e]"
                  >
                    发布到作品墙
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'qa' && (
            <div className="space-y-4">
              {INITIAL_QA_RECORDS.map((qa) => (
                <div
                  key={qa.id}
                  className="rounded-2xl border border-[#d6e4fa] bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647996]">
                    <span className="font-mono font-semibold text-[#1565f5]">
                      {qa.date} · {qa.host} · {qa.duration}
                    </span>
                    <span>{qa.tags}</span>
                  </div>
                  <h4 className="mt-1.5 text-base font-extrabold text-[#0b1c36]">
                    {qa.topic}
                  </h4>
                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#334a6b]">
                    {qa.takeaways.map((t) => (
                      <li key={t}>· {t}</li>
                    ))}
                  </ul>
                  <div className="mt-3 border-t border-[#e8f0fc] pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        onFocusBook(qa.linkedBookId);
                        onClose();
                      }}
                      className="text-xs font-bold text-[#1565f5] hover:underline"
                    >
                      前往关联课程深入学习 →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
