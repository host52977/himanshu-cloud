const express = require('express');
const multer = require('multer');
const AdmZip = require('adm-zip');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static(__dirname));
app.use('/sites', express.static(path.join(__dirname, 'deployed-sites')));

const upload = multer({ dest: 'uploads/' });

app.post('/deploy', upload.single('siteZip'), (req, res) => {
    try {
        if (!req.file || !req.body.projectName) {
            return res.status(400).json({ success: false, error: 'Project name aur ZIP file zaroori hai!' });
        }
        const projectName = req.body.projectName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const extractPath = path.join(__dirname, 'deployed-sites', projectName);

        if (fs.existsSync(extractPath)) {
            fs.rmSync(extractPath, { recursive: true, force: true });
        }
        fs.mkdirSync(extractPath, { recursive: true });

        const zip = new AdmZip(req.file.path);
        zip.extractAllTo(extractPath, true);
        fs.unlinkSync(req.file.path);

        const liveUrl = `${req.protocol}://${req.get('host')}/sites/${projectName}/index.html`;
        res.json({ success: true, url: liveUrl });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Himanshu Cloud chalu ho gaya hai!'));
