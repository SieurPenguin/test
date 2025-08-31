export function initRouter({ routes, mountNode, onRouteChange }){
    function render(){
        const path = location.hash.replace(/^#/, '') || '/tasks';
        const handler = routes[path];
        if (!handler){
            mountNode.innerHTML = `<div class="card"><div class="card__body">Страница не найдена</div></div>`;
            return;
        }
        handler({ mount: (el) => { mountNode.replaceChildren(el); } });
        onRouteChange?.(path);
    }
    window.addEventListener('hashchange', render);
    render();
}
export function setRoute(path){ location.hash = path; }
