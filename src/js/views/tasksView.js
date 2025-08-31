import { el } from '../utils/dom.js';
import { fmtDate } from '../utils/date.js';

export function createTasksView({ store, mount }){
    const state = store.getState();

    // Фильтры (минимум для MVP)
    let filter = { q:'', status:'all', projectId:'all' };

    const $root = el('section', { class:'stack stack-lg' },
        el('div', { class:'card' }, el('div', { class:'card__body' },
            el('form', { class:'grid grid-cols-3', onsubmit:onCreate },
                el('input', { class:'input', name:'title', placeholder:'Новая задача…', required:true, autocomplete:'off' }),
                el('select', { class:'select', name:'projectId' },
                    ...state.projects.map(p => el('option', { value:p.id }, p.name))
                ),
                el('button', { class:'btn btn--primary', type:'submit' }, 'Добавить')
            ),
        )),
        el('div', { class:'card' }, el('div', { class:'card__body stack' },
            el('div', { class:'row' },
                el('input', { class:'input', placeholder:'Поиск…', oninput:(e)=>{ filter.q=e.target.value; renderList(); } }),
                el('select', { class:'select', onchange:(e)=>{ filter.status=e.target.value; renderList(); } },
                    el('option', { value:'all' }, 'Все'),
                    el('option', { value:'todo' }, 'Открытые'),
                    el('option', { value:'done' }, 'Выполненные')
                )
            ),
            el('div', { id:'list', class:'stack' })
        ))
    );

    mount($root);
    renderList();

    function listItem(t){
        return el('article', { class:`task ${t.status==='done'?'task--done':''}` },
            el('label', { class:'checkbox' },
                el('input', { type:'checkbox', checked: t.status==='done', onchange:()=>store.toggleTask(t.id).then(renderList) })
            ),
            el('div', {},
                el('div', { class:'task__title' }, t.title),
                el('div', { class:'task__meta' },
                    `Проект: ${projectName(t.projectId)} · Статус: ${t.status} · Создана: ${fmtDate(t.createdAt)}`
                )
            ),
            el('div', { class:'task__actions' },
                el('button', { class:'btn', onclick:()=>store.toggleTask(t.id).then(renderList) }, t.status==='done'?'Вернуть':'Готово'),
                el('button', { class:'btn btn--danger', onclick:()=>{ if(confirm('Удалить задачу?')) store.deleteTask(t.id).then(renderList); } }, 'Удалить')
            )
        );
    }

    function projectName(id){ return (store.getState().projects.find(p=>p.id===id)||{}).name || '—'; }

    function onCreate(e){
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const title = fd.get('title');
        const projectId = fd.get('projectId');
        store.addTask({ title, projectId }).then(()=>{
            form.reset();
            form.querySelector('input[name="title"]').focus();
            renderList();
        });
    }

    async function renderList(){
        const $list = $root.querySelector('#list');
        const items = await store.listTasks(filter);
        $list.replaceChildren(...(items.length ? items.map(listItem) :
            [el('div', { class:'badge' }, 'Задачи не найдены')]));
    }

    // Подписка на изменения (если задачи меняются из других экранов)
    const unsubscribe = store.subscribe(renderList);
    $root.addEventListener('DOMNodeRemoved', () => unsubscribe());
}
