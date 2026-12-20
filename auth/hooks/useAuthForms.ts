import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  completeSignUpCustomerSchema,
  completeSignUpProviderSchema,
  signInSchema,
  signUpSchema,
} from "@/auth/schema";
import {
  completeSignUpAsCustomer,
  completeSignUpAsProvider,
  signIn,
  signUp,
} from "@/auth/actions/actions";
import { uploadLogo, type UploadedLogo } from "../utils/uploadLogo";

/** With signUpAs the form opens on sign up with that role picked. */
export function useAuthForms(signUpAs?: "user" | "provider") {
  const [isSignUp, setIsSignUp] = useState(!!signUpAs);
  const [error, setError] = useState<string>();
  const [statusMessage, setStatusMessage] = useState("");
  const [providerFile, setProviderFile] = useState<File | undefined>();

  // Sign In form handling
  const handleSignIn = useForm<z.infer<typeof signInSchema>>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(signInSchema),
  });

  async function signInHandler(data: z.infer<typeof signInSchema>) {
    const error = await signIn(data);
    setError(error);
  }

  // Sign Up form handling
  const handleSignUp = useForm<z.infer<typeof signUpSchema>>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: signUpAs ?? "user",
    },
    resolver: zodResolver(signUpSchema),
  });

  async function signUpHandler(data: z.infer<typeof signUpSchema>) {
    const error = await signUp(data);
    setError(error);
  }

  const handleCompleteSignUpAsProvider = useForm<
    z.infer<typeof completeSignUpProviderSchema>
  >({
    defaultValues: {
      userId: "",
      businessName: "",
      serviceCategory: "",
      description: "",
      location: "",
    },
    resolver: zodResolver(completeSignUpProviderSchema),
  });

  const handleCompleteSignUpAsCustomer = useForm<
    z.infer<typeof completeSignUpCustomerSchema>
  >({
    defaultValues: { userId: "", interests: "", location: "" },
    resolver: zodResolver(completeSignUpCustomerSchema),
  });

  async function completeSignUpAsProviderHandler(
    data: z.infer<typeof completeSignUpProviderSchema>
  ) {
    if (!providerFile) {
      console.log("ERROR: No file selected");
      setError("Please select a business logo");
      return;
    }

    // Upload the file first
    const uploadResult = await uploadImageToS3(providerFile);
    if (!uploadResult) {
      console.log("Upload failed!");
      return;
    }
    console.log("Upload successful:", uploadResult);

    // Merge upload result with form data
    const mergedData: z.infer<typeof completeSignUpProviderSchema> = {
      ...data,
      logoId: uploadResult.logoId,
      logoUrl: uploadResult.logoUrl,
    };

    setStatusMessage("Completing registration...");
    const error = await completeSignUpAsProvider(mergedData);
    setError(error);
    setStatusMessage("");
  }

  async function completeSignUpAsCustomerHandler(
    data: z.infer<typeof completeSignUpCustomerSchema>
  ) {
    const error = await completeSignUpAsCustomer(data);
    setError(error);
  }

  // Upload image to S3
  async function uploadImageToS3(file: File): Promise<UploadedLogo | null> {
    setStatusMessage("Uploading logo...");
    const result = await uploadLogo(file);
    if ("error" in result) {
      setError(result.error);
      setStatusMessage("");
      return null;
    }
    return result;
  }

  const toggleMode = () => setIsSignUp(!isSignUp);

  return {
    // State
    isSignUp,
    setIsSignUp,
    error,
    setError,
    statusMessage,
    setStatusMessage,
    providerFile,
    setProviderFile,

    // Form instances
    handleSignIn,
    handleSignUp,
    handleCompleteSignUpAsProvider,
    handleCompleteSignUpAsCustomer,

    // Handlers
    signInHandler,
    signUpHandler,
    toggleMode,
    completeSignUpAsProviderHandler,
    completeSignUpAsCustomerHandler,
  };
}

export type AuthFormsReturn = ReturnType<typeof useAuthForms>;
