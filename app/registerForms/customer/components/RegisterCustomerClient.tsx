"use client";
import { useAuthForms } from "@/auth/hooks/useAuthForms";
import { Alert, Field, Spinner } from "@/app/components/ui/extra";
import { Button, Input, Textarea } from "@/app/components/ui/ui";

export default function RegisterCustomerClient() {
  const {
    completeSignUpAsCustomerHandler,
    error,
    handleCompleteSignUpAsCustomer,
  } = useAuthForms();
  const { register, formState } = handleCompleteSignUpAsCustomer;

  return (
    <div className="space-y-4 border-t border-border pt-6">
      <form
        onSubmit={handleCompleteSignUpAsCustomer.handleSubmit(
          completeSignUpAsCustomerHandler
        )}
        className="space-y-4"
      >
        <h2 className="text-sm font-medium text-foreground">About you</h2>

        {error && (
          <div role="alert">
            <Alert variant="danger">{error}</Alert>
          </div>
        )}

        <Field
          label="Interests"
          help="Up to 250 characters."
          error={formState.errors.interests?.message}
          htmlFor="interests"
        >
          <Textarea
            id="interests"
            {...register("interests")}
            rows={4}
            maxLength={250}
            autoComplete="off"
            placeholder="Describe your interests..."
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
          disabled={formState.isSubmitting}
        >
          {formState.isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size={16} />
              Registering...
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
