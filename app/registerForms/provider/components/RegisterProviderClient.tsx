"use client";
import { Tag } from "lucide-react";
import { Controller } from "react-hook-form";
import { Dropdown } from "@/app/components/ui/Menu";
import { Alert, Field, Spinner } from "@/app/components/ui/extra";
import { Button, Input, Textarea } from "@/app/components/ui/ui";
import { categories } from "../../data";
import { useAuthForms } from "@/auth/hooks/useAuthForms";
import UploadFeature from "@/auth/components/UploadFeature";
import { useState } from "react";

export default function RegisterProviderClient() {
  const {
    completeSignUpAsProviderHandler,
    error,
    statusMessage,
    setError,
    handleCompleteSignUpAsProvider,
    providerFile,
    setProviderFile,
  } = useAuthForms();
  const [fileUrl, setFileUrl] = useState<string | undefined>();
  const { register, control, formState } = handleCompleteSignUpAsProvider;

  const handleFileSelect = (selectedFile: File) => {
    setProviderFile(selectedFile);
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFileUrl(URL.createObjectURL(selectedFile));
    // Clear error when file is selected
    if (error) setError(undefined);
  };

  const handleFileRemove = () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setProviderFile(undefined);
    setFileUrl(undefined);
  };

  return (
    <div className="space-y-4 border-t border-border pt-6">
      <form
        onSubmit={handleCompleteSignUpAsProvider.handleSubmit(
          completeSignUpAsProviderHandler
        )}
        className="space-y-4"
      >
        <h2 className="text-sm font-medium text-foreground">Business details</h2>

        {error && (
          <div role="alert">
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        <UploadFeature
          onFileSelect={handleFileSelect}
          file={providerFile}
          fileUrl={fileUrl}
          onRemove={handleFileRemove}
          disabled={formState.isSubmitting}
          busyLabel={formState.isSubmitting ? statusMessage || undefined : undefined}
        />

        <Field
          label="Business name"
          error={formState.errors.businessName?.message}
          htmlFor="businessName"
        >
          <Input
            id="businessName"
            type="text"
            autoComplete="organization"
            placeholder="Enter your business name"
            {...register("businessName")}
          />
        </Field>

        <Field
          label="Service category"
          error={formState.errors.serviceCategory?.message}
          htmlFor="serviceCategory"
        >
          <Controller
            name="serviceCategory"
            control={control}
            render={({ field }) => (
              <Dropdown
                id="serviceCategory"
                value={field.value || null}
                onChange={field.onChange}
                options={categories.map((c) => ({ value: c.name, label: c.name }))}
                placeholder="Select a category"
                invalid={!!formState.errors.serviceCategory}
                fullWidth
                size="md"
                icon={Tag}
                searchable
              />
            )}
          />
        </Field>

        <Field
          label="Business description"
          help="Up to 250 characters."
          error={formState.errors.description?.message}
          htmlFor="description"
        >
          <Textarea
            id="description"
            {...register("description")}
            rows={4}
            maxLength={250}
            autoComplete="off"
            placeholder="Describe your business and services..."
          />
        </Field>

        <Field
          label="Location"
          help="Your city, for example Thessaloniki, Greece."
          error={formState.errors.location?.message}
          htmlFor="location"
        >
          <Input
            id="location"
            type="text"
            autoComplete="address-level2"
            maxLength={100}
            placeholder="Enter your city"
            {...register("location")}
          />
        </Field>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={formState.isSubmitting || !providerFile}
        >
          {formState.isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size={16} />
              {statusMessage || "Processing..."}
            </span>
          ) : (
            "Complete registration"
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        By completing registration, you agree to our Terms of Service and
        Privacy Policy
      </p>
    </div>
  );
}
