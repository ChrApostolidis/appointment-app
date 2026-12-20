import * as React from "react";
import { formatAppDate, formatAppTime } from "@/lib/appTime";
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

type AppointmentConfirmedProps = {
  name: string;
  businessName: string;
  startAt: string;
  serviceCategory: string;
  endAt: string;
  serviceName?: string;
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
  info: "#0369a1",
};
const font =
  "Rubik, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const formatTime = (d: string) => formatAppTime(d);

export default function AppointmentConfirmed({
  name,
  businessName,
  startAt,
  endAt,
  serviceCategory,
  serviceName,
}: AppointmentConfirmedProps) {
  const row = { margin: "0 0 8px", fontSize: "15px", color: c.foreground };
  const label = { color: c.muted };
  return (
    <Html lang="en">
      <Head />
      <Preview>Your booking with {businessName} is confirmed</Preview>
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
              Booking confirmed
            </Heading>

            <Text style={{ margin: "0 0 16px", fontSize: "15px", lineHeight: "24px", color: c.muted }}>
              Hi {name}, good news! {businessName} has confirmed your booking.
              Here are the details:
            </Text>

            <Text
              style={{
                margin: "0 0 20px",
                padding: "10px 14px",
                fontSize: "14px",
                fontWeight: 600,
                color: c.info,
                border: `1px solid ${c.info}`,
                borderRadius: "8px",
              }}
            >
              Status: Upcoming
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
                <strong>{formatAppDate(startAt)}</strong>
              </Text>
              <Text style={{ ...row, margin: 0 }}>
                <span style={label}>Time: </span>
                <strong>
                  {formatTime(startAt)}–{formatTime(endAt)}
                </strong>
              </Text>
            </Section>

            <Text style={{ margin: 0, fontSize: "14px", lineHeight: "22px", color: c.muted }}>
              If you need to reschedule, you can do it from your dashboard before
              the appointment time. The provider will then need to confirm the new time.
            </Text>

            <Text style={{ margin: "16px 0 0", fontSize: "14px", lineHeight: "22px", color: c.muted }}>
              Thank you for using AppointMe!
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

AppointmentConfirmed.PreviewProps = {
  name: "Alex",
  businessName: "Sunrise Dental",
  serviceCategory: "Dentist",
  serviceName: "Teeth cleaning",
  startAt: "2026-12-20T10:00:00",
  endAt: "2026-12-20T11:00:00",
} satisfies AppointmentConfirmedProps;
