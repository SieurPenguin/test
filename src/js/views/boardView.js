import { el } from '../utils/dom.js';

const STATUSES = ['todo','doing','done'];
const TITLES = { todo:'Открытые', doing:'В работе', done:'Готово' };

export function createBoardView({ store, mount }){
    const $root = el('section', { class:'board' },
        ...STATUSES.map(st => createColumn(st))
    );
    mount($root);
    render();

    function createColumn(status){
        const $col = el('section', { class:'column', 'data-status': status, ondragover:onDragOver, ondragleave:onDragLeave, ondrop:onDrop },
            el('div', { class:'column__head' },
                el('div', { class:'column__title' }, TITLES[status]),
                el('span', { class:'badge', id:`badge-${status}` }, '0')
            ),
            el('div', { class:'column__body', id:`col-${status}` })
        );
        return $col;
    }

    function card(task){
        const $card = el('article', { class:`task ${task.status==='done'?'task--done':''}`, draggable:true, 'data-id':task.id, ondragstart:onDragStart, ondragend:onDragEnd },
            el('div', { class:'task__title' }, task.title),
            el('div', { class:'task__actions' },
                moveBtn('◀', -1, task),
                moveBtn('▶', +1, task),
                el('button', { class:'btn btn--danger', onclick:()=>{ if (confirm('Удалить задачу?')) store.deleteTask(task.id); } }, 'Удалить')
            )
        );
        return $card;
    }

    function moveBtn(label, dir, task){
        return el('button', { class:'btn', title:'Переместить', onclick:()=>{
                const i = STATUSES.indexOf(task.status);
                const j = Math.min(STATUSES.length-1, Math.max(0, i + dir));
                store.setTaskStatus(task.id, STATUSES[j]);
            } }, label);
    }

    async function render(){
        for (const st of STATUSES){
            const list = await store.listTasks({ status: st });
            const $body = $root.querySelector(`#col-${st}`);
            $body.replaceChildren(...(list.map(card)));
            $root.querySelector(`#badge-${st}`).textContent = String(list.length);
        }
    }

    // DnD
    let dragId = null;
    function onDragStart(e){
        dragId = e.currentTarget.getAttribute('data-id');
        e.dataTransfer.setData('text/plain', dragId);
        e.currentTarget.classList.add('task--ghost');
    }
    function onDragEnd(e){
        e.currentTarget.classList.remove('task--ghost');
        dragId = null;
    }
    function onDragOver(e){
        e.preventDefault();
        e.currentTarget.classList.add('column--over');
    }
    function onDragLeave(e){
        e.currentTarget.classList.remove('column--over');
    }
    function onDrop(e){
        e.preventDefault();
        const col = e.currentTarget;
        col.classList.remove('column--over');
        const status = col.getAttribute('data-status');
        const id = e.dataTransfer.getData('text/plain') || dragId;
        if (!id) return;
        store.setTaskStatus(id, status);
    }

    // подписка
    const unsub = store.subscribe(render);
    $root.addEventListener('DOMNodeRemoved', () => unsub());
}
