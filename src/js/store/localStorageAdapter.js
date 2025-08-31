const KEY = 'pt:data:v1';

export const localStore = {
    load(){
        try {
            const raw = localStorage.getItem(KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch(e){ console.error('Local load error', e); return null; }
    },
    save(data){
        try {
            localStorage.setItem(KEY, JSON.stringify(data));
        } catch(e){ console.error('Local save error', e); }
    }
};
