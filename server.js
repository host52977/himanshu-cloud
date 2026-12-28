const express = require('express');
const multer = requconstire('multer');
const AdmZip = require('adm-zip');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
app.use(cors());

// फ्रंटएंड (index.html) दिखाने के लिए
app.use(express.static(__dirname));

// लाइव की गई वेबसाइट्स दिखाने के लिए
app.use('/sites', express.static(path.join(__dirname, 'deployed-sites')));

const upload = multer({ dest: 'uploads/' });

app.post('/deploy', upload.single('siteZip'), (req, res) => {
    try {
        if (!req.file || !req.body.projectName) {
            return res.status(400).json({ success: false, error: 'Project name और ZIP फ़ाइल ज़रूरी है!' });
        }

        const projectName = req.body.projectName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const extractPath = path.join(__dirname, 'deployed-sites', projectName);

        // पुराना फोल्डर हो तो हटा दें और नया बनाएं
        if (fs.existsSync(extractPath)) {
            fs.rmSync(extractPath, { recursive: true, force: true });
        }
        fs.mkdirSync(extractPath, { recursive: true });

        // ZIP फ़ाइल को अनज़िप करें
        const zip = new AdmZip(req.file.path);
        zip.extractAllTo(extractPath, true);

        // टेम्परेरी अपलोड फ़ाइल डिलीट करें
        fs.unlinkSync(req.file.path);

        // लाइव लिंक भेजें
        const liveUrl = `${req.protocol}://${req.get('host')}/sites/${projectName}/index.html`;
        res.json({ success: true, url: liveUrl });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Himanshu Cloud चल रहा है Port ${PORT} पर`));
