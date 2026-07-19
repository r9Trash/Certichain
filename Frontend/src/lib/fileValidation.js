const allowedMimeTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];

export const validateUploadedFile = (file) => {
    if (!file) {
        return { isValid: false, error: 'Please select a file to upload.' };
    }

    const fileName = (file.name || '').toLowerCase();
    const fileType = (file.type || '').toLowerCase();
    const hasAllowedExtension = allowedExtensions.some((ext) => fileName.endsWith(ext));
    const hasAllowedMimeType = allowedMimeTypes.includes(fileType);

    if (!hasAllowedExtension && !hasAllowedMimeType) {
        return {
            isValid: false,
            error: 'Invalid file format. Please upload a PDF or image file.'
        };
    }

    return { isValid: true };
};
