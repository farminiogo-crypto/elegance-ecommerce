#!/usr/bin/env node

/**
 * ÉLÉGANCE Product Image Downloader (Node.js version)
 * ===================================================
 * ⚠️ THIS SCRIPT IS NOW DISABLED ⚠️
 * 
 * Images are now manually generated and managed in /public/images/products/
 * This script is kept for historical reference only.
 * 
 * DO NOT RUN THIS SCRIPT - it may overwrite your manually created images.
 */

console.log('');
console.log('⚠️  download-images.mjs is now DISABLED');
console.log('');
console.log('Images are managed manually in /public/images/products/');
console.log('This script will not run to prevent overwriting your images.');
console.log('');
console.log('If you need to regenerate images, use Gemini or another tool,');
console.log('then save them directly to the appropriate folder:');
console.log('  - /public/images/products/men/');
console.log('  - /public/images/products/women/');
console.log('');
process.exit(0);

// ===== OLD CODE BELOW (DISABLED) =====
// The code below is kept for reference but will never execute due to the guard above.

import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createReadStream } from 'fs';
import { createInterface } from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


function extractUnsplashPhotoId(url) {
    // URL format: https://unsplash.com/photos/{description}-{photoId}
    const parts = url.split('/');
    const photoPart = parts[parts.length - 1];
    const photoId = photoPart.split('-').pop();
    return photoId;
}

function getDownloadUrl(unsplashUrl) {
    const photoId = extractUnsplashPhotoId(unsplashUrl);
    return `https://unsplash.com/photos/${photoId}/download?force=true`;
}

function downloadImage(url, savePath, productId) {
    return new Promise((resolve, reject) => {
        const options = {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
            }
        };

        https.get(url, options, (response) => {
            // Follow redirects
            if (response.statusCode === 301 || response.statusCode === 302) {
                const redirectUrl = response.headers.location;
                https.get(redirectUrl, options, (finalResponse) => {
                    if (finalResponse.statusCode !== 200) {
                        reject(new Error(`HTTP ${finalResponse.statusCode}`));
                        return;
                    }

                    const fileStream = fs.createWriteStream(savePath);
                    let downloadedBytes = 0;

                    finalResponse.on('data', (chunk) => {
                        downloadedBytes += chunk.length;
                    });

                    finalResponse.pipe(fileStream);

                    fileStream.on('finish', () => {
                        fileStream.close();
                        const sizeKB = (downloadedBytes / 1024).toFixed(1);
                        console.log(`✓ Downloaded ${productId}: ${path.basename(savePath)} (${sizeKB} KB)`);
                        resolve();
                    });

                    fileStream.on('error', (err) => {
                        fs.unlink(savePath, () => { }); // Delete partial file
                        reject(err);
                    });
                }).on('error', reject);
            } else if (response.statusCode === 200) {
                const fileStream = fs.createWriteStream(savePath);
                let downloadedBytes = 0;

                response.on('data', (chunk) => {
                    downloadedBytes += chunk.length;
                });

                response.pipe(fileStream);

                fileStream.on('finish', () => {
                    fileStream.close();
                    const sizeKB = (downloadedBytes / 1024).toFixed(1);
                    console.log(`✓ Downloaded ${productId}: ${path.basename(savePath)} (${sizeKB} KB)`);
                    resolve();
                });

                fileStream.on('error', (err) => {
                    fs.unlink(savePath, () => { });
                    reject(err);
                });
            } else {
                reject(new Error(`HTTP ${response.statusCode}`));
            }
        }).on('error', reject);
    });
}

async function readCSV(csvPath) {
    const products = [];
    const fileStream = createReadStream(csvPath);
    const rl = createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    let isFirstLine = true;
    for await (const line of rl) {
        if (isFirstLine) {
            isFirstLine = false;
            continue; // Skip header
        }

        // Simple CSV parsing (assumes no commas in values)
        const parts = line.split(',');
        if (parts.length >= 5) {
            products.push({
                productId: parts[0],
                gender: parts[1],
                mainCategory: parts[2],
                imageFileName: parts[3],
                suggestedSourceUrl: parts[4]
            });
        }
    }

    return products;
}

async function main() {
    console.log('='.repeat(60));
    console.log('ÉLÉGANCE Product Image Downloader (Node.js)');
    console.log('='.repeat(60));
    console.log();

    const projectRoot = __dirname;
    const csvPath = path.join(projectRoot, 'tools', 'image-sources', 'elegance-product-images.csv');
    const baseImageDir = path.join(projectRoot, 'public', 'images', 'products');
    const menDir = path.join(baseImageDir, 'men');
    const womenDir = path.join(baseImageDir, 'women');

    // Ensure directories exist
    fs.mkdirSync(menDir, { recursive: true });
    fs.mkdirSync(womenDir, { recursive: true });

    console.log(`Reading CSV: tools/image-sources/elegance-product-images.csv`);
    console.log(`Saving images to: public/images/products/`);
    console.log();

    let downloaded = 0;
    let skipped = 0;
    let failed = 0;

    try {
        const products = await readCSV(csvPath);

        for (const product of products) {
            const { productId, gender, imageFileName, suggestedSourceUrl } = product;

            const savePath = gender === 'men'
                ? path.join(menDir, imageFileName)
                : path.join(womenDir, imageFileName);

            // Skip if exists
            if (fs.existsSync(savePath)) {
                const stats = fs.statSync(savePath);
                const sizeKB = (stats.size / 1024).toFixed(1);
                console.log(`⊘ Skipped ${productId}: ${imageFileName} (already exists, ${sizeKB} KB)`);
                skipped++;
                continue;
            }

            try {
                const downloadUrl = getDownloadUrl(suggestedSourceUrl);
                await downloadImage(downloadUrl, savePath, productId);
                downloaded++;

                // Small delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (err) {
                console.log(`✗ Failed ${productId}: ${err.message}`);
                failed++;
            }
        }
    } catch (err) {
        console.error(`Error: ${err.message}`);
        process.exit(1);
    }

    console.log();
    console.log('='.repeat(60));
    console.log('Download Summary');
    console.log('='.repeat(60));
    console.log(`✓ Downloaded: ${downloaded}`);
    console.log(`⊘ Skipped (already exist): ${skipped}`);
    console.log(`✗ Failed: ${failed}`);
    console.log();

    if (downloaded > 0) {
        console.log('Images successfully downloaded to:');
        console.log('  - public/images/products/men/');
        console.log('  - public/images/products/women/');
        console.log();
        console.log('Next steps:');
        console.log('  1. Run: npm run dev');
        console.log('  2. Visit: http://localhost:3000/shop');
        console.log('  3. Verify all product images load correctly');
    }

    process.exit(failed > 0 ? 1 : 0);
}

main();
