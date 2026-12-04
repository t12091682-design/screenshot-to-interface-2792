import { createContext, useContext, useState, type ReactNode } from "react";
import type { PhoneAssessment } from "@/data/devices";
export interface Booking {
  id: string;
  device: string;
  total: number;
  name: string;
  mobile: string;
  address: string;
  pincode: string;
  date: string;
  slot: string;
  payment: string;
  assessment?: PhoneAssessment;
}
const Context = createContext<{
  signedIn: boolean;
  signIn: () => void;
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
}>({ signedIn: false, signIn: () => {}, bookings: [], addBooking: () => {} });
export function SellSession({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  return (
    <Context.Provider
      value={{
        signedIn,
        signIn: () => setSignedIn(true),
        bookings,
        addBooking: (booking) => {
          setBookings((old) => [...old, booking]);
          setSignedIn(true);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useSellSession = () => useContext(Context);
export function downloadReceipt(booking: Booking) {
  const file = new Blob(
    [
      `SELLMYPHONE — DEMO PICKUP CONFIRMATION\n\nBooking: ${booking.id}\nSeller: ${booking.name}\nDevice: ${booking.device}\nEstimated payout: ₹${booking.total}\nPickup: ${booking.date}, ${booking.slot}\nAddress: ${booking.address}, ${booking.pincode}\nPayment mode: ${booking.payment}\n\nThis is a simulated pickup confirmation, not a completed sale receipt.\nSupport: +91 7011915651`,
    ],
    { type: "text/plain;charset=utf-8" },
  );
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${booking.id}-confirmation.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
