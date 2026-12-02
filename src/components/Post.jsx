import { useUserInfo } from "@hooks/index";
import { Comment, Send, ThumbUp } from "@mui/icons-material";
import { Avatar, Button, IconButton, TextField } from "@mui/material";
import classNames from "classnames";
import dayjs from "dayjs";
import { useState } from "react";
import { Link } from "react-router-dom";
import UserAvatar from "./UserAvatar";
import TimeAgo from "./TimeAgo";

const Post = ({
  id,
  fullname,
  authorId,
  createdAt,
  content,
  avatarImage,
  image,
  likes = [],
  comments = [],
  isLiked = false,
  onLike = () => {},
  onComment = () => {},
}) => {
  const safeLikes = likes || [];
  const safeComments = comments || [];
  const userInfo = useUserInfo();
  const [isCommentBoxOpen, setIsCommentBoxOpen] = useState(false);
  const [comment, setComment] = useState("");

  return (
    <div className="card">
      <div className="mb-3 flex gap-3">
        <Link to={`/users/${authorId}`}>
          <UserAvatar name={fullname} src={avatarImage} />
        </Link>
        <div>
          <Link to={`/users/${authorId}`}>
            <p className="font-bold">{fullname}</p>
          </Link>
          <div className="text-sm text-dark-400">
            <TimeAgo date={createdAt} />
          </div>
        </div>
      </div>

      <p className="mb-1">{content}</p>
      {image && <img src={image} />}
      <div className="my-2 flex justify-between">
        <div className="flex gap-1 text-sm">
          <ThumbUp fontSize="small" className="text-primary-main" />
          <p>{safeLikes.length}</p>
        </div>
        <div className="text-sm">
          <p>{safeComments.length} comments</p>
        </div>
      </div>
      <div className="flex border-b border-t border-dark-300 py-1 text-sm">
        <Button
          size="small"
          className={classNames("flex-1", {
            "text-primary-main": isLiked,
            "!text-dark-100": !isLiked,
          })}
          onClick={() => onLike(id)}
        >
          <ThumbUp
            fontSize="small"
            className={classNames("mr-1", { "text-primary-main": isLiked })}
          />{" "}
          Like
        </Button>
        <Button
          size="small"
          className="flex-1 !text-dark-100"
          onClick={() => setIsCommentBoxOpen(!isCommentBoxOpen)}
        >
          <Comment fontSize="small" className="mr-1" /> Comment
        </Button>
      </div>
      {isCommentBoxOpen && (
        <>
          <div className="max-h-48 overflow-y-auto py-2">
            {[...comments].reverse().map((comment) => (
              <div key={comment.id} className="flex gap-2 px-4 py-2">
                <UserAvatar
                  name={`${comment.authorInfo?.firstName} ${comment.authorInfo?.lastName}`}
                  src={comment.authorInfo?.avatar}
                  className="!h-6 !w-6"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-bold">
                      {comment.authorInfo?.firstName}{" "}
                      {comment.authorInfo?.lastName}
                    </p>
                    <p className="text-xs text-dark-400">
                      <TimeAgo date={comment.createdAt} />
                    </p>
                  </div>
                  <p>{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="card flex gap-2">
            <UserAvatar isMyAvatar={true} className="!h-6 !w-6" />

            <TextField
              className="flex-1"
              size="small"
              placeholder="Comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <IconButton
              onClick={() => {
                onComment({ comment, postId: id });
                setComment("");
                // setIsCommentBoxOpen(false);
              }}
              disabled={!comment}
            >
              <Send className="text-primary-main" />
            </IconButton>
          </div>
        </>
      )}
    </div>
  );
};

export default Post;
