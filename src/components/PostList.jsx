import Post from "./Post";
import Loading from "./Loading";
import { useLazyLoadPosts, useUserInfo } from "@hooks/index";
import {
  useCreateCommentMutation,
  useLikePostMutation,
  useUnlikePostMutation,
} from "@services/postApi";
const PostList = ({ userId }) => {
  const { isFetching, posts } = useLazyLoadPosts({ userId });
  const [likePost] = useLikePostMutation();
  const [unlikePost] = useUnlikePostMutation();
  const userInfo = useUserInfo();
  const [createComment] = useCreateCommentMutation();
  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => (
        <Post
          key={post.id}
          id={post.id}
          post={post}
          authorId={post.authorInfo?.authorId}
          fullname={
            post.authorInfo?.firstname
              ? `${post.authorInfo.firstname} ${post.authorInfo.lastname}`
              : post.authorInfo?.username || "Unknown User"
          }
          createdAt={post.createdAt}
          content={post.content}
          image={post.media?.[0]}
          avatarImage={post.authorInfo?.avatar}
          likes={post.likes}
          isLiked={(post.likes || []).some(
            (like) => like.authorInfo?.authorId === userInfo?.data?.id,
          )}
          comments={post.comments}
          onLike={async (postId) => {
            if (
              (post.likes || []).some(
                (like) => like.authorInfo?.authorId === userInfo?.data?.id,
              )
            ) {
              await unlikePost(postId).unwrap();
            } else {
              await likePost(postId).unwrap();
            }
          }}
          onComment={async ({ comment, postId }) => {
            await createComment({ postId, comment });
          }}
        />
      ))}
      {isFetching && <Loading />}
    </div>
  );
};
export default PostList;
