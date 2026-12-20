/*
 * The made up business on the home page. One booking with it is followed from section to section.
 * The category is a real one from registerForms/data.ts, and every booking is one hour like in the app.
 */
export const demo = {
  name: "Daylight Studio",
  category: "Photographer",
  description: "Portraits, family photos and product shots in natural light.",
  location: "Thessaloniki",
  service: "Portrait session",
  price: 80,
};

export type SignedInUser = { name: string; /** Where the app starts for them. */ home: string };

/** Days are "yyyy-MM-dd" and come from the server, so the server and the browser render the same ones. */
export type DemoDays = { today: string; /** The day of the demo booking. */ bookingDay: string };
