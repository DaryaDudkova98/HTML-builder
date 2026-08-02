const fs = require('fs/promises');
const path = require('path');

const sourceFolder = path.join(__dirname, 'files');
const destinationFolder = path.join(__dirname, 'files-copy');

async function copyDir(src, dest) {
    try {

        await fs.mkdir(dest, { recursive: true });

        const files = await fs.readdir(src, { withFileTypes: true });

        const existingFiles = await fs.readdir(dest, { withFileTypes: true });
        for (const file of existingFiles) {
            const filePath = path.join(dest, file.name);

            await fs.rm(filePath, { recursive: true, force: true });
        }

        for (const file of files) {
            const srcPath = path.join(src, file.name);
            const destPath = path.join(dest, file.name);

            if (file.isDirectory()) {
                await copyDir(srcPath, destPath);
            } else {
                await fs.copyFile(srcPath, destPath);
            }
        }

        console.log(`Папка "${src}" успешно скопирована в "${dest}"`);

    } catch (error) {
        console.error('Ошибка при копировании:', error.message);
    }
}

copyDir(sourceFolder, destinationFolder);