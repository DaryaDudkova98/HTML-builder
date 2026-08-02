const fs = require('fs/promises');
const path = require('path');

const templateFile = path.join(__dirname, 'template.html');
const componentsFolder = path.join(__dirname, 'components');
const stylesFolder = path.join(__dirname, 'styles');
const assetsFolder = path.join(__dirname, 'assets');
const distFolder = path.join(__dirname, 'project-dist');
const outputHtml = path.join(distFolder, 'index.html');
const outputCss = path.join(distFolder, 'style.css');
const outputAssets = path.join(distFolder, 'assets');

async function copyFolder(src, dest) {
    try {

        await fs.mkdir(dest, { recursive: true });

        const items = await fs.readdir(src, { withFileTypes: true });

        for (const item of items) {
            const srcPath = path.join(src, item.name);
            const destPath = path.join(dest, item.name);

            if (item.isDirectory()) {

                await copyFolder(srcPath, destPath);
            } else {

                await fs.copyFile(srcPath, destPath);
            }
        }
    } catch (error) {
        console.error(`Ошибка копирования папки ${src}:`, error.message);
        throw error;
    }
}

async function buildCss() {
    try {
        const files = await fs.readdir(stylesFolder, { withFileTypes: true });
        const cssParts = [];

        for (const file of files) {
            if (file.isFile() && path.extname(file.name) === '.css') {
                const filePath = path.join(stylesFolder, file.name);
                const content = await fs.readFile(filePath, 'utf-8');
                cssParts.push(content);
            }
        }

        const bundleCss = cssParts.join('\n');
        await fs.writeFile(outputCss, bundleCss, 'utf-8');
        console.log('CSS собран в style.css');
    } catch (error) {
        console.error('Ошибка сборки CSS:', error.message);
        throw error;
    }
}

async function buildPage() {
    try {

        await fs.mkdir(distFolder, { recursive: true });
        console.log('Папка project-dist создана');

        let template = await fs.readFile(templateFile, 'utf-8');
        console.log('Шаблон прочитан');

        const tagRegex = /\{\{([^}]+)\}\}/g;
        const matches = template.matchAll(tagRegex);

        const componentNames = new Set();
        for (const match of matches) {
            componentNames.add(match[1].trim());
        }

        for (const name of componentNames) {
            const componentPath = path.join(componentsFolder, `${name}.html`);

            try {

                await fs.access(componentPath);

                const componentContent = await fs.readFile(componentPath, 'utf-8');

                const tagRegexFull = new RegExp(`\\{\\{\\s*${name}\\s*\\}\\}`, 'g');
                template = template.replace(tagRegexFull, componentContent);
                
                console.log(`Компонент ${name} вставлен`);
            } catch (error) {
                if (error.code === 'ENOENT') {
                    console.error(`Компонент "${name}" не найден (${name}.html отсутствует)`);
                } else {
                    console.error(`Ошибка чтения компонента ${name}:`, error.message);
                }
                throw error;
            }
        }

        await fs.writeFile(outputHtml, template, 'utf-8');
        console.log('HTML собран в index.html');

        await buildCss();

        try {

            await fs.access(assetsFolder);

            try {
                await fs.rm(outputAssets, { recursive: true, force: true });
            } catch (err) {
            }
            
            await copyFolder(assetsFolder, outputAssets);
            console.log('Папка assets скопирована');
        } catch (error) {
            if (error.code === 'ENOENT') {
                console.log('Папка assets не найдена, пропускаем');
            } else {
                throw error;
            }
        }

        console.log('Сборка страницы успешно завершена!');

    } catch (error) {
        console.error('Ошибка сборки страницы:', error.message);
    }
}

buildPage();