export type CopyEntry = {
  primary: string;
  secondary?: string;
};

const c = (primary: string, secondary?: string): CopyEntry => ({ primary, secondary });

export const copy = {
  nav: {
    home: c("Home", "首页"),
    review: c("Review", "复习"),
    decks: c("Decks", "词库"),
    profile: c("Profile", "我的"),
  },
  home: {
    title: c("Today Session", "今日词汇"),
    subtitle: c("One item at a time.", "小步学习，持续前进。"),
    mission: c("Today mission", "今日任务"),
    newWords: c("New", "新词"),
    dueReview: c("Due", "到期复习"),
    streak: c("Streak", "连续学习"),
    startLearning: c("Start learning", "开始学习"),
    reviewOnly: c("Review only", "仅做复习"),
    weeklyGoal: c("Weekly goal", "本周目标"),
    doneDays: c("Completed", "已完成"),
    doneToday: c("You're done for today", "今天任务已完成"),
    practiceWrong: c("Practice wrong words", "再练错词"),
  },
  learn: {
    title: c("Learning", "学习中"),
    subtitle: c("Focus on the current word.", "专注当前词汇。"),
    progress: c("Progress", "进度"),
    example: c("Example sentence", "例句"),
    audio: c("Play pronunciation", "播放发音"),
    notYet: c("Not yet", "还不熟"),
    iKnow: c("I know it", "我会了"),
    quickCheck: c("Quick check", "快速确认"),
    autosave: c("Progress is auto-saved.", "进度会自动保存。"),
  },
  review: {
    title: c("Review", "复习"),
    subtitle: c("Due first, then wrong words.", "先复习到期词，再处理错词。"),
    queue: c("Due", "到期"),
    wrong: c("Wrong", "错词"),
    completed: c("Completed", "已完成"),
    flashcard: c("Flashcard", "闪卡"),
    meaningMatch: c("Meaning match", "词义匹配"),
    again: c("Again", "忘记"),
    hard: c("Hard", "困难"),
    good: c("Good", "一般"),
    easy: c("Easy", "简单"),
    complete: c("Review complete", "完成复习"),
    viewSummary: c("View summary", "查看总结"),
  },
  result: {
    title: c("Great work", "今日完成"),
    subtitle: c("Consistency builds fluency.", "坚持复习，稳步进步。"),
    learnedNew: c("New", "新学"),
    reviewed: c("Reviewed", "复习"),
    accuracy: c("Accuracy", "正确率"),
    streak: c("Streak", "连续学习"),
    tomorrowDue: c("Tomorrow due", "明日待复习"),
    remindMe: c("Remind me", "提醒我"),
    practiceFive: c("Practice 5 wrong words", "再练5个错词"),
  },
  decks: {
    title: c("Decks", "词库"),
    subtitle: c("Learn by topic, filter by status.", "按主题学习，按状态筛选。"),
    topics: c("Topics", "主题"),
    allItems: c("All items", "全部词条"),
    start: c("Start", "开始"),
    total: c("Total", "总词数"),
    learned: c("Learned", "已掌握"),
    due: c("Due", "待复习"),
    filterAll: c("All", "全部"),
    filterSaved: c("Saved", "收藏"),
    filterLearned: c("Learned", "掌握"),
    filterWrong: c("Wrong", "错词"),
  },
  profile: {
    title: c("Profile", "我的"),
    subtitle: c("Progress and account settings.", "学习数据与账号设置。"),
    totalLearned: c("Total learned", "累计掌握"),
    streak: c("Streak", "连续天数"),
    weekly: c("Weekly completion", "本周完成"),
    accountPrompt: c("Sign in to sync across devices", "登录后同步多端进度"),
    signIn: c("Sign in with Google", "Google 登录"),
    signOut: c("Sign out", "退出登录"),
  },
  common: {
    save: c("Save", "收藏"),
    saved: c("Saved", "已收藏"),
    markLearned: c("Mark learned", "标记掌握"),
    learned: c("Learned", "已掌握"),
  },
} as const;

export function uiPrimary(entry: CopyEntry): string {
  return entry.primary;
}

export function uiSecondary(entry: CopyEntry): string | undefined {
  return entry.secondary;
}
