import FormField from "./FormField";
import Button from "./Button";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import TextInput from "./FormInputs/TextInput";
import TextAreaInput from "./FormInputs/TextAreaInput";
import { useUpdateUserProfileMutation } from "@services/userApi";
import { useUserInfo } from "@hooks/index";
import { openSnackbar } from "@redux/slices/snackbarSlice";
import { useDispatch } from "react-redux";

const UpdateUserInfoForm = () => {
  const [updateUserProfile, { isLoading }] = useUpdateUserProfileMutation();
  const { data: userData } = useUserInfo();
  const dispatch = useDispatch();
  const schema = yup.object({
    bio: yup.string(),
    firstname: yup.string().trim().required("First name is required"),
    lastname: yup.string().trim().required("Last name is required"),
  });
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      bio: userData?.bio,
      firstname: userData?.firstName,
      lastname: userData?.lastName,
    },
    resolver: yupResolver(schema),
  });
  const formSubmit = async (formValue) => {
    try {
      await updateUserProfile(formValue).unwrap();
      reset(formValue);
      dispatch(
        openSnackbar({
          message: "Profile updated successfully",
          type: "success",
        }),
      );
    } catch (error) {
      dispatch(
        openSnackbar({
          message: "Unable to update profile",
          type: "error",
        }),
      );
    }
  };
  return (
    <form onSubmit={handleSubmit(formSubmit)}>
      <div className="flex flex-col gap-4">
        <FormField
          control={control}
          label="First Name"
          name="firstname"
          error={errors.firstname}
          Component={TextInput}
        />
        <FormField
          control={control}
          label="Last Name"
          name="lastname"
          error={errors.lastname}
          Component={TextInput}
        />
        <FormField
          control={control}
          label="About"
          name="bio"
          type="textarea"
          error={errors.bio}
          Component={TextAreaInput}
        />
      </div>

      <Button
        variant="contained"
        isLoading={isLoading}
        inputProps={{ disabled: !isDirty, type: "submit" }}
        className="!mt-4"
      >
        Save Changes
      </Button>
    </form>
  );
};

export default UpdateUserInfoForm;
