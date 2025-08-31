import { uid } from '../utils/id.js';
import { localStore } from './localStorageAdapter.js';
import { assertTask } from './validators.js';
import { todayISO } from '../utils/date.js';

const initialState = {
    projects: [{ id: 'pr_default', name: 'Мой проект', color: '#5aa1ff' }],
    tasks: [
        { id:'t_welcome', projectId:'pr_default', title:'Добро пожаловать в Progress Tree',
            status:'todo', priority:'normal', due:null, tags:['app'], notes:'Создайте свою первую задачу', createdAt:new Date().toISOString() }
    ],
    habits: [
        // пример будет добавлен пользователем
    ],
    sessions: []
};

const ALLOWED_STATUS = ['todo','doing','done'];

function computeStreak(historyISO){
    // Стрик: подряд от сегодняшнего дня назад
    const set = new Set(historyISO.map(s => new Date(s).toDateString()));
    let d = new Date(); d.setHours(0,0,0,0);
    let streak = 0;
    while (set.has(d.toDateString())) { streak++; d.setDate(d.getDate()-1); }
    return streak;
}

export class Store {
    #api; #state; #listeners = new Set();
    constructor(api){
        this.#api = api;
        this.#state = localStore.load() ?? initialState;
        this.persist();
    }
    getState(){ return structuredClone(this.#state); }
    subscribe(fn){ this.#listeners.add(fn); return () => this.#listeners.delete(fn); }
    emit(){ for (const fn of this.#listeners) fn(this.getState()); }
    persist(){ localStore.save(this.#state); }

    // ===== Tasks =====
    async addTask(payload){
        assertTask(payload);
        const task = {
            id: uid('t'),
            projectId: payload.projectId ?? this.#state.projects[0].id,
            title: payload.title.trim(),
            status: payload.status ?? 'todo',
            priority: payload.priority ?? 'normal',
            due: payload.due ?? null,
            tags: payload.tags ?? [],
            notes: payload.notes ?? '',
            createdAt: new Date().toISOString(),
            updatedAt: null
        };
        this.#state.tasks.unshift(task);
        this.persist(); this.emit();
        return task;
    }
    async toggleTask(id){
        const t = this.#state.tasks.find(x => x.id === id);
        if (!t) return;
        t.status = t.status === 'done' ? 'todo' : 'done';
        t.updatedAt = new Date().toISOString();
        this.persist(); this.emit();
        return t;
    }
    async setTaskStatus(id, status){
        if (!ALLOWED_STATUS.includes(status)) throw new Error('invalid status');
        const t = this.#state.tasks.find(x => x.id === id);
        if (!t) return;
        t.status = status;
        t.updatedAt = new Date().toISOString();
        this.persist(); this.emit();
        return t;
    }
    async deleteTask(id){
        this.#state.tasks = this.#state.tasks.filter(x => x.id !== id);
        this.persist(); this.emit();
    }
    async listTasks({ q='', status='all', projectId='all' } = {}){
        let list = [...this.#state.tasks];
        if (status !== 'all') list = list.filter(t => t.status === status);
        if (projectId !== 'all') list = list.filter(t => t.projectId === projectId);
        if (q) {
            const term = q.toLowerCase();
            list = list.filter(t => t.title.toLowerCase().includes(term) || t.notes.toLowerCase().includes(term));
        }
        return list;
    }

    // ===== Habits =====
    async addHabit({ title, daysOfWeek = [1,3,5] }){
        const habit = {
            id: uid('h'),
            title: String(title ?? '').trim() || 'Новая привычка',
            schedule: { daysOfWeek: daysOfWeek.slice() }, // 1..7 (Пн..Вс)
            streak: 0,
            history: [] // ISO-даты 00:00
        };
        this.#state.habits.unshift(habit);
        this.persist(); this.emit();
        return habit;
    }
    async deleteHabit(id){
        this.#state.habits = this.#state.habits.filter(h => h.id !== id);
        this.persist(); this.emit();
    }
    async toggleHabitCheck(habitId, isoDate){
        const h = this.#state.habits.find(x => x.id === habitId);
        if (!h) return;
        const key = new Date(isoDate).toDateString();
        const idx = h.history.findIndex(d => new Date(d).toDateString() === key);
        if (idx >= 0) h.history.splice(idx,1);
        else h.history.push(isoDate);
        // нормализуем к полунчи
        h.history = h.history.map(s => { const d = new Date(s); d.setHours(0,0,0,0); return d.toISOString(); });
        // обновляем streak
        h.streak = computeStreak(h.history);
        this.persist(); this.emit();
        return h;
    }
}
