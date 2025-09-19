import { createStore } from 'vuex';
import provider from '../provider';

export default createStore({
    state: {
        cacheFiles: [],
    },

    actions: {
        addFileInCache(store, payload = {}) {
            const findedFile = store.state.cacheFiles.find(cf => cf.name === payload.file.name);
            if(findedFile) return false;
            
            const data = {
                name: payload.file.name,
                url: URL.createObjectURL(payload.file)
            };
            
            store.state.cacheFiles.push(data);
            return data;
        }
    }
})