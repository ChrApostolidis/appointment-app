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

export const c = {
  primary: "#0891b2",
  primaryMuted: "#e3f6fa",
  background: "#f3f5f8",
  surface: "#ffffff",
  sunken: "#f0f3f6",
  border: "#d6dde5",
  foreground: "#0f172a",
  muted: "#5b6b7f",
  info: "#0369a1",
  warning: "#d97706",
  danger: "#dc2626",
};
const font =
  "Rubik, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function EmailFrame({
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
