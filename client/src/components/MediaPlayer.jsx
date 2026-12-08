import React, { useRef, useEffect } from 'react';

function MediaPlayer({ url, seekCommand, filename = '', type = '' }) {
    const mediaRef = useRef(null);

    const isAudioOnly =
        type === 'audio' || /\.(mp3|wav|m4a|ogg)$/i.test(filename || url || '');

    useEffect(() => {
        if (seekCommand && mediaRef.current) {
            mediaRef.current.currentTime = seekCommand.time;
            const playPromise = mediaRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    // Auto-play may be blocked by browser policy; user can press play
                });
            }
        }
    }, [seekCommand]);

    if (!url) return null;

    if (isAudioOnly) {
        return (
            <div className="w-full rounded-xl p-2 bg-[#060a12] border border-blue-500/30">
                <audio
                    ref={mediaRef}
                    key={url}
                    src={url}
                    controls
                    className="w-full h-10"
                >
                    Your browser does not support the audio element.
                </audio>
            </div>
        );
    }

    return (
        <div className="w-full bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border-shining-dark-blue-neon">
            <video
                ref={mediaRef}
                key={url}
                src={url}
                controls
                className="w-full h-auto max-h-[300px] object-contain mx-auto"
                style={{ display: 'block' }}
            >
                <p className="text-white p-4 text-center">
                    Your browser does not support the video tag.
                </p>
            </video>
        </div>
    );
}

export default MediaPlayer;
