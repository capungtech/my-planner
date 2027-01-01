/* ============================================================
   Bilingual Dictionary (中文 / English)
   English copy faithfully mirrors every label from the video;
   Chinese copy keeps the same calm, editorial diary tone.
   ============================================================ */
window.Planner = window.Planner || {};

(function () {
  const dict = {
    en: {
      appTitle: '2027 Sweet Diary',
      saved: 'Saved',
      saving: 'Saving…',
      companions: { kitty: 'Kitty', melody: 'Melody', kuromi: 'Kuromi' },
      themeNames: { auto: 'Auto', dawn: 'Strawberry', day: 'Cinnamoroll', dusk: 'Sweet Lolita', night: 'Kuromi Night' },
      nav: {
        today: 'Today',
        journey: 'Journey',
        goals: 'Goals',
        content: 'Content',
        money: 'Money',
        health: 'Health',
        reset: 'Reset',
        calendar: 'Calendar',
        year: 'Year',
        vision: 'Vision board'
      },
      status: {
        streak: (n) => `${n} day streak`,
        points: (n) => `${n.toLocaleString()} points`,
        level: (n) => `Level ${n}`
      },
      greetings: {
        morning: 'Good morning,',
        afternoon: 'Good afternoon,',
        evening: 'Good evening,',
        night: 'Good evening,'
      },
      today: {
        wordPrefix: (y) => `My word for ${y} is`,
        wordPlaceholder: 'Your word for the year',
        auto: 'Auto',
        nothingPlanned: 'Nothing planned',
        addFirstStep: 'Add a first step.',
        justStarted: 'Base camp ready',
        climbing: 'Climbing steadily',
        almostThere: 'Almost at the summit',
        summitReached: 'Summit reached!',
        completedOf: (d, t) => `${d} of ${t} completed`,
        resetBannerTitle: (month) => `My ${month} reset`,
        resetBannerSub: (nextMonth) => `Look back on the month and plan ${nextMonth}`,
        begin: 'Begin',
        priorityTitle: "Today's priority",
        priorityPlaceholder: 'The one thing that matters most',
        set: 'Set',
        change: 'Edit',
        quickAddTitle: 'Quick add',
        quickAddPlaceholder: 'Add a to-do',
        whenToday: 'Today',
        whenTomorrow: 'Tomorrow',
        whenWeek: 'This week',
        whenSomeday: 'Someday',
        add: 'Add',
        habitsTitle: 'Habits',
        habitsSub: 'Pick a few small things to repeat. Each tick moves you up the mountain.',
        habitSuggestions: [
          'Drink 8 glasses of water',
          'Walk for 20 minutes',
          'Read 10 pages',
          'In bed by 11',
          'Stretch'
        ],
        writeMyOwn: 'Write my own',
        customHabitPlaceholder: 'Name a small daily habit…',
        todosTitle: 'To-dos',
        todosEmpty: 'Nothing on the list. Use Quick add above.',
        happeningTitle: 'Happening today',
        happeningEmpty: 'No events, reminders or workouts.',
        addEventTitle: 'Add to today',
        eventTitleLabel: 'Title',
        eventTitlePlaceholder: 'Morning walk, Dentist, Coffee with Sam…',
        eventTimeLabel: 'Time (optional)',
        eventTypeLabel: 'Kind',
        eventTypes: { event: 'Event', reminder: 'Reminder', workout: 'Workout (+15 pts)' },
        journalTitle: "Today's journal",
        journalSub: 'A quiet space for today’s thoughts, feelings, and small moments.',
        journalPlaceholder: 'What stayed with you today? Write freely…',
        moods: ['Calm', 'Energized', 'Grateful', 'Reflective', 'Tired']
      },
      journey: {
        title: 'Journey',
        sub: "How far you've climbed, and what's next.",
        levelTitle: (lv) => `Level ${lv}`,
        pointsToNext: (pts, nextLv) => `${pts} points to level ${nextLv}`,
        dayStreak: 'day streak',
        longest: 'longest',
        summits: 'summits',
        howPointsWork: 'How points work',
        rules: [
          ['A habit or to-do', 10],
          ['A workout', 15],
          ["The day's priority", 20],
          ['Reaching the top of the day', 20],
          ['A goal step', 15],
          ['A post published', 25],
          ['A monthly reset', 50],
          ['A goal reached', 100]
        ],
        yourRange: (y) => `Your ${y} range`,
        rangeSub: 'Each peak grows with the days you tick something',
        milestones: 'Milestones',
        ofCount: (a, b) => `${a} of ${b}`,
        milestoneNames: {
          first_tick: 'First tick',
          streak_3: 'Three days in a row',
          streak_7: 'A full week in a row',
          first_summit: 'First summit',
          summits_10: 'Ten summits',
          ticks_100: '100 ticks',
          first_goal: 'First goal reached',
          first_reset: 'First monthly reset',
          points_1000: '1,000 points',
          streak_30: '30 days in a row',
          summits_50: '50 summits',
          streak_100: '100 days in a row'
        },
        winsTitle: 'Wins',
        winsPlaceholder: 'A win, big or small',
        winsSub: 'Write one down on a good day. Read them on a bad one.'
      },
      goals: {
        title: 'Goals',
        sub: 'What you want to be true by the end of the year.',
        newGoal: 'New goal',
        pickFirst: 'Pick your first one',
        pickFirstSub: 'Two or three goals are plenty. Start from one of these, or write your own.',
        suggestions: [
          'Read 24 books',
          'Run a 10K',
          'Save three months of expenses',
          'Learn one new skill well'
        ],
        addStepPlaceholder: 'Add a small step (+15 pts)…',
        markReached: 'Mark reached (+100 pts)',
        reachedBadge: 'Goal reached',
        modalTitle: 'New goal',
        goalTitleLabel: 'What do you want to achieve?',
        goalWhyLabel: 'Why it matters (optional)',
        goalCatLabel: 'Area',
        categories: ['Growth', 'Health', 'Money', 'Craft', 'Life']
      },
      content: {
        title: 'Content',
        sub: 'From a loose idea to something posted.',
        newIdea: 'New idea',
        addAnIdea: '+ Add an idea',
        cols: {
          idea: { title: 'Idea', empty: '' },
          drafting: { title: 'Drafting', empty: "Things you're working on." },
          ready: { title: 'Ready', empty: 'Finished and waiting for its day.' },
          posted: { title: 'Posted', empty: 'Out in the world.' }
        },
        modalTitle: 'New content idea',
        titleLabel: 'Working title or hook',
        platformLabel: 'Platform',
        notesLabel: 'Notes / outline',
        platforms: ['X / Twitter', 'YouTube', 'Blog', 'Xiaohongshu', 'Newsletter', 'Podcast']
      },
      money: {
        title: 'Money',
        sub: 'Calm clarity over what comes in, what goes out, and what stays.',
        addEntry: 'Add entry',
        income: 'Income',
        expense: 'Expenses',
        net: 'Net saved',
        rate: 'Savings rate',
        quickLogTitle: 'Log a transaction',
        typeExpense: 'Expense',
        typeIncome: 'Income',
        amountPlaceholder: 'Amount',
        notePlaceholder: 'What was it for?',
        categories: ['Living', 'Food', 'Learning', 'Tools', 'Health', 'Travel', 'Salary', 'Side project'],
        runwayTitle: 'Savings target',
        runwaySub: 'Set a calm savings goal for the year.',
        ledgerTitle: 'Recent entries',
        ledgerEmpty: 'No entries logged this month yet.'
      },
      health: {
        title: 'Health',
        sub: 'How you move, rest, and feel each day.',
        logWorkout: 'Log workout',
        workoutCardTitle: 'Move your body',
        workoutCardSub: 'Every logged workout adds +15 points and shows up on Today.',
        workoutSuggestions: ['20m Walk', '30m Strength', '15m Yoga / Stretch', '5K Run', 'Cycling'],
        checkInTitle: 'Daily check-in',
        sleepLabel: 'Sleep (hrs)',
        waterLabel: 'Water (glasses)',
        energyLabel: 'Energy',
        recentTitle: 'Workout log',
        recentEmpty: 'No workouts logged yet. Pick one above to start.'
      },
      reset: {
        title: 'Reset',
        sub: 'Close one month with honesty. Open the next with intention.',
        completeBtn: 'Complete monthly reset (+50 pts)',
        completedBadge: 'Monthly reset completed',
        prompts: [
          { key: 'wentWell', label: 'What went well this month?', placeholder: 'Moments, progress, people, or habits that felt good…' },
          { key: 'feltHeavy', label: 'What felt heavy or got in the way?', placeholder: 'Friction, distractions, or energy drains worth noticing…' },
          { key: 'leaveBehind', label: "What I'm leaving behind", placeholder: 'One habit, worry, or expectation to drop…' },
          { key: 'nextFocus', label: 'Top 3 intentions for next month', placeholder: '1. ...\n2. ...\n3. ...' }
        ],
        nextWordLabel: 'One word for next month',
        nextWordPlaceholder: 'e.g. Steady, Light, Deep…'
      },
      calendar: {
        title: 'Calendar',
        sub: 'Your days, events, journal entries, and climbs at a glance.',
        goToDay: 'Open in Today',
        addEvent: 'Add event',
        weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        legendSummit: 'Summit (100%)',
        legendTick: 'Active day',
        legendJournal: 'Journal entry',
        legendEvent: 'Event / workout',
        noEntries: 'Quiet day — nothing logged yet.'
      },
      year: {
        title: 'Year',
        sub: 'Every day of the year, one square at a time.',
        activeDays: 'Active days',
        summitDays: 'Summit days',
        totalTicks: 'Total ticks',
        journalEntries: 'Journal notes',
        quartersTitle: 'Quarterly focus',
        quarters: ['Q1 · Foundation', 'Q2 · Momentum', 'Q3 · Depth', 'Q4 · Harvest'],
        quarterPlaceholder: 'Write a gentle theme for this quarter…'
      },
      vision: {
        title: 'Vision board',
        sub: "Images, words, and reminders of the life you're building.",
        addTile: 'Add tile',
        starterTitle: 'Shape your board',
        starterSub: 'Pin a favorite image, quote, or quiet intention.',
        starters: [
          { type: 'image', tag: 'Sanrio', text: 'Sweet Lolita Trio · Soft & bright days ahead', imageUrl: 'assets/sanrio/home-sweet-lolita.webp' },
          { type: 'quote', tag: 'Mind', text: 'Slow, steady steps still reach the summit.' },
          { type: 'quote', tag: 'Craft', text: 'Make fewer things, with fuller attention.' },
          { type: 'quote', tag: 'Life', text: 'Protect quiet mornings and unhurried walks.' }
        ],
        modalTitle: 'Add to vision board',
        typeQuote: 'Quote / Mantra',
        typeImage: 'Image',
        textLabel: 'Words or caption',
        imgUrlLabel: 'Image URL (or upload below)',
        imgUploadLabel: 'Upload local image',
        tagLabel: 'Life area'
      },
      settings: {
        title: 'Settings',
        nameLabel: 'Your name',
        yearLabel: 'Planner year',
        currencyLabel: 'Currency symbol',
        languageLabel: 'Language',
        companionLabel: 'companion',
        backupTitle: 'Backup & restore',
        exportBtn: 'Export JSON backup',
        importBtn: 'Import JSON',
        resetDataBtn: 'Reset all data',
        resetConfirm: 'Erase all planner data and start fresh?',
        save: 'Save changes',
        cancel: 'Cancel'
      },
      toasts: {
        pts: (n, reason) => `+${n} pts · ${reason}`,
        summit: 'Summit reached! +20 pts',
        levelUp: (lv) => `Level ${lv} unlocked!`,
        exported: 'Backup exported',
        imported: 'Backup restored!',
        importErr: 'Invalid backup file'
      },
      monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      monthsFull: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    },

    zh: {
      appTitle: '2027 甜心手账',
      saved: '已保存',
      saving: '保存中…',
      companions: { kitty: '凯蒂猫', melody: '美乐蒂', kuromi: '库洛米' },
      themeNames: { auto: '自动', dawn: '草莓奶霜', day: '玉桂晴空', dusk: '甜心洛丽塔', night: '库洛米星夜' },
      nav: {
        today: '今天',
        journey: '旅程',
        goals: '目标',
        content: '内容',
        money: '财务',
        health: '健康',
        reset: '月度复盘',
        calendar: '日历',
        year: '年度',
        vision: '愿景板'
      },
      status: {
        streak: (n) => `连续 ${n} 天`,
        points: (n) => `${n.toLocaleString()} 积分`,
        level: (n) => `等级 ${n}`
      },
      greetings: {
        morning: '早上好，',
        afternoon: '下午好，',
        evening: '晚上好，',
        night: '夜安，'
      },
      today: {
        wordPrefix: (y) => `我的 ${y} 年度词是`,
        wordPlaceholder: '写下你的年度关键词',
        auto: '自动',
        nothingPlanned: '尚未规划',
        addFirstStep: '先迈出第一步。',
        justStarted: '整装出发',
        climbing: '稳步攀登中',
        almostThere: '接近山顶',
        summitReached: '今日登顶！',
        completedOf: (d, t) => `已完成 ${d} / ${t} 项`,
        resetBannerTitle: (month) => `我的${month}复盘`,
        resetBannerSub: (nextMonth) => `回顾这个月的脚步，规划${nextMonth}`,
        begin: '开始',
        priorityTitle: '今日最重要',
        priorityPlaceholder: '今天最关键的一件事',
        set: '设定',
        change: '修改',
        quickAddTitle: '快速添加',
        quickAddPlaceholder: '添加一条待办',
        whenToday: '今天',
        whenTomorrow: '明天',
        whenWeek: '本周',
        whenSomeday: '将来某天',
        add: '添加',
        habitsTitle: '每日习惯',
        habitsSub: '挑选几件值得重复的小事。每勾选一次，你就向山顶迈进一步。',
        habitSuggestions: [
          '喝 8 杯水',
          '散步 20 分钟',
          '阅读 10 页书',
          '11 点前入睡',
          '拉伸放松'
        ],
        writeMyOwn: '自定义习惯',
        customHabitPlaceholder: '输入一个每天想坚持的小习惯…',
        todosTitle: '待办清单',
        todosEmpty: '清单还是空的，可以用上方的快速添加。',
        happeningTitle: '今日安排',
        happeningEmpty: '暂无日程、提醒或运动记录。',
        addEventTitle: '添加到今日安排',
        eventTitleLabel: '事项内容',
        eventTitlePlaceholder: '晨间散步、看牙医、约朋友喝咖啡…',
        eventTimeLabel: '时间（可选）',
        eventTypeLabel: '类型',
        eventTypes: { event: '日程', reminder: '提醒', workout: '运动 (+15 积分)' },
        journalTitle: '今日日记',
        journalSub: '留一块安静的空间，记下今天的片段、情绪与微光。',
        journalPlaceholder: '今天有什么值得记住的瞬间？随手写写…',
        moods: ['平静', '充沛', '感恩', '沉淀', '疲惫']
      },
      journey: {
        title: '旅程',
        sub: '你已经攀登了多远，以及前方的风景。',
        levelTitle: (lv) => `等级 ${lv}`,
        pointsToNext: (pts, nextLv) => `距离等级 ${nextLv} 还差 ${pts} 积分`,
        dayStreak: '连续天数',
        longest: '最长连续',
        summits: '登顶次数',
        howPointsWork: '积分规则',
        rules: [
          ['完成习惯或待办', 10],
          ['完成一次运动', 15],
          ['完成今日最重要', 20],
          ['当日 100% 登顶', 20],
          ['完成一个目标步骤', 15],
          ['发布一篇内容', 25],
          ['完成一次月度复盘', 50],
          ['达成一个年度目标', 100]
        ],
        yourRange: (y) => `你的 ${y} 群山`,
        rangeSub: '每打卡一天，当月的山峰就会长高一分',
        milestones: '里程碑',
        ofCount: (a, b) => `${a} / ${b}`,
        milestoneNames: {
          first_tick: '首次打卡',
          streak_3: '连续 3 天',
          streak_7: '完整坚持一周',
          first_summit: '首次登顶',
          summits_10: '十次登顶',
          ticks_100: '累计 100 次打卡',
          first_goal: '达成首个目标',
          first_reset: '完成首次月复盘',
          points_1000: '累计 1,000 积分',
          streak_30: '连续 30 天',
          summits_50: '五十次登顶',
          streak_100: '连续 100 天'
        },
        winsTitle: '微小胜利',
        winsPlaceholder: '记下一件小赢或大成就',
        winsSub: '在顺遂的日子写下来，在低谷的日子翻出来看。'
      },
      goals: {
        title: '目标',
        sub: '到了年底，你希望哪些事情成为现实。',
        newGoal: '新建目标',
        pickFirst: '选定你的第一个目标',
        pickFirstSub: '两三个目标就足够了。从下面挑一个开始，或写下你自己的。',
        suggestions: [
          '读完 24 本书',
          '跑完一次 10 公里',
          '存下三个月生活费',
          '扎扎实实学会一项新技能'
        ],
        addStepPlaceholder: '添加一个拆解步骤 (+15 积分)…',
        markReached: '标记达成 (+100 积分)',
        reachedBadge: '已达成',
        modalTitle: '新建年度目标',
        goalTitleLabel: '你想实现什么？',
        goalWhyLabel: '为什么它很重要（可选）',
        goalCatLabel: '领域',
        categories: ['成长', '健康', '财务', '创作', '生活']
      },
      content: {
        title: '内容',
        sub: '从零散灵感，到真正发布的作品。',
        newIdea: '新建灵感',
        addAnIdea: '+ 添加一个灵感',
        cols: {
          idea: { title: '灵感池', empty: '' },
          drafting: { title: '打磨中', empty: '正在推进的草稿。' },
          ready: { title: '待发布', empty: '已完成，等待合适的发布日。' },
          posted: { title: '已发布', empty: '已经发出，走进世界。' }
        },
        modalTitle: '新建内容灵感',
        titleLabel: '标题或核心想法',
        platformLabel: '发布平台',
        notesLabel: '大纲与备注',
        platforms: ['小红书', '公众号', 'X / Twitter', 'B站 / YouTube', '播客', '博客']
      },
      money: {
        title: '财务',
        sub: '温和而清晰地看见每一笔流入、支出与留存。',
        addEntry: '记一笔',
        income: '本月收入',
        expense: '本月支出',
        net: '本月结余',
        rate: '储蓄率',
        quickLogTitle: '快速记账',
        typeExpense: '支出',
        typeIncome: '收入',
        amountPlaceholder: '金额',
        notePlaceholder: '用途说明',
        categories: ['日常', '饮食', '学习', '工具', '健康', '出行', '薪资', '副业'],
        runwayTitle: '年度储蓄目标',
        runwaySub: '为今年设定一个安心的储蓄目标。',
        ledgerTitle: '本月账单',
        ledgerEmpty: '本月还没有记账记录。'
      },
      health: {
        title: '健康',
        sub: '关照每一天的运动、休息与身心状态。',
        logWorkout: '记录运动',
        workoutCardTitle: '活动一下身体',
        workoutCardSub: '每次记录运动可获得 +15 积分，并自动同步到今日安排。',
        workoutSuggestions: ['散步 20 分钟', '力量训练 30 分钟', '瑜伽 / 拉伸 15 分钟', '慢跑 5 公里', '骑行'],
        checkInTitle: '今日状态打卡',
        sleepLabel: '睡眠（小时）',
        waterLabel: '饮水（杯）',
        energyLabel: '精力状态',
        recentTitle: '运动记录',
        recentEmpty: '还没有运动记录，点击上方快速打卡吧。'
      },
      reset: {
        title: '月度复盘',
        sub: '诚实地合上这一月，带着意图开启下一月。',
        completeBtn: '完成本月复盘 (+50 积分)',
        completedBadge: '本月复盘已完成',
        prompts: [
          { key: 'wentWell', label: '这个月哪些事情很顺利？', placeholder: '让你感到踏实或开心的瞬间、进展与习惯…' },
          { key: 'feltHeavy', label: '什么让你感到沉重或受阻？', placeholder: '消耗精力的人事、干扰或卡点…' },
          { key: 'leaveBehind', label: '决定留在过去的事', placeholder: '放下一个习惯、执念或焦虑…' },
          { key: 'nextFocus', label: '下个月最重要的 3 个意图', placeholder: '1. ...\n2. ...\n3. ...' }
        ],
        nextWordLabel: '下个月的一个关键词',
        nextWordPlaceholder: '例如：笃定、轻盈、深耕…'
      },
      calendar: {
        title: '日历',
        sub: '一目了然地回看每一天的日程、日记与攀登足迹。',
        goToDay: '前往当天页面',
        addEvent: '添加日程',
        weekdays: ['一', '二', '三', '四', '五', '六', '日'],
        legendSummit: '登顶日 (100%)',
        legendTick: '打卡日',
        legendJournal: '写了日记',
        legendEvent: '日程 / 运动',
        noEntries: '安静的一天，还没有记录。'
      },
      year: {
        title: '年度',
        sub: '一年的 365 天，一格一格温柔填满。',
        activeDays: '活跃天数',
        summitDays: '登顶天数',
        totalTicks: '累计打卡',
        journalEntries: '日记篇数',
        quartersTitle: '季度主题',
        quarters: ['第一季度 · 扎根', '第二季度 · 生长', '第三季度 · 深耕', '第四季度 · 收获'],
        quarterPlaceholder: '为这个季度写一句柔和的方向…'
      },
      vision: {
        title: '愿景板',
        sub: '把你正在建造的生活，用画面与句子收集在这里。',
        addTile: '添加卡片',
        starterTitle: '拼贴你的愿景',
        starterSub: '钉上一张心动的图片、一句金句或一份静谧的向往。',
        starters: [
          { type: 'image', tag: '', text: '甜心洛丽塔三人组 · 愿每一天都被温柔包裹', imageUrl: 'assets/sanrio/home-sweet-lolita.webp' },
          { type: 'quote', tag: '心境', text: '不疾不徐，每一步都在向山顶靠近。' },
          { type: 'quote', tag: '创作', text: '少做一点，但把每一件事都做得透彻。' },
          { type: 'quote', tag: '生活', text: '守住安静的清晨，和不被打扰的散步。' }
        ],
        modalTitle: '添加到愿景板',
        typeQuote: '文字 / 信念卡片',
        typeImage: '图片卡片',
        textLabel: '句子或说明',
        imgUrlLabel: '图片链接（或在下方上传本地图片）',
        imgUploadLabel: '上传本地图片',
        tagLabel: '生活领域'
      },
      settings: {
        title: '个性化设置',
        nameLabel: '你的称呼',
        yearLabel: '手账年份',
        currencyLabel: '货币符号',
        languageLabel: '界面语言',
        companionLabel: '同行伙伴',
        backupTitle: '数据备份与恢复',
        exportBtn: '导出 JSON 备份',
        importBtn: '导入 JSON 备份',
        resetDataBtn: '清空并重置数据',
        resetConfirm: '确定清空所有手账数据并恢复初始状态吗？',
        save: '保存设置',
        cancel: '取消'
      },
      toasts: {
        pts: (n, reason) => `+${n} 积分 · ${reason}`,
        summit: '今日登顶！+20 积分',
        levelUp: (lv) => `恭喜升级到 等级 ${lv}！`,
        exported: '已导出 JSON 备份',
        imported: '备份恢复成功！',
        importErr: '无法识别该备份文件'
      },
      monthsShort: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      monthsFull: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
    }
  };

  function getLang() {
    return (window.Planner.Store && window.Planner.Store.getState().profile.language) || 'zh';
  }

  function t() {
    return dict[getLang()] || dict.zh;
  }

  function formatFullDate(dateStr, lang) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (lang === 'en') {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return `${days[dt.getDay()]}, ${d} ${dict.en.monthsFull[m - 1]} ${y}`;
    }
    const daysZh = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${y}年${m}月${d}日 · ${daysZh[dt.getDay()]}`;
  }

  window.Planner.I18n = { dict, t, getLang, formatFullDate };
})();
