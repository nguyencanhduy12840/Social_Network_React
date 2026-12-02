import { socket } from "@context/SocketProvider";
import { Check, Close } from "@mui/icons-material";
import { Avatar } from "@mui/material";

import { useEffect } from "react";
import Button from "./Button";
import {
  useAcceptFriendRequestMutation,
  useGetPendingFriendRequestsQuery,
  useRejectFriendRequestMutation,
} from "@services/friendApi";
import UserAvatar from "./UserAvatar";

const FriendRequestItem = ({ id, fullname, userAvatarSrc }) => {
  const [acceptFriendRequest, { isLoading: isAccepting }] =
    useAcceptFriendRequestMutation();
  const [rejectFriendRequest, { isLoading: isRejecting }] =
    useRejectFriendRequestMutation();
  return (
    <div className="flex gap-2">
      <UserAvatar name={fullname} src={userAvatarSrc} />
      <div>
        <p className="font-bold">{fullname}</p>
        <div className="mt-2 space-x-1">
          <Button
            variant="contained"
            size="small"
            onClick={() => acceptFriendRequest(id)}
            icon={<Check className="mr-1" fontSize="small" />}
            isLoading={isAccepting}
          >
            Accept
          </Button>

          <Button
            variant="outlined"
            size="small"
            onClick={() => rejectFriendRequest(id)}
            icon={<Close className="mr-1" fontSize="small" />}
            isLoading={isRejecting}
          >
            Reject
          </Button>
        </div>
      </div>
    </div>
  );
};
const FriendRequests = () => {
  const { data: response, refetch } = useGetPendingFriendRequestsQuery();

  const friendRequests = response?.data?.friendRequests ?? [];

  useEffect(() => {
    const handleFriendRequest = (notification) => {
      console.log("Friend request received:", notification);
      if (notification?.eventType === "FRIEND_REQUEST_RECEIVED") {
        refetch();
      }
    };
    socket.on("FRIEND_REQUEST_RECEIVED", handleFriendRequest);
    return () => {
      socket.off("FRIEND_REQUEST_RECEIVED", handleFriendRequest);
    };
  }, [refetch]);
  return (
    <div className="card">
      <p className="mb-4 font-bold">Friend Requests</p>
      <div className="space-y-4">
        {friendRequests.slice(0, 3).map((request) => (
          <FriendRequestItem
            key={request.id}
            id={request.senderInformation.id}
            fullname={`${request.senderInformation.firstname} ${request.senderInformation.lastname}`}
            userAvatarSrc={request.senderInformation.avatar}
          />
        ))}
      </div>
    </div>
  );
};
export default FriendRequests;
