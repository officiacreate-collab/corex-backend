const express = require('express');
const cors = require('cors');
const youtubedl = require('yt-dlp-exec');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/download', async (req, res) => {
    const { url, videoId, q } = req.body;
    let target = url;
    if (!target && videoId) target = 'https://www.youtube.com/watch?v=' + videoId;
    if (!target && q) target = 'ytsearch1:' + q;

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

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Download backend running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Backend port ' + PORT + ' pe chal raha hai');
});
