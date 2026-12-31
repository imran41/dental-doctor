// ============================================================
// Gallery.gs — Image management (URL-based; Drive upload in Phase 4)
// ============================================================

var Gallery = {

  getAll: function() {
    const rows = getAllRows('Gallery')
      .sort((a, b) => parseInt(a.display_order || '0') - parseInt(b.display_order || '0'));
    return { images: rows };
  },

  addImage: function(token, body) {
    requireAdmin(token);

    if (!body.image_url) throw new Error('image_url is required.');
    const imageId = generateId('IMG');
    const now     = new Date().toISOString();
    const order   = getAllRows('Gallery').length + 1;

    appendRow('Gallery', {
      image_id:          imageId,
      image_url:         sanitizeString(body.image_url),
      image_title:       sanitizeString(body.image_title || ''),
      image_description: sanitizeString(body.image_description || ''),
      display_order:     String(order),
      is_active:         'true',
      uploaded_at:       now,
    });

    return { imageId, message: 'Image added.' };
  },

  deleteImage: function(token, imageId) {
    requireAdmin(token);
    const deleted = deleteRowWhere('Gallery', 'image_id', imageId);
    if (!deleted) throw new Error('Image not found: ' + imageId);
    return { message: 'Image deleted.' };
  },

  updateOrder: function(token, images) {
    requireAdmin(token);
    images.forEach((img, idx) => {
      updateRowWhere('Gallery', 'image_id', img.image_id, {
        display_order: String(idx + 1),
        is_active:     img.is_active || 'true',
        image_title:   sanitizeString(img.image_title || ''),
      });
    });
    return { message: 'Order updated.' };
  },
};
