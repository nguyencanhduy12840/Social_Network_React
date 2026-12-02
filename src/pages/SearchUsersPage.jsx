import UserCard from "@components/UserCard";
import Loading from "@components/Loading";
import { useSearchUsersQuery } from "@services/rootApi";
import { useLocation } from "react-router-dom";

const SearchUsersPage = () => {
  const location = useLocation();
  const searchQuery = location?.state?.searchTerm?.trim() || "";
  const { data, isFetching, isError } = useSearchUsersQuery(
    { page: 0, size: 10, searchQuery },
    { skip: !searchQuery },
  );

  return (
    <div className="container flex-col">
      <p className="text-xl font-bold">Search</p>
      {isFetching && <Loading />}
      {isError && (
        <p className="text-error-main text-center">Unable to search users.</p>
      )}
      {!isFetching && !isError && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(data?.users || []).map((user) => (
            <UserCard
              key={user.id}
              id={user.id}
              fullName={
                [user.firstname, user.lastname].filter(Boolean).join(" ") ||
                user.username
              }
              avatarImage={user.avatar}
              isFriend={user.isFriend}
              requestSent={user.requestSent}
              requestReceived={user.requestReceived}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchUsersPage;
