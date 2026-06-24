/** Starting balance (INR) for each family profile in demo data / migration. */
export const INITIAL_WALLET_BALANCE_RUPEES = 10_000

/** Amount deducted when a booking request is submitted (INR). */
export const APPOINTMENT_BOOKING_FEE_RUPEES = 499

/**
 * Demo UPI VPA shown in the UI only. This app does not call any payment gateway;
 * booking is settled from the in-app wallet for simulation.
 */
export const DEMO_BOOKING_UPI_VPA = "medisphere.bookings@okaxis"
