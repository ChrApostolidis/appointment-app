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

type AppointmentAutoCancelledProps = {
  name: string;
  businessName: string;
  startAt: string;
  serviceCategory: string;
  endAt: string;
  serviceName?: string;
  /** Why it was cancelled, as the rest of the opening sentence. Defaults to the unconfirmed-booking reason. */
  reason?: string;
  /** Shown as an extra row when the email goes to the provider. */
  customerName?: string;
};

const c = {
  primary: "#0891b2",
  primaryMuted: "#e3f6fa",
  background: "#f3f5f8",
  surface: "#ffffff",
  sunken: "#f0f3f6",
  border: "#d6dde5",
  foreground: "#0f172a",
  muted: "#5b6b7f",
  warning: "#d97706",
  danger: "#dc2626",
};
const font =
  "Rubik, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const formatTime = (d: string) =>
  new Date(d).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

export default function AppointmentAutoCancelled({
  name,
  businessName,
  startAt,
  endAt,
  serviceCategory,
  serviceName,
  reason = "unfortunately your appointment was automatically cancelled because the provider did not confirm it before the scheduled time",
  customerName,
}: AppointmentAutoCancelledProps) {
  const row = { margin: "0 0 8px", fontSize: "15px", color: c.foreground };
  const label = { color: c.muted };
  return (
    <Html lang="en">
      <Head />
      <Preview>Your appointment with {businessName} was cancelled</Preview>
      <Body
        style={{ backgroundColor: c.background, margin: 0, fontFamily: font }}
      >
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
              Appointment cancelled
            </Heading>

            <Text style={{ margin: "0 0 16px", fontSize: "15px", lineHeight: "24px", color: c.muted }}>
              Hi {name}, {reason}. Here are the details of the cancelled appointment:
            </Text>

            <Text
              style={{
                margin: "0 0 20px",
                padding: "10px 14px",
                fontSize: "14px",
                fontWeight: 600,
                color: c.danger,
                border: `1px solid ${c.danger}`,
                borderRadius: "8px",
              }}
            >
              Status: Cancelled
            </Text>

            <Section
              style={{
                backgroundColor: c.sunken,
                border: `1px solid ${c.border}`,
                borderRadius: "8px",
                padding: "16px 20px",
                marginBottom: "24px",
              }}
            >
              {customerName && (
                <Text style={row}>
                  <span style={label}>Customer: </span>
                  <strong>{customerName}</strong>
                </Text>
              )}
              <Text style={row}>
                <span style={label}>Company Name: </span>
                <strong>{businessName}</strong>
              </Text>
              <Text style={row}>
                <span style={label}>Service: </span>
                <strong>{serviceCategory}</strong>
              </Text>
              {serviceName && (
                <Text style={row}>
                  <span style={label}>Booked Service: </span>
                  <strong>{serviceName}</strong>
                </Text>
              )}
              <Text style={row}>
                <span style={label}>Date: </span>
                <strong>{new Date(startAt).toLocaleDateString()}</strong>
              </Text>
              <Text style={{ ...row, margin: 0 }}>
                <span style={label}>Time: </span>
                <strong>
                  {formatTime(startAt)}–{formatTime(endAt)}
                </strong>
              </Text>
            </Section>

            <Text style={{ margin: 0, fontSize: "14px", lineHeight: "22px", color: c.muted }}>
              You can book a new appointment with this provider or another
              provider from your dashboard.
            </Text>

            <Text style={{ margin: "16px 0 0", fontSize: "14px", lineHeight: "22px", color: c.muted }}>
              We apologise for the inconvenience.
              <br />
              The AppointMe Team
            </Text>
          </Section>

          <Text style={{ textAlign: "center", fontSize: "12px", color: c.muted, margin: "24px 0 0" }}>
            © {new Date().getFullYear()} AppointMe. All rights reserved.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

AppointmentAutoCancelled.PreviewProps = {
  name: "Alex",
  businessName: "Sunrise Dental",
  serviceCategory: "Dentist",
  serviceName: "Teeth cleaning",
  startAt: "2026-12-20T10:00:00",
  endAt: "2026-12-20T11:00:00",
} satisfies AppointmentAutoCancelledProps;
