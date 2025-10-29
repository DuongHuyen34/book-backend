// controllers/pdfController.js
const pdfService = require('../services/pdfService');

const pdfController = {
  async convertPdf(req, res) {
    try {
      const { pdfUrl } = req.body;

      // Validate input
      if (!pdfUrl) {
        return res.status(400).json({
          success: false,
          error: 'Thiếu URL PDF'
        });
      }

      // Validate PDF URL
      await pdfService.validatePdfUrl(pdfUrl);

      // Convert PDF to images
      const images = await pdfService.convertPdfToImages(pdfUrl);

      res.json({
        success: true,
        data: {
          images: images,
          totalPages: images.length,
          message: `Đã convert thành công ${images.length} trang`
        }
      });

    } catch (error) {
      console.error('❌ Controller error:', error);
      
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  async healthCheck(req, res) {
    res.json({
      success: true,
      message: 'PDF Service is running',
      timestamp: new Date().toISOString()
    });
  }
};

module.exports = pdfController;