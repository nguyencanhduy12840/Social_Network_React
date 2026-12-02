import { Chip, Stack } from "@mui/material";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import Loading from "./Loading";
import Button from "./Button";
import {
  useDeletePhotoMutation,
  useUploadPhotoMutation,
} from "@services/userApi";

const UserPhotoUploader = ({
  title,
  footNote,
  setImage,
  currentImgSrc,
  // isUploading = false,
  isCover = false,
}) => {
  const [uploadPhoto, { isLoading }] = useUploadPhotoMutation();
  const [deletePhoto, { isLoading: isDeleting }] = useDeletePhotoMutation();
  const onDrop = useCallback((acceptedFiles) => {
    // Do something with the files
    console.log({ acceptedFiles });
    const formData = new FormData();
    formData.append("isCover", isCover);
    formData.append("mediaFiles", acceptedFiles[0]);
    uploadPhoto(formData);
    // setImage(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxFiles: 1,
    accept: ".jpg,.jpeg,.png",
  });
  return (
    <div>
      <p className="mb-2 font-semibold">{title}</p>
      <div className="flex items-center gap-4">
        <img
          src={currentImgSrc ?? "https://placehold.co/100x100"}
          className="h-24 w-24 rounded object-contain"
        />
        <div>
          <div>
            <div
              {...getRootProps({
                className:
                  "border rounded py-4 px-6 text-center bg-slate-100 cursor-pointer h-20 flex items-center justify-center",
              })}
            >
              <input {...getInputProps()} />
              <Button variant="contained" size="small" isLoading={isLoading}>
                Upload new photo
              </Button>
            </div>
          </div>
          <Button
            size="small"
            onClick={() => deletePhoto(isCover)}
            isLoading={isDeleting}
          >
            Reset
          </Button>
          <p className="mt-2 text-sm text-dark-400">{footNote}</p>
        </div>
      </div>
    </div>
  );
};

export default UserPhotoUploader;
