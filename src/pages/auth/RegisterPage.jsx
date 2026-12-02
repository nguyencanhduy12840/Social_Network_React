import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "@mui/material";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import * as yup from "yup";
import FormField from "@components/FormField";
import TextInput from "@components/FormInputs/TextInput";
import { openSnackbar } from "@redux/slices/snackbarSlice";
import { useRegisterMutation } from "@services/rootApi";

const schema = yup.object({
  fullName: yup.string().trim().required("Full name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
});

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { fullName: "", email: "", password: "" },
    resolver: yupResolver(schema),
  });

  const onSubmit = async (values) => {
    try {
      await register(values).unwrap();
      dispatch(
        openSnackbar({
          message: "Account created. Continue with Keycloak login.",
          type: "success",
        }),
      );
      navigate("/login");
    } catch (error) {
      dispatch(
        openSnackbar({
          message: error?.data?.message || "Unable to create account",
          type: "error",
        }),
      );
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <h1 className="text-center text-2xl font-bold text-dark-100">
        Create account
      </h1>
      <FormField
        control={control}
        label="Full name"
        name="fullName"
        error={errors.fullName}
        Component={TextInput}
      />
      <FormField
        control={control}
        label="Email"
        name="email"
        type="email"
        error={errors.email}
        Component={TextInput}
      />
      <FormField
        control={control}
        label="Password"
        name="password"
        type="password"
        error={errors.password}
        Component={TextInput}
      />
      <Button type="submit" variant="contained" disabled={isLoading}>
        {isLoading ? "Creating..." : "Create account"}
      </Button>
      <p className="text-center text-sm">
        Already have an account? <Link to="/login">Sign in with Keycloak</Link>
      </p>
    </form>
  );
};

export default RegisterPage;
