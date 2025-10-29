// services/pdfService.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { convertPDFToImages } = require('../utils/pdfToImageConverter');
const { downloadPDF } = require('../utils/pdfDownloader');

class PdfService {
  async convertPdfToImages(pdfUrl) {
    try {
      console.log('🔄 Bắt đầu convert PDF:', pdfUrl);

      // 1. Download PDF
      const { pdfBuffer, tempPdfPath } = await downloadPDF(pdfUrl);
      
      // 2. Convert PDF thành images
      const images = await convertPDFToImages(tempPdfPath);
      
      // 3. Clean up temp file
      if (fs.existsSync(tempPdfPath)) {
        fs.unlinkSync(tempPdfPath);
      }

      console.log(`✅ Convert thành công ${images.length} trang`);
      return images;

    } catch (error) {
      console.error('❌ Lỗi convert PDF:', error);
      throw new Error(`Không thể convert PDF: ${error.message}`);
    }
  }

  async validatePdfUrl(pdfUrl) {
    try {
      // Kiểm tra URL hợp lệ
      if (!pdfUrl || typeof pdfUrl !== 'string') {
        throw new Error('URL PDF không hợp lệ');
      }

      // Kiểm tra định dạng PDF
      if (!pdfUrl.toLowerCase().endsWith('.pdf')) {
        throw new Error('URL phải trỏ đến file PDF');
      }

      // Kiểm tra tồn tại PDF (bỏ qua nếu gặp lỗi CORS)
      try {
        const response = await axios.head(pdfUrl, { timeout: 10000 });
        const contentType = response.headers['content-type'];
        
        if (!contentType || !contentType.includes('pdf')) {
          console.warn('⚠️ Content-Type không phải PDF, nhưng vẫn thử tiếp');
        }
      } catch (headError) {
        console.warn('⚠️ Không thể kiểm tra HEAD request, nhưng vẫn thử tiếp');
      }

      return true;
    } catch (error) {
      throw new Error(`URL PDF không hợp lệ: ${error.message}`);
    }
  }
}

module.exports = new PdfService();