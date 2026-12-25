const cloudinary = require('../config/cloudinary');

const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'aquamart/fishes',
                resource_type: 'image'
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve({
                    public_id: result.public_id,
                    url: result.secure_url
                });
            }
        );

        stream.end(fileBuffer);
    });
};

module.exports = uploadToCloudinary;