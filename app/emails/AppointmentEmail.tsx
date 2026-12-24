import * as React from "react";
import { formatAppDate, formatAppTime } from "@/lib/appTime";
import { Section, Text } from "@react-email/components";
import { c, EmailFrame } from "./EmailFrame";

/** What every appointment email is told about the appointment. */
export type AppointmentDetails = {
  name: string;
  businessName: string;
  startAt: string;
  serviceCategory: string;
  endAt: string;
  serviceName?: string;
};

type AppointmentEmailProps = Omit<AppointmentDetails, "name"> & {
  preview: string;
  heading: string;
  intro: React.ReactNode;
  status: { text: string; color: string };
  customerName?: string;
  dateLabel?: string;
  timeLabel?: string;
  /** The paragraph under the details, left out when there is nothing to add. */
  note?: React.ReactNode;
  signOff: string;
};

const small = { fontSize: "14px", lineHeight: "22px", color: c.muted };

export function AppointmentEmail({
  preview,
  heading,
  intro,
  status,
  customerName,
  businessName,
  serviceCategory,
  serviceName,
  startAt,
  endAt,
  dateLabel = "Date: ",
  timeLabel = "Time: ",
  note,
  signOff,
}: AppointmentEmailProps) {
  const row = { margin: "0 0 8px", fontSize: "15px", color: c.foreground };
  const label = { color: c.muted };
  return (
    <EmailFrame preview={preview} heading={heading}>
      <Text style={{ margin: "0 0 16px", fontSize: "15px", lineHeight: "24px", color: c.muted }}>
        {intro}
      </Text>

      <Text
        style={{
          margin: "0 0 20px",
          padding: "10px 14px",
          fontSize: "14px",
          fontWeight: 600,
          color: status.color,
          border: `1px solid ${status.color}`,
          borderRadius: "8px",
        }}
      >
        {status.text}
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
          <span style={label}>{dateLabel}</span>
          <strong>{formatAppDate(startAt)}</strong>
        </Text>
        <Text style={{ ...row, margin: 0 }}>
          <span style={label}>{timeLabel}</span>
          <strong>
            {formatAppTime(startAt)}–{formatAppTime(endAt)}
          </strong>
        </Text>
      </Section>

      {note && <Text style={{ margin: 0, ...small }}>{note}</Text>}

      <Text style={{ margin: "16px 0 0", ...small }}>
        {signOff}
        <br />
        The AppointMe Team
      </Text>
    </EmailFrame>
  );
}
