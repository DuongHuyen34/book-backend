// utils/pdfToImageConverter.js
const { fromPath } = require('pdf2pic');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function convertPDFToImages(pdfPath) {
  try {
    console.log('🖼️ Đang convert PDF thành images...');

    const options = {
      density: 150,           // chất lượng ảnh
      saveFilename: "page",   // tên file
      savePath: path.dirname(pdfPath), // thư mục lưu
      format: "jpeg",         // định dạng
      width: 800,             // chiều rộng
      height: 1050            // chiều cao
    };

    const convert = fromPath(pdfPath, options);
    const pages = await convert.bulk(-1, { responseType: "image" }); // Convert tất cả pages

    // Optimize images và convert sang base64
    const images = [];
    
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      
      // Optimize image với sharp
      const optimizedBuffer = await sharp(page.path)
        .jpeg({ 
          quality: 80,
          progressive: true 
        })
        .toBuffer();

      // Convert sang base64
      const base64Image = `data:image/jpeg;base64,${optimizedBuffer.toString('base64')}`;
      
      images.push({
        id: i + 1,
        url: base64Image,
        pageNumber: i + 1
      });

      // Xóa file temp
      if (fs.existsSync(page.path)) {
        fs.unlinkSync(page.path);
      }
    }

    console.log(`✅ Đã convert ${images.length} trang`);
    return images;

  } catch (error) {
    console.error('❌ Lỗi convert PDF to images:', error);
    throw new Error(`Không thể convert PDF: ${error.message}`);
  }
}

module.exports = { convertPDFToImages };