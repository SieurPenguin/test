export function assertTask(t){
    if (!t || typeof t !== 'object') throw new Error('Task must be object');
    if (!t.title || t.title.trim().length === 0) throw new Error('title is required');
    const allowed = ['todo','doing','done'];
    if (t.status && !allowed.includes(t.status)) throw new Error('invalid status');
}
