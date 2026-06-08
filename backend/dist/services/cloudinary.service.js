"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadToCloudinary = void 0;
const uploadToCloudinary = async (base64Image) => {
    try {
        const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET || 'printstyle_presets';
        if (!cloudName) {
            console.log('[Cloudinary Service] CLOUDINARY_CLOUD_NAME is not set. Falling back to local data URL.');
            return base64Image;
        }
        // Direct REST API upload to Cloudinary (uses Node's native fetch API)
        const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
        // Check if the input is a base64 Data URL
        const fileData = base64Image.startsWith('data:') ? base64Image : `data:image/png;base64,${base64Image}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                file: fileData,
                upload_preset: uploadPreset,
            }),
        });
        if (response.ok) {
            const data = await response.json();
            if (data?.secure_url) {
                console.log('[Cloudinary Service] Uploaded successfully:', data.secure_url);
                return data.secure_url;
            }
        }
        return base64Image;
    }
    catch (error) {
        console.error('[Cloudinary Service] Upload failed, falling back to local data URL:', error);
        return base64Image;
    }
};
exports.uploadToCloudinary = uploadToCloudinary;
