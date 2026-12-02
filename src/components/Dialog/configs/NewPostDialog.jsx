import { ImageUploader } from "@components/PostCreation";
import UserAvatar from "@components/UserAvatar";
import {
  Avatar,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  TextareaAutosize,
} from "@mui/material";
import { closeDialog } from "@redux/slices/dialogSlice";
import { openSnackbar } from "@redux/slices/snackbarSlice";
import { useCreatePostMutation } from "@services/postApi";

import { useState } from "react";
import { useDispatch } from "react-redux";

const NewPostDialog = ({ userInfo }) => {
  const [createNewPost, { isLoading }] = useCreatePostMutation();
  const dispatch = useDispatch();
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const handleCreateNewPost = async () => {
    try {
      const formData = new FormData();
      formData.append("content", content);
      if (image) {
        formData.append("mediaFiles", image);
      }
      await createNewPost(formData).unwrap();
      dispatch(closeDialog());
      dispatch(openSnackbar({ message: "Post created successfully!" }));
    } catch (error) {
      dispatch(openSnackbar({ type: "error", message: error?.data?.message }));
    }
  };
  const isValid = !!(content || image);
  return (
    <div>
      <DialogContent>
        <div className="flex items-center gap-2">
          <UserAvatar isMyAvatar={true} className="!h-8 !w-8" />
          <p className="font-bold">{userInfo.fullName}</p>
        </div>
        <TextareaAutosize
          minRows={3}
          placeholder="What's on your mind?"
          className="mt-4 w-full p-2"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <ImageUploader image={image} setImage={setImage} />
      </DialogContent>
      <DialogActions className="!px-6 !pb-5 !pt-0">
        <Button
          fullWidth
          disabled={!isValid}
          variant="contained"
          onClick={handleCreateNewPost}
        >
          {isLoading && <CircularProgress size="16px" className="mr-1" />}
          Post
        </Button>
      </DialogActions>
    </div>
  );
};
export default NewPostDialog;
