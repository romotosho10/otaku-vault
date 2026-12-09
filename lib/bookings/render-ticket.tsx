import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { doomsday } from "@/lib/event";
import { ticketDesk } from "@/lib/site";
import { formatTicketNo, qrPayload } from "./refs";
import type { Booking } from "./types";

/**
 * The ticket is rendered on the server, after an exec approves it. The browser
 * only ever receives a flat image, so a buyer cannot edit a seat number, a
 * ticket ID or the QR payload before it reaches the door.
 */

const money = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

const naira = money;

export function ticketFilename(booking: Booking): string {
  return `otaku-vault-${formatTicketNo(booking.ticketNo).replace(/[^0-9]/g, "")}-${booking.reference}.png`;
}

export async function ticketQrDataUrl(booking: Booking): Promise<string> {
  return QRCode.toDataURL(qrPayload(booking.ticketId ?? booking.reference), {
    margin: 0,
    width: 460,
    errorCorrectionLevel: "M",
    color: { dark: "#0b0b12", light: "#ffffff" },
  });
}

export async function renderTicketPng(booking: Booking): Promise<ArrayBuffer> {
  const qr = await ticketQrDataUrl(booking);
  const issued = new Date(booking.approvedAt ?? Date.now()).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });

  const cell = (key: string, value: string, highlight = false) => (
    <div style={{ display: "flex", flexDirection: "column", width: 190 }}>
      <div style={{ fontSize: 11, letterSpacing: 2, color: "#7b7688" }}>{key.toUpperCase()}</div>
      <div
        style={{
          fontSize: highlight ? 19 : 19,
          fontWeight: 700,
          marginTop: 6,
          color: highlight ? "#ffb347" : "#f4ece1",
          letterSpacing: highlight ? 1 : 0,
        }}
      >
        {value}
      </div>
    </div>
  );

  const wash = "#0b0b12";
  const card = "#0d0d15";
  const line = "rgba(255,255,255,0.10)";

  return new ImageResponse(
    (
      <div
        style={{
          width: 1600,
          height: 760,
          display: "flex",
          background: "#07070c",
          padding: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            flex: 1,
            border: `1px solid ${line}`,
            borderRadius: 26,
            overflow: "hidden",
            background: `linear-gradient(150deg, #111119 0%, ${card} 55%, #0a0a10 100%)`,
          }}
        >
          {/* main panel */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              padding: "38px 44px 26px",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 14 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "#f5efe4",
                    borderRadius: 14,
                    padding: "12px 18px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: "#14141c",
                      color: "#ff4d2e",
                      fontSize: 15,
                      fontWeight: 700,
                    }}
                  >
                    OV
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontSize: 10, letterSpacing: 2, color: "#8a7f70" }}>HOST</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#14141c" }}>Otaku Vault</div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "#141020",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 14,
                    padding: "12px 18px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: "#f5efe4",
                      color: "#14141c",
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    FH
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontSize: 10, letterSpacing: 2, color: "#8a8598" }}>VENUE</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#f4ece1" }}>
                      Filmhouse Benin
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  border: "1px solid rgba(52,211,153,0.45)",
                  background: "rgba(16,185,129,0.12)",
                  borderRadius: 999,
                  padding: "9px 16px",
                  color: "#6ee7b7",
                  fontSize: 12,
                  letterSpacing: 2,
                }}
              >
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 999,
                    background: "#34d399",
                    display: "flex",
                  }}
                />
                {booking.status === "CHECKED_IN" ? "CHECKED IN" : "CONFIRMED"}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
              <div style={{ fontSize: 13, letterSpacing: 4, color: "#ffb347" }}>
                {`ADMIT ${booking.quantity} · ${doomsday.weekday.toUpperCase()} 18 DEC 2026 · 11:00 AM`}
              </div>
              <div
                style={{
                  fontSize: 76,
                  fontWeight: 800,
                  letterSpacing: -2,
                  color: "#f4ece1",
                  marginTop: 10,
                  lineHeight: 1.05,
                }}
              >
                {doomsday.title}
              </div>
              <div style={{ fontSize: 20, color: "#b9b3c4", marginTop: 10 }}>
                {`${doomsday.venue} · ${doomsday.screen} · ${doomsday.city}`}
              </div>
              <div
                style={{
                  fontSize: 16,
                  color: "#8f8a9e",
                  marginTop: 14,
                  maxWidth: 780,
                  lineHeight: 1.45,
                }}
              >
                {doomsday.note}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", gap: 26, marginTop: 8 }}>
                {cell("Holder", booking.name)}
                {cell("Seats", `${booking.quantity} · ${booking.seatLabel}`)}
                {cell("Amount paid", naira(booking.amount))}
                {cell(
                  "Payment",
                  booking.approvedBy ? "Transfer · cleared" : "Transfer · pending",
                )}
              </div>
              <div style={{ display: "flex", gap: 26, marginTop: 22 }}>
                {cell("Reference", booking.reference, true)}
                {cell("Gate", doomsday.gate)}
                {cell("Doors", doomsday.doors)}
                {cell("Issued", issued)}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: `1px solid ${line}`,
                  marginTop: 24,
                  paddingTop: 14,
                  fontSize: 11,
                  letterSpacing: 2,
                  color: "#6f6a7c",
                }}
              >
                <div style={{ display: "flex" }}>SHOW THIS PASS AT THE DOOR · ONE ENTRY PER SEAT</div>
                <div style={{ display: "flex" }}>OTAKUVAULT.DPDNS.ORG</div>
              </div>
            </div>
          </div>

          {/* stub */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 396,
              borderLeft: "2px dashed rgba(255,255,255,0.18)",
              padding: "38px 30px",
              alignItems: "center",
              justifyContent: "space-between",
              background: wash,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontSize: 22, letterSpacing: 5, fontWeight: 700, color: "#f4ece1" }}>
                OTAKU_VAULT
              </div>
              <div style={{ fontSize: 10, letterSpacing: 3, color: "#8a8598", marginTop: 8 }}>
                ADMIT ONE
              </div>
            </div>

            <div
              style={{
                display: "flex",
                background: "#ffffff",
                borderRadius: 18,
                padding: 16,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="ticket QR" width={216} height={216} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontSize: 15, letterSpacing: 2, fontWeight: 700, color: "#f4ece1" }}>
                {booking.ticketId ?? "TKT-PENDING"}
              </div>
              <div style={{ fontSize: 12, letterSpacing: 2, color: "#8a8598", marginTop: 8 }}>
                {`${formatTicketNo(booking.ticketNo)} · 18.12.26`}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: -1, color: "#f4ece1" }}>
                {money(ticketDesk.price)}
              </div>
              <div style={{ fontSize: 10, letterSpacing: 3, color: "#8a8598", marginTop: 6 }}>
                PAID · PER SEAT
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1600, height: 760 },
  ).arrayBuffer();
}
