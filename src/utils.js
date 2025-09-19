export default {
    toArrayStringify(arr) {
        try {
            if (Array.isArray(arr)) return arr;
            if (typeof arr == 'string') return JSON.parse(arr);

            return arr;
        } catch (err) { return []; }
    },

    uuidv4() {
        return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c =>
            (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
        );
    },
    
    toUpperTexts(text = '') {
        return (text || '').replace(/_/g, ' ').split(' ').map(q => `${(q[0] || '').toUpperCase()}${(q || '').substring(1, (q || '').length)}`).join(' ');
    }
};