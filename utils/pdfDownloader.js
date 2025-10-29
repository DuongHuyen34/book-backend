// utils/pdfDownloader.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function downloadPDF(pdfUrl) {
  try {
    console.log('📥 Đang download PDF từ:', pdfUrl);
    
    const response = await axios({
      method: 'GET',
      url: pdfUrl,
      responseType: 'arraybuffer',
      timeout: 30000, // 30 seconds timeout
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    // Kiểm tra content type
    const contentType = response.headers['content-type'];
    if (!contentType || !contentType.includes('pdf')) {
      throw new Error('URL không trỏ đến file PDF hợp lệ');
    }

    // Tạo temp file
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const tempPdfPath = path.join(tempDir, `pdf_${Date.now()}.pdf`);
    fs.writeFileSync(tempPdfPath, response.data);

    console.log('✅ Download PDF thành công');
    return {
      pdfBuffer: response.data,
      tempPdfPath: tempPdfPath
    };

  } catch (error) {
    console.error('❌ Lỗi download PDF:', error.message);
    throw new Error(`Không thể download PDF: ${error.message}`);
  }
}

module.exports = { downloadPDF };