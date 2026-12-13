"use client";
import { FaBuilding, FaFileAlt } from "react-icons/fa";
import { Tag } from "lucide-react";
import { Controller } from "react-hook-form";
import { Dropdown } from "@/app/components/ui/Menu";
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
    <div className="p-8 space-y-6">
      <form
        onSubmit={handleCompleteSignUpAsProvider.handleSubmit(
          completeSignUpAsProviderHandler
        )}
      >
        <div className="space-y-4">
          {error && <p className="text-red-500 mb-4">{error}</p>}

          <h2 className="text-lg font-semibold text-slate-200">
            Business Details
          </h2>

          <div>
            <UploadFeature
              onFileSelect={handleFileSelect}
              file={providerFile}
              fileUrl={fileUrl}
              onRemove={handleFileRemove}
              disabled={handleCompleteSignUpAsProvider.formState.isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Business Name <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FaBuilding className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                {...handleCompleteSignUpAsProvider.register("businessName")}
                placeholder="Enter your business name"
                className="w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
            {handleCompleteSignUpAsProvider.formState.errors.businessName && (
              <p className="text-red-500 text-sm">
                {
                  handleCompleteSignUpAsProvider.formState.errors.businessName
                    .message
                }
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Service Category <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Controller
                name="serviceCategory"
                control={handleCompleteSignUpAsProvider.control}
                render={({ field }) => (
                  <Dropdown
                    value={field.value || null}
                    onChange={field.onChange}
                    options={categories.map((c) => ({ value: c.name, label: c.name }))}
                    placeholder="Select a category"
                    invalid={!!handleCompleteSignUpAsProvider.formState.errors.serviceCategory}
                    fullWidth
                    size="md"
                    icon={Tag}
                    searchable
                  />
                )}
              />
            </div>
            {handleCompleteSignUpAsProvider.formState.errors
              .serviceCategory && (
              <p className="text-red-500 text-sm">
                {
                  handleCompleteSignUpAsProvider.formState.errors
                    .serviceCategory.message
                }
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Business Description <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <FaFileAlt className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <textarea
                {...handleCompleteSignUpAsProvider.register("description")}
                rows={4}
                maxLength={250}
                placeholder="Describe your business and services..."
                className="w-full pl-11 pr-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              />
              {handleCompleteSignUpAsProvider.formState.errors.description && (
                <p className="text-red-500 text-sm">
                  {
                    handleCompleteSignUpAsProvider.formState.errors.description
                      .message
                  }
                </p>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Minimum 250 characters
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={
            handleCompleteSignUpAsProvider.formState.isSubmitting ||
            !providerFile
          }
          className="cursor-pointer w-full bg-linear-to-br from-sky-500 via-cyan-400 to-blue-500 text-white font-semibold py-3 px-6 rounded-lg hover:from-blue-500 hover:to-sky-500 transition-all duration-200 shadow-lg shadow-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/50 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {handleCompleteSignUpAsProvider.formState.isSubmitting
            ? statusMessage || "Processing..."
            : "Complete Registration"}
        </button>
      </form>
      <p className="text-center text-sm text-slate-400">
        By completing registration, you agree to our Terms of Service and
        Privacy Policy
      </p>
    </div>
  );
}
