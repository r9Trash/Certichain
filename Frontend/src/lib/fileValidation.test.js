import { validateUploadedFile } from './fileValidation';

describe('validateUploadedFile', () => {
    it('accepts PDF and image files', () => {
        expect(validateUploadedFile({ name: 'certificate.pdf', type: 'application/pdf' })).toEqual({ isValid: true });
        expect(validateUploadedFile({ name: 'photo.png', type: 'image/png' })).toEqual({ isValid: true });
    });

    it('rejects unsupported file formats with a helpful message', () => {
        const result = validateUploadedFile({ name: 'document.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

        expect(result.isValid).toBe(false);
        expect(result.error).toBe('Invalid file format. Please upload a PDF or image file.');
    });
});
