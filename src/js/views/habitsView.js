import { el } from '../utils/dom.js';
import { weekISO, weekdayShortLabel } from '../utils/date.js';

export function createHabitsView({ store, mount }){
    const $root = el('section', { class:'stack stack-lg' },
        el('div', { class:'card' }, el('div',{class:'card__body'},
            el('form', { class:'grid grid-cols-3', onsubmit:onCreate },
                el('input', { class:'input', name:'title', placeholder:'Новая привычка…', required:true, autocomplete:'off' }),
                el('div', { class:'row' },
                    ...[1,2,3,4,5,6,7].map(d => el('label', { class:'badge' },
                        el('input', { type:'checkbox', name:'days', value:String(d), style:'margin-right:6px' }),
                        weekdayShortLabel((d-1)%7)
                    ))
                ),
                el('button', { class:'btn btn--primary', type:'submit' }, 'Добавить')
            )
        )),
        el('div', { class:'card' }, el('div', { class:'card__body' },
            el('div', { class:'habits', id:'habits' })
        ))
    );

    mount($root);
    render();

    function habitRow(h){
        const week = weekISO(); // Пн..Вс текущей недели (ISO)
        const $days = el('div', { class:'habit__days' },
            ...week.map((iso, idx) => {
                const checked = h.history.some(d => new Date(d).toDateString() === new Date(iso).toDateString());
                return el('button', {
                    class:`day ${checked?'day--checked':''}`,
                    type:'button',
                    title:`${weekdayShortLabel(idx)} — отметка`,
                    onclick:()=>store.toggleHabitCheck(h.id, iso)
                }, String(idx+1));
            })
        );
        return el('div', { class:'habit' },
            el('div', {}, h.title),
            $days,
            el('div', { class:'row' },
                el('span', { class:'habit__streak' }, `Стрик: ${h.streak}`),
                el('button', { class:'btn btn--danger', onclick:()=>{ if(confirm('Удалить привычку?')) store.deleteHabit(h.id); } }, 'Удалить')
            )
        );
    }

    function onCreate(e){
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const title = fd.get('title');
        const days = Array.from(fd.getAll('days')).map(x => Number(x));
        store.addHabit({ title, daysOfWeek: days.length ? days : [1,3,5] }).then(()=>{
            e.currentTarget.reset();
            render();
        });
    }

    function render(){
        const s = store.getState();
        const $list = $root.querySelector('#habits');
        $list.replaceChildren(...(s.habits.length ? s.habits.map(habitRow) : [
            el('div', { class:'badge' }, 'Пока нет привычек')
        ]));
    }

    const unsub = store.subscribe(render);
    $root.addEventListener('DOMNodeRemoved', () => unsub());
}
