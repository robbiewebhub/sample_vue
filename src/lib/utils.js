export default {
    parseBlockName(text = '') {
        if (!text) return '';

        return text.split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');;
    },

    async createVideoThumb(file) {
        return new Promise((resolve, reject) => {
            const videoPlayer = document.createElement('video');
            videoPlayer.setAttribute('src', URL.createObjectURL(file));
            videoPlayer.load();
            videoPlayer.addEventListener('error', (ex) => {
                reject('error when loading video file', ex);
            });

            videoPlayer.addEventListener('loadedmetadata', () => {
                const seekTo = videoPlayer.duration * .25;

                setTimeout(() => { videoPlayer.currentTime = seekTo; }, 200);
                videoPlayer.addEventListener('seeked', () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = videoPlayer.videoWidth;
                    canvas.height = videoPlayer.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(videoPlayer, 0, 0, canvas.width, canvas.height);

                    ctx.canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.75);
                });
            });
        });
    },

    splitLongText(text = '', maxLength = 50) {
        if (!text) text = '';
        let ln = maxLength - 3;
        if (ln < 10) ln = 10;

        if (text.length > ln) {
            return text.substring(0, ln) + '...';
        }

        return text;
    }
};