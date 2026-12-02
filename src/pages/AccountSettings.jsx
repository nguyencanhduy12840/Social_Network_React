import UpdateUserInfoForm from "@components/UpdateUserInfoForm";
import UserPhotoUploader from "@components/UserPhotoUploader";
import { useUserInfo } from "@hooks/index";

const AccountSettings = () => {
  const { data } = useUserInfo();
  console.log("user info data", data);
  return (
    <div className="container flex-col">
      <p className="text-xl font-bold">Search</p>
      <div className="card p-0">
        <p className="border-b border-dark-300 p-6 text-lg font-semibold">
          Profile Details
        </p>
        <div className="border-b border-dark-300 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UserPhotoUploader
              title="Avatar"
              footNote="Allowed JPEG or PNG"
              currentImgSrc={data?.avatar}
            />

            <UserPhotoUploader
              title="Cover Image"
              footNote="Allowed JPEG or PNG"
              currentImgSrc={data?.address}
              isCover={true}
            />
          </div>
        </div>
        <div className="p-6">
          <UpdateUserInfoForm />
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
