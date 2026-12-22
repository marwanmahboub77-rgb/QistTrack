/* =========================================================
   QistTrack — app.js (LocalStorage, Budget, Subs, Goal, i18n)
   ========================================================= */
const STORAGE_KEY = 'qisttrack_data_v1';

const defaultState = {
    lang: 'ar',
    budget: 1500,
    expenses: [],
    subs: [],
    goal: {
        name: '',
        target: 0,
        saved: 0,
        weeks: 12
    }
};

const CAT_META = {
    transport: { icon: '🚌', ar: 'طوبيس / طرام', fr: 'Bus / Tram', en: 'Bus / Tram' },
    food:      { icon: '☕', ar: 'قهوة / ماكلة', fr: 'Café / Repas', en: 'Coffee / Food' },
    internet:  { icon: '📶', ar: 'إنترنت / شحن', fr: 'Internet / Recharge', en: 'Internet / Top-up' },
    subs:      { icon: '💳', ar: 'أدوات / اشتراك', fr: 'Outils / Abonnement', en: 'Tools / Sub' },
    other:     { icon: '📌', ar: 'أخرى', fr: 'Autre', en: 'Other' }
};

const I18N = {
    ar: {
        remaining: 'الباقي من الميزانية',
        daily: 'شحال بقالي اليوم',
        quickAdd: 'إضافة سريعة',
        recent: 'آخر المصاريف',
        addExp: '+ مصروف جديد',
        spent: 'مصروف',
        budget: 'الميزانية',
        emptyExp: 'مازال ما سجلتي حتى مصروف هاد الشهر.',
        subsTotal: 'المجموع الشهري الثابت للاشتراكات',
        subsList: 'الاشتراكات ديالي',
        emptySubs: 'مازال ما ضفتي حتى اشتراك.',
        goalTitle: 'الهدف الحالي (الجيب المخفي)',
        noGoal: 'مازال ما حددتي هدف',
        saved: 'جمعتي',
        target: 'الهدف',
        goalHintEmpty: 'حدد هدف باش نحسبو ليك شحال خاصك تزيد كل سيمانة.',
        compare: 'ملخص الشهر',
        setBudget: 'ميزانية الشهر (MAD)',
        lang: 'اللغة',
        data: 'البيانات والنسخ الاحتياطي',
        monthly: 'شهري',
        yearly: 'سنوي',
        soon: 'يتجدد قريباً',
        ok: 'مؤدى'
    },
    fr: {
        remaining: 'Reste du budget',
        daily: 'Reste par jour',
        quickAdd: 'Ajout rapide',
        recent: 'Dernières dépenses',
        addExp: '+ Dépense',
        spent: 'Dépensé',
        budget: 'Budget',
        emptyExp: 'Aucune dépense ce mois-ci.',
        subsTotal: 'Total mensuel des abonnements',
        subsList: 'Mes abonnements',
        emptySubs: 'Aucun abonnement ajouté.',
        goalTitle: 'Objectif actuel',
        noGoal: 'Aucun objectif défini',
        saved: 'Épargné',
        target: 'Objectif',
        goalHintEmpty: 'Définissez un objectif pour calculer le montant hebdomadaire.',
        compare: 'Résumé du mois',
        setBudget: 'Budget mensuel (MAD)',
        lang: 'Langue',
        data: 'Données & sauvegarde',
        monthly: 'Mensuel',
        yearly: 'Annuel',
        soon: 'Bientôt',
        ok: 'Actif'
    },
    en: {
        remaining: 'Remaining budget',
        daily: 'Left per day',
        quickAdd: 'Quick add',
        recent: 'Recent expenses',
        addExp: '+ New expense',
        spent: 'Spent',
        budget: 'Budget',
        emptyExp: 'No expenses logged this month.',
        subsTotal: 'Monthly subscriptions total',
        subsList: 'My subscriptions',
        emptySubs: 'No subscriptions added yet.',
        goalTitle: 'Current goal',
        noGoal: 'No goal set yet',
        saved: 'Saved',
        target: 'Target',
        goalHintEmpty: 'Set a goal to calculate your weekly saving target.',
        compare: 'Monthly summary',
        setBudget: 'Monthly budget (MAD)',
        lang: 'Language',
        data: 'Data & backup',
        monthly: 'Monthly',
        yearly: 'Yearly',
        soon: 'Due soon',
        ok: 'Active'
    }
};

let state = loadState();

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(defaultState);
        const parsed = JSON.parse(raw);
        return {
            ...structuredClone(defaultState),
            ...parsed,
            goal: { ...defaultState.goal, ...(parsed.goal || {}) }
        };
    } catch {
        return structuredClone(defaultState);
    }
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function fmt(n) {
    return Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function getMonthExpenses() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    return state.expenses.filter((e) => {
        const d = new Date(e.date);
        return d.getFullYear() === y && d.getMonth() === m;
    });
}

function getDaysLeftInMonth() {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return Math.max(1, lastDay - now.getDate() + 1);
}

/* =========================================================
   التنقل والنوافذ المنبثقة
   ========================================================= */
function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(target).classList.add('active');
    });
});

document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
});

document.querySelectorAll('.modal').forEach((m) => {
    m.addEventListener('click', (e) => {
        if (e.target === m) m.classList.remove('open');
    });
});

/* =========================================================
   تطبيق اللغة (AR / FR / EN)
   ========================================================= */
function applyLanguage(lang) {
    state.lang = lang;
    saveState();

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('.lang-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.lang === lang);
    });

    const t = I18N[lang];
    document.getElementById('lblRemaining').textContent = t.remaining;
    document.getElementById('lblDaily').textContent = t.daily;
    document.getElementById('lblQuickAdd').textContent = t.quickAdd;
    document.getElementById('lblRecent').textContent = t.recent;
    document.getElementById('btnOpenAddExpense').textContent = t.addExp;
    document.getElementById('lblSubsTotal').textContent = t.subsTotal;
    document.getElementById('lblSubsList').textContent = t.subsList;
    document.getElementById('lblGoalTitle').textContent = t.goalTitle;
    document.getElementById('lblCompare').textContent = t.compare;
    document.getElementById('lblSetBudget').textContent = t.setBudget;
    document.getElementById('lblLang').textContent = t.lang;
    document.getElementById('lblData').textContent = t.data;

    renderAll();
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

/* =========================================================
   إضافة المصاريف (العادية والسريعة)
   ========================================================= */
document.getElementById('fabAdd').addEventListener('click', () => {
    document.getElementById('expAmount').value = '';
    document.getElementById('expNote').value = '';
    openModal('expenseModal');
});

document.getElementById('btnOpenAddExpense').addEventListener('click', () => {
    document.getElementById('expAmount').value = '';
    document.getElementById('expNote').value = '';
    openModal('expenseModal');
});

document.querySelectorAll('.quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.getElementById('expCategory').value = btn.dataset.cat;
        document.getElementById('expNote').value = btn.dataset.label;
        document.getElementById('expAmount').value = '';
        openModal('expenseModal');
        setTimeout(() => document.getElementById('expAmount').focus(), 100);
    });
});

document.getElementById('btnSaveExpense').addEventListener('click', () => {
    const amount = parseFloat(document.getElementById('expAmount').value);
    const category = document.getElementById('expCategory').value;
    const note = document.getElementById('expNote').value.trim();

    if (!amount || amount <= 0) return;

    state.expenses.unshift({
        id: Date.now().toString(),
        amount,
        category,
        note: note || CAT_META[category][state.lang],
        date: new Date().toISOString()
    });

    saveState();
    closeModal('expenseModal');
    renderAll();
});

function deleteExpense(id) {
    state.expenses = state.expenses.filter((e) => e.id !== id);
    saveState();
    renderAll();
}

/* =========================================================
   الاشتراكات (الرادار)
   ========================================================= */
document.getElementById('btnOpenAddSub').addEventListener('click', () => {
    document.getElementById('subName').value = '';
    document.getElementById('subPrice').value = '';
    document.getElementById('subDate').value = new Date().toISOString().split('T')[0];
    openModal('subModal');
});

document.getElementById('btnSaveSub').addEventListener('click', () => {
    const name = document.getElementById('subName').value.trim();
    const price = parseFloat(document.getElementById('subPrice').value);
    const cycle = document.getElementById('subCycle').value;
    const date = document.getElementById('subDate').value || new Date().toISOString().split('T')[0];

    if (!name || !price || price <= 0) return;

    state.subs.push({
        id: Date.now().toString(),
        name,
        price,
        cycle,
        nextDate: date
    });

    saveState();
    closeModal('subModal');
    renderAll();
});

function deleteSub(id) {
    state.subs = state.subs.filter((s) => s.id !== id);
    saveState();
    renderAll();
}

/* =========================================================
   الهدف (الجيب المخفي)
   ========================================================= */
document.getElementById('btnEditGoal').addEventListener('click', () => {
    document.getElementById('goalNameInput').value = state.goal.name || '';
    document.getElementById('goalTargetInput').value = state.goal.target || '';
    document.getElementById('goalWeeksInput').value = state.goal.weeks || 12;
    openModal('goalModal');
});

document.getElementById('btnSaveGoal').addEventListener('click', () => {
    const name = document.getElementById('goalNameInput').value.trim();
    const target = parseFloat(document.getElementById('goalTargetInput').value);
    const weeks = parseInt(document.getElementById('goalWeeksInput').value, 10) || 12;

    if (!name || !target || target <= 0) return;

    state.goal.name = name;
    state.goal.target = target;
    state.goal.weeks = Math.max(1, weeks);

    saveState();
    closeModal('goalModal');
    renderAll();
});

document.getElementById('btnAddGoalMoney').addEventListener('click', () => {
    if (!state.goal.target) {
        openModal('goalModal');
        return;
    }
    const raw = prompt('شحال بغيتي تزيد للهدف (MAD)؟');
    const val = parseFloat(raw);
    if (!val || val <= 0) return;
    state.goal.saved = Math.min(state.goal.target, (state.goal.saved || 0) + val);
    saveState();
    renderAll();
});

/* =========================================================
   الميزانية والنسخ الاحتياطي
   ========================================================= */
document.getElementById('btnSaveBudget').addEventListener('click', () => {
    const val = parseFloat(document.getElementById('inputBudget').value);
    if (isNaN(val) || val < 0) return;
    state.budget = val;
    saveState();
    renderAll();
});

document.getElementById('btnExportJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qisttrack-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

document.getElementById('btnResetData').addEventListener('click', () => {
    const ok = confirm('واش متأكد بغيتي تمسح جميع البيانات؟');
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    state = structuredClone(defaultState);
    applyLanguage('ar');
});

/* =========================================================
   تحديث الواجهة (Render)
   ========================================================= */
function renderAll() {
    const t = I18N[state.lang];
    const now = new Date();
    const locale = state.lang === 'ar' ? 'ar-MA' : state.lang === 'fr' ? 'fr-FR' : 'en-US';
    document.getElementById('currentMonthLabel').textContent =
        now.toLocaleDateString(locale, { month: 'long', year: 'numeric' });

    // 1. الرئيسية
    const monthExp = getMonthExpenses();
    const totalSpent = monthExp.reduce((s, e) => s + e.amount, 0);
    const remaining = state.budget - totalSpent;
    const daysLeft = getDaysLeftInMonth();
    const daily = remaining > 0 ? Math.floor(remaining / daysLeft) : 0;
    const pct = state.budget > 0 ? Math.min(100, Math.round((totalSpent / state.budget) * 100)) : 0;

    document.getElementById('remainingAmount').textContent = fmt(remaining);
    document.getElementById('dailyAllowance').textContent = `${fmt(daily)} MAD`;
    document.getElementById('spentSummary').textContent = `${t.spent}: ${fmt(totalSpent)} MAD`;
    document.getElementById('budgetSummary').textContent = `${t.budget}: ${fmt(state.budget)} MAD`;
    document.getElementById('inputBudget').value = state.budget || '';

    const bar = document.getElementById('budgetProgressBar');
    bar.style.width = `${pct}%`;
    bar.classList.remove('warn', 'danger');
    if (pct >= 85) bar.classList.add('danger');
    else if (pct >= 60) bar.classList.add('warn');

    const expBox = document.getElementById('recentExpensesList');
    if (monthExp.length === 0) {
        expBox.innerHTML = `<p class="empty-msg">${t.emptyExp}</p>`;
    } else {
        expBox.innerHTML = monthExp.slice(0, 10).map((e) => {
            const meta = CAT_META[e.category] || CAT_META.other;
            const dStr = new Date(e.date).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
            return `
                <div class="item-card">
                    <div class="item-left">
                        <div class="item-icon">${meta.icon}</div>
                        <div class="item-info">
                            <div class="item-title">${e.note}</div>
                            <div class="item-sub">${meta[state.lang]} · ${dStr}</div>
                        </div>
                    </div>
                    <div class="item-right">
                        <span class="item-amount">-${fmt(e.amount)} MAD</span>
                        <button class="btn-del" onclick="deleteExpense('${e.id}')" title="حذف">✕</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 2. الاشتراكات
    const monthlySubs = state.subs.reduce((s, sub) => {
        return s + (sub.cycle === 'yearly' ? sub.price / 12 : sub.price);
    }, 0);
    document.getElementById('subsMonthlyTotal').textContent = fmt(monthlySubs);

    const subsBox = document.getElementById('subsList');
    if (state.subs.length === 0) {
        subsBox.innerHTML = `<p class="empty-msg">${t.emptySubs}</p>`;
    } else {
        subsBox.innerHTML = state.subs.map((s) => {
            const diffDays = Math.ceil((new Date(s.nextDate) - now) / (1000 * 60 * 60 * 24));
            const isSoon = diffDays >= 0 && diffDays <= 7;
            return `
                <div class="item-card">
                    <div class="item-left">
                        <div class="item-icon">💳</div>
                        <div class="item-info">
                            <div class="item-title">${s.name}</div>
                            <div class="item-sub">${s.cycle === 'yearly' ? t.yearly : t.monthly} · ${s.nextDate}</div>
                        </div>
                    </div>
                    <div class="item-right">
                        <span class="sub-badge ${isSoon ? '' : 'ok'}">${isSoon ? t.soon : t.ok}</span>
                        <span class="item-amount">${fmt(s.price)} MAD</span>
                        <button class="btn-del" onclick="deleteSub('${s.id}')" title="حذف">✕</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 3. الهدف
    const g = state.goal;
    document.getElementById('goalNameDisplay').textContent = g.name || t.noGoal;
    document.getElementById('goalSavedLabel').textContent = `${t.saved}: ${fmt(g.saved)} MAD`;
    document.getElementById('goalTargetLabel').textContent = `${t.target}: ${fmt(g.target)} MAD`;
    const gPct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
    document.getElementById('goalProgressBar').style.width = `${gPct}%`;

    const hintEl = document.getElementById('goalWeeklyHint');
    if (g.target > 0) {
        const left = Math.max(0, g.target - g.saved);
        const perWeek = Math.ceil(left / Math.max(1, g.weeks));
        hintEl.textContent = left === 0
            ? 'مبروك! وصلتي للهدف ديالك 🎉'
            : `باقي ليك ${fmt(left)} MAD — خاصك تزيد تقريباً ${fmt(perWeek)} MAD كل سيمانة.`;
    } else {
        hintEl.textContent = t.goalHintEmpty;
    }

    // 4. الملخص
    document.getElementById('statTotalSpent').textContent = `${fmt(totalSpent)} MAD`;
    document.getElementById('statTxCount').textContent = monthExp.length;

    const catTotals = {};
    monthExp.forEach((e) => {
        catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    });
    const topCatKey = Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a])[0];
    document.getElementById('statTopCat').textContent = topCatKey
        ? CAT_META[topCatKey][state.lang]
        : '--';
}

// تشغيل التطبيق
applyLanguage(state.lang || 'ar');
