const express = require('express');
const cors = require('cors');
const youtubedl = require('yt-dlp-exec');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// 1. App (HTML) ko backend se hi serve karo
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir);
app.use(express.static(publicDir));

// Helper: link ya videoId ya search query ko YouTube target me badlo
function buildTarget({ url, videoId, q }) {
    if (url) return url;
    if (videoId) return 'https://www.youtube.com/watch?v=' + videoId;
    if (q) return 'ytsearch1:' + q;
    return null;
}

// 2. SONG STREAM ENDPOINT: /stream?videoId=... ya /stream?url=... ya /stream?q=...
app.get('/stream', async (req, res) => {
    const target = buildTarget(req.query);
    if (!target) return res.status(400).send('videoId, url ya q do');

    try {
        // yt-dlp se direct audio stream URL nikaalo
        const audioUrl = await youtubedl(target, {
            format: 'bestaudio[ext=m4a]/bestaudio',
            getUrl: true,
            noCheckCertificates: true,
            noWarnings: true,
            jsRuntimes: 'deno'
        });

        const cleanUrl = String(audioUrl).trim().split('\n')[0];

        // Seedha audio stream par redirect (browser audio tag isse seedha play karega)
        res.redirect(302, cleanUrl);
    } catch (err) {
        console.error('Stream error:', err.message);
        res.status(500).json({ error: 'Stream fail hua' });
    }
});

// 3. SONG DOWNLOAD ENDPOINT: /download { url / videoId / q }
app.post('/download', async (req, res) => {
    const target = buildTarget(req.body);
    if (!target) return res.status(400).json({ error: 'YouTube link ya videoId do' });

    const outputFile = path.join(__dirname, 'audio_' + Date.now() + '.mp3');

    try {
        await youtubedl(target, {
            extractAudio: true,
            audioFormat: 'mp3',
            output: outputFile,
            noCheckCertificates: true,
            noWarnings: true,
            jsRuntimes: 'node'
        });

        res.download(outputFile, 'song.mp3', () => {
            if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
        });
    } catch (err) {
        console.error('Download error:', err.message);
        res.status(500).json({ error: 'Download fail hua' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Backend port ' + PORT + ' pe chal raha hai');
});
