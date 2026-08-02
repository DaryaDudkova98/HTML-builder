
const fs = require('fs/promises');
const path = require('path');

const stylesFolder = path.join(__dirname, 'styles');
const outputFile = path.join(__dirname, 'project-dist', 'bundle.css');

async function mergeStyles() {
    try {

        const files = await fs.readdir(stylesFolder, { withFileTypes: true });

        const stylesContent = [];

        for (const file of files) {

            if (file.isFile() && path.extname(file.name) === '.css') {

                const filePath = path.join(stylesFolder, file.name);

                const content = await fs.readFile(filePath, 'utf-8');

                stylesContent.push(content);
            }
        }

        const bundleContent = stylesContent.join('\n');

        await fs.writeFile(outputFile, bundleContent, 'utf-8');

        console.log(`Файл bundle.css успешно создан в папке project-dist!`);

    } catch (error) {
        console.error('Ошибка при объединении стилей:', error.message);
    }
}

mergeStyles();