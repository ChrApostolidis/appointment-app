import * as React from "react";
import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Heading,
  Text,
} from "@react-email/components";

const c = {
  primary: "#0891b2",
  primaryMuted: "#e3f6fa",
  background: "#f3f5f8",
  surface: "#ffffff",
  sunken: "#f0f3f6",
  border: "#d6dde5",
  foreground: "#0f172a",
  muted: "#5b6b7f",
};
const font =
  "Rubik, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const p = { margin: "0 0 16px", fontSize: "15px", lineHeight: "24px", color: c.muted };
const small = { margin: "16px 0 0", fontSize: "14px", lineHeight: "22px", color: c.muted };

function Layout({
  preview,
  heading,
  children,
}: {
  preview: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: c.background, margin: 0, fontFamily: font }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", padding: "32px 16px" }}>
          <Section style={{ textAlign: "center", marginBottom: "24px" }}>
            <Text
              style={{
                margin: 0,
                fontSize: "28px",
                fontWeight: 700,
                color: c.foreground,
                fontFamily: font,
              }}
            >
              appoint<span style={{ color: c.primary }}>me</span>
            </Text>
          </Section>

          <Section
            style={{
              backgroundColor: c.surface,
              border: `1px solid ${c.border}`,
              borderRadius: "12px",
              padding: "32px",
            }}
          >
            <Heading
              as="h1"
              style={{ margin: "0 0 12px", fontSize: "22px", fontWeight: 600, color: c.foreground }}
            >
              {heading}
            </Heading>
            {children}
          </Section>

          <Text style={{ textAlign: "center", fontSize: "12px", color: c.muted, margin: "24px 0 0" }}>
            © {new Date().getFullYear()} AppointMe. All rights reserved.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default function Welcome({
  firstName,
  role,
}: {
  firstName: string;
  role: "provider" | "user";
}) {
  if (role === "provider") {
    return (
      <Layout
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
      </Layout>
    );
  }

  if (role === "user") {
    return (
      <Layout preview={`Welcome to AppointMe, ${firstName}`} heading={`Welcome, ${firstName}!`}>
        <Text style={{ ...p, margin: 0 }}>
          We’re excited to have you on board. Your account is ready and waiting.
        </Text>
      </Layout>
    );
  }

  return (
    <Layout preview="Welcome!" heading="Welcome!">
      <Text style={{ ...p, margin: 0 }}>Welcome to AppointMe!</Text>
    </Layout>
  );
}

Welcome.PreviewProps = {
  firstName: "Alex",
  role: "provider",
} satisfies React.ComponentProps<typeof Welcome>;
