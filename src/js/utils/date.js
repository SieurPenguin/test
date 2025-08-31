export function fmtDate(iso){
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('ru-RU', { year:'numeric', month:'short', day:'2-digit' });
}
export function todayISO(){
    const d = new Date();
    d.setHours(0,0,0,0);
    return d.toISOString();
}

// Понедельник — начало недели
export function startOfWeekISO(date=new Date()){
    const d = new Date(date);
    d.setHours(0,0,0,0);
    const day = d.getDay(); // 0..6 (вс..сб)
    const diff = (day === 0 ? -6 : 1 - day); // до понедельника
    d.setDate(d.getDate() + diff);
    return d.toISOString();
}
export function addDaysISO(iso, days){
    const d = new Date(iso);
    d.setDate(d.getDate() + days);
    d.setHours(0,0,0,0);
    return d.toISOString();
}
export function weekISO(date=new Date()){
    const start = startOfWeekISO(date);
    return Array.from({length:7}, (_,i)=>addDaysISO(start, i));
}
export function weekdayShortLabel(index){ // 0..6 (Пн..Вс)
    return ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][index];
}
export function isSameDay(aISO,bISO){
    return new Date(aISO).toDateString() === new Date(bISO).toDateString();
}
