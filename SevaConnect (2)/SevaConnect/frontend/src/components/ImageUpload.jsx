import { useRef, useState } from "react";
import { ImagePlus, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api.js";
import "./ImageUpload.css";

// Uploads a single image to POST /api/upload (multipart/form-data, field
// name "image") and reports the resulting Cloudinary URL back to the
// parent via onUploaded(url). Requires CLOUDINARY_* vars in backend/.env —
// see backend/.env.example.
const ImageUpload = ({ value, onUploaded, label = "Photo" }) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onUploaded(data.url);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Image upload failed. Is Cloudinary configured?"
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="image-upload">
      <label className="form-field__label-text">{label}</label>

      {value ? (
        <div className="image-upload__preview">
          <img src={value} alt="Uploaded preview" />
          <button
            type="button"
            className="image-upload__remove"
            onClick={() => onUploaded("")}
            aria-label="Remove image"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="image-upload__dropzone"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Loader2 size={18} className="image-upload__spin" /> Uploading...
            </>
          ) : (
            <>
              <ImagePlus size={18} /> Click to upload an image
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFile}
        hidden
      />
    </div>
  );
};

export default ImageUpload;
