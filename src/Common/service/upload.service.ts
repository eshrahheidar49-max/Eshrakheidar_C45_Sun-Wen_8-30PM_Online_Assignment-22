import streamifier from "streamifier";
import cloudinary from "../../config/cloudinary.config";
import { UploadApiResponse } from "cloudinary";

export const uploadToCloudinary = (
    buffer: Buffer,
    folder: string
): Promise<UploadApiResponse> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder }, // بتتحط الصور في فولدر منظم جوه Cloudinary
            (error, result) => {
                if (error || !result) return reject(error);
                resolve(result);
            }
        );

        // بنحول الـ Buffer لـ stream ونضخه في الـ upload stream
        streamifier.createReadStream(buffer).pipe(uploadStream);
    });
};

export const deleteMultipleFromCloudinary = async (publicIds: string[]) => {
    if (!publicIds.length) return;
    return Promise.all(publicIds.map((id) => cloudinary.uploader.destroy(id)));
};

// دالة للرفع المتعدد
export const uploadMultipleToCloudinary = async (
    files: Express.Multer.File[],
    folder: string
) => {
    const uploadPromises = files.map((file) =>
        uploadToCloudinary(file.buffer, folder)
    );
    return Promise.all(uploadPromises); // بيرفع كله بالتوازي مش واحد ورا التاني
};