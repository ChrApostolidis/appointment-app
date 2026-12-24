import * as React from "react";
import { Section, Text } from "@react-email/components";
import { c, EmailFrame } from "./EmailFrame";

const p = { margin: "0 0 16px", fontSize: "15px", lineHeight: "24px", color: c.muted };
const small = { margin: "16px 0 0", fontSize: "14px", lineHeight: "22px", color: c.muted };

export default function Welcome({
  firstName,
  role,
}: {
  firstName: string;
  role: "provider" | "user";
}) {
  if (role === "provider") {
    return (
      <EmailFrame
        preview={`Welcome aboard, ${firstName}! Set your working hours to get started`}
        heading={`Welcome, ${firstName}!`}
      >
        <Text style={p}>
          We’re excited to have you join our network of providers. Your account
          has been successfully created and is almost ready to go.
        </Text>

        <Text style={p}>
          <strong style={{ color: c.foreground }}>
            Don’t forget to set up your working hours.
          </strong>{" "}
          Clients can only see and book you once your availability is
          configured.
        </Text>

        <Section
          style={{
            backgroundColor: c.primaryMuted,
            borderRadius: "8px",
            padding: "16px 20px",
          }}
        >
          <Text style={{ margin: "0 0 6px", fontSize: "15px", color: c.foreground }}>
            1. Set your working hours
          </Text>
          <Text style={{ margin: "0 0 6px", fontSize: "15px", color: c.foreground }}>
            2. Add the services you offer
          </Text>
          <Text style={{ margin: 0, fontSize: "15px", color: c.foreground }}>
            3. Start receiving requests
          </Text>
        </Section>

        <Text style={small}>
          If you have any questions or need help getting started, just reply to
          this email. Our team is here for you.
        </Text>

        <Text style={small}>
          Best regards,
          <br />
          The AppointMe Team
        </Text>
      </EmailFrame>
    );
  }

  if (role === "user") {
    return (
      <EmailFrame preview={`Welcome to AppointMe, ${firstName}`} heading={`Welcome, ${firstName}!`}>
        <Text style={{ ...p, margin: 0 }}>
          We’re excited to have you on board. Your account is ready and waiting.
        </Text>
      </EmailFrame>
    );
  }

  return (
    <EmailFrame preview="Welcome!" heading="Welcome!">
      <Text style={{ ...p, margin: 0 }}>Welcome to AppointMe!</Text>
    </EmailFrame>
  );
}

Welcome.PreviewProps = {
  firstName: "Alex",
  role: "provider",
} satisfies React.ComponentProps<typeof Welcome>;
