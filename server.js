const express = require('express');
const cors = require('cors');
const youtubedl = require('yt-dlp-exec');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// yt-dlp के लिए ऑप्शंस: Android + iOS client इस्तेमाल करेगा ताकि YouTube ब्लॉक न करे
function getYtdlpOptions(extra) {
    const opts = {
        noCheckCertificates: true,
        noWarnings: true,
        extractorArgs: 'youtube:player_client=android,ios,tv',
        ...extra
    };
    
    // अगर Render पर cookies फाइल मौजूद है तो उसे भी साथ में लगाओ
    const secretPath = process.env.YTDLP_COOKIES_FILE || '/etc/secrets/youtube-cookies.txt';
    if (fs.existsSync(secretPath)) {
        opts.cookies = secretPath;
    }
    return opts;
}

app.post('/download', async (req, res) => {
    const { url, videoId, q } = req.body;
    let target = url || (videoId ? 'https://www.youtube.com/watch?v=' + videoId : (q ? 'ytsearch1:' + q : null));
    
    if (!target) return res.status(400).json({ error: 'YouTube link do' });

    const outputFile = path.join(__dirname, 'audio_' + Date.now() + '.mp3');

    try {
        await youtubedl(target, getYtdlpOptions({
            extractAudio: true,
            audioFormat: 'mp3',
            output: outputFile,
            format: 'bestaudio/best'
        }));

        res.download(outputFile, 'song.mp3', () => {
            if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
        });
    } catch (err) {
        console.error('Download error:', err.message);
        res.status(500).json({ error: 'Download fail hua', details: err.message });
    }
});

app.get('/stream', async (req, res) => {
    const { url, videoId, q } = req.query;
    let target = url || (videoId ? 'https://www.youtube.com/watch?v=' + videoId : (q ? 'ytsearch1:' + q : null));
    
    if (!target) return res.status(400).send('YouTube link do');

    try {
        const audioUrl = await youtubedl(target, getYtdlpOptions({
            format: 'bestaudio/best',
            getUrl: true
        }));

        const cleanUrl = String(audioUrl).trim().split('\n')[0];
        res.redirect(302, cleanUrl);
    } catch (err) {
        console.error('Stream error:', err.message);
        res.status(500).json({ error: 'Stream fail hua', details: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Backend port ' + PORT + ' pe chal raha hai');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Backend port ' + PORT + ' pe chal raha hai');
});
