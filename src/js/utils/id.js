// Простая генерация id (достаточно для клиентских сущностей)
export function uid(prefix='id'){
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}
