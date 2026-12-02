import {
  Check,
  Close,
  MessageOutlined,
  PersonAdd,
  PersonRemove,
} from "@mui/icons-material";
import { CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";

import MyButton from "./Button";
import {
  useAcceptFriendRequestMutation,
  useRejectFriendRequestMutation,
  useSendFriendRequestMutation,
} from "@services/friendApi";
import UserAvatar from "./UserAvatar";
export function UserActionButtons({
  userId,
  isFriend,
  requestSent,
  requestReceived,
}) {
  const [sendFriendRequest, { isLoading: isAddingFriend }] =
    useSendFriendRequestMutation();
  const [acceptFriendRequest, { isLoading: isAccepting }] =
    useAcceptFriendRequestMutation();
  const [rejectFriendRequest, { isLoading: isRejecting }] =
    useRejectFriendRequestMutation();
  if (isFriend) {
    return (
      <div className="mt-2 space-x-1">
        <MyButton variant="outlined" size="small">
          <PersonRemove className="mr-1" fontSize="small" />
          Unfriend
        </MyButton>
        <MyButton
          variant="contained"
          size="small"
          inputProps={{ component: Link, to: `/messages/${userId}` }}
        >
          <MessageOutlined className="mr-1" fontSize="small" />
          Message
        </MyButton>
      </div>
    );
  }
  if (requestSent) {
    return (
      <MyButton variant="contained" size="small" disabled>
        <Check className="mr-1" fontSize="small" />
        Request Sent
      </MyButton>
    );
  }
  if (requestReceived) {
    return (
      <div className="mt-2 space-x-1">
        <MyButton
          variant="contained"
          size="small"
          onClick={() => acceptFriendRequest(userId)}
          icon={<Check className="mr-1" fontSize="small" />}
          isLoading={isAccepting}
        >
          Accept
        </MyButton>

        <MyButton
          variant="outlined"
          size="small"
          onClick={() => rejectFriendRequest(userId)}
          icon={<Close className="mr-1" fontSize="small" />}
          isLoading={isRejecting}
        >
          Reject
        </MyButton>
      </div>
    );
  }
  return (
    <MyButton
      variant="outlined"
      size="small"
      onClick={async () => {
        await sendFriendRequest(userId).unwrap();
      }}
      disabled={isAddingFriend}
    >
      {isAddingFriend ? (
        <CircularProgress className="mr-1 animate-spin" size="16px" />
      ) : (
        <PersonAdd className="mr-1" fontSize="small" />
      )}
      Add Friend
    </MyButton>
  );
}
const UserCard = ({
  id,
  isFriend,
  fullName = "",
  avatarImage,
  requestSent,
  requestReceived,
  isShowActionButtons = true,
}) => {
  return (
    <div className="card flex flex-col items-center">
      <UserAvatar
        name={fullName}
        src={avatarImage}
        className="mb-3 !h-12 !w-12"
      />
      <Link to={`/users/${id}`}>
        <p className="text-lg font-bold">{fullName}</p>
      </Link>
      <div className="mt-4">
        {isShowActionButtons && (
          <UserActionButtons
            userId={id}
            isFriend={isFriend}
            requestSent={requestSent}
            requestReceived={requestReceived}
          />
        )}
      </div>
    </div>
  );
};

export default UserCard;
