const XLSX = require('xlsx');
const https = require('https');
const fs = require('fs');

// Your Google Sheets ID (extracted from URL)
const SHEET_ID = '1xLA38eNDmcp5-QV7xFpSnV-fms2DWkD6BLVhSBZd01k';

// Export URL (works if sheet is publicly viewable)
const EXPORT_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=xlsx`;

console.log('🔄 Google Sheets Auto-Sync Started');
console.log('📊 Sheet ID:', SHEET_ID);
console.log('🔗 Syncing every 10 seconds...');
console.log('');

function downloadGoogleSheet() {
  // Use temp file for atomic write
  const tempFile = 'data.xlsx.tmp';
  const finalFile = 'data.xlsx';
  const file = fs.createWriteStream(tempFile);

  https.get(EXPORT_URL, (response) => {
    if (response.statusCode === 200) {
      response.pipe(file);
      file.on('finish', () => {
        file.close(() => {
          // Atomic rename - only updates when complete
          fs.rename(tempFile, finalFile, (err) => {
            if (err) {
              const now = new Date().toLocaleTimeString();
              console.error(`❌ [${now}] Rename error:`, err.message);
              fs.unlink(tempFile, () => {});
            } else {
              const now = new Date().toLocaleTimeString();
              console.log(`✅ [${now}] Google Sheet synced successfully!`);
            }
          });
        });
      });
    } else if (response.statusCode === 302 || response.statusCode === 301 || response.statusCode === 307) {
      // Follow redirect (including temporary redirects)
      file.close();
      fs.unlink(tempFile, () => {});

      const redirectUrl = response.headers.location;
      const file2 = fs.createWriteStream(tempFile);

      https.get(redirectUrl, (redirectResponse) => {
        if (redirectResponse.statusCode === 200) {
          redirectResponse.pipe(file2);
          file2.on('finish', () => {
            file2.close(() => {
              // Atomic rename - only updates when complete
              fs.rename(tempFile, finalFile, (err) => {
                if (err) {
                  const now = new Date().toLocaleTimeString();
                  console.error(`❌ [${now}] Rename error:`, err.message);
                  fs.unlink(tempFile, () => {});
                } else {
                  const now = new Date().toLocaleTimeString();
                  console.log(`✅ [${now}] Google Sheet synced successfully!`);
                }
              });
            });
          });
        } else {
          const now = new Date().toLocaleTimeString();
          console.error(`❌ [${now}] Redirect failed: Status ${redirectResponse.statusCode}`);
          console.error('   Make sure your Google Sheet is set to "Anyone with the link can view"');
          file2.close();
          fs.unlink(tempFile, () => {});
        }
      }).on('error', (err) => {
        const now = new Date().toLocaleTimeString();
        console.error(`❌ [${now}] Redirect error:`, err.message);
        file2.close();
        fs.unlink(tempFile, () => {});
      });
    } else {
      const now = new Date().toLocaleTimeString();
      console.error(`❌ [${now}] Failed to download: Status ${response.statusCode}`);
      console.error('   Make sure your Google Sheet is set to "Anyone with the link can view"');
      file.close();
      fs.unlink(tempFile, () => {});
    }
  }).on('error', (err) => {
    const now = new Date().toLocaleTimeString();
    console.error(`❌ [${now}] Error:`, err.message);
    file.close();
    fs.unlink(tempFile, () => {}); // Delete partial file
  });
}

// Initial download
downloadGoogleSheet();

// Sync every 10 seconds
setInterval(downloadGoogleSheet, 10000);

console.log('Press Ctrl+C to stop syncing');

