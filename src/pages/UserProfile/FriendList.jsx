import Loading from "@components/Loading";
import UserCard from "@components/UserCard";
import { useGetFriendsByUserIdQuery } from "@services/friendApi";
import { useParams } from "react-router-dom";

const FriendList = () => {
  const { userId } = useParams();
  const { data, isFetching } = useGetFriendsByUserIdQuery({
    userId,
    page: 1,
    size: 10,
  });
  console.log("friend list data", data);
  if (isFetching) {
    return <Loading />;
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {(data?.friends || []).map((user) => (
        <UserCard
          key={user.id}
          id={user.id}
          fullName={
            [user.firstname, user.lastname].filter(Boolean).join(" ") ||
            user.username
          }
          avatarImage={user.avatar}
          isShowActionButtons={false}
        />
      ))}
    </div>
  );
};

export default FriendList;
