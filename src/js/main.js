import { initRouter, setRoute } from './router.js';
import { Store } from './store/index.js';
import { createTasksView } from './views/tasksView.js';
import { createBoardView } from './views/boardView.js';
import { createHabitsView } from './views/habitsView.js';
import { api } from './services/api.js';

const store = new Store(api);

const routes = {
    '/tasks': (ctx) => createTasksView({ store, mount: ctx.mount }),
    '/board': (ctx) => createBoardView({ store, mount: ctx.mount }),
    '/habits': (ctx) => createHabitsView({ store, mount: ctx.mount }),
};

initRouter({
    routes,
    mountNode: document.getElementById('app'),
    onRouteChange: (path) => {
        document.querySelectorAll('.nav__link').forEach(a => {
            const href = a.getAttribute('href');
            a.setAttribute('aria-current', href === `#${path}` ? 'page' : 'false');
        });
    }
});
if (!location.hash) setRoute('/tasks');
