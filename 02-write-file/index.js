const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'text.txt');

const writeStream = fs.createWriteStream(filePath, { flags: 'a', encoding: 'utf-8' });

console.log('Hello! Enter the text you want to save to the file.');
console.log('To exit, type "exit" or press Ctrl+C');

process.stdin.on('data', (chunk) => {
    const input = chunk.toString().trim();

    if (input.toLowerCase() === 'exit') {
        console.log('Goodbye! The file has been saved.');
        process.exit();
    }

    writeStream.write(input + '\n');

    console.log(`Saved: "${input}"`);
});

process.on('SIGINT', () => {
    console.log('\nGoodbye! The file has been saved.');
    process.exit();
});

writeStream.on('error', (error) => {
    console.error('Error writing to file:', error.message);
});