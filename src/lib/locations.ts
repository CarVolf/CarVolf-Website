/**
 * States and union territories, named as in the dashboard's location master
 * (CarVolf/src/server/db/seed/data/locations.json), so enquiries match garage records.
 *
 * Cities: Tier 1 and Tier 2 only, from the Government of India's HRA city classification
 * (Ministry of Finance OM, 2015, 7th CPC): X cities are Tier 1, Y cities are Tier 2.
 * Any other city is typed in by hand through the "Other City" option.
 */

export const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
] as const;

export type State = (typeof STATES)[number];
export type Tier = 1 | 2;
export type TierCity = { name: string; tier: Tier };

const t1 = (name: string): TierCity => ({ name, tier: 1 });
const t2 = (...names: string[]): TierCity[] => names.map((name) => ({ name, tier: 2 }));

/** Tier 1 first, then Tier 2 alphabetically. States not listed have no Tier 1 or 2 city. */
export const TIER_CITIES: Partial<Record<State, TierCity[]>> = {
  "Andhra Pradesh": t2("Guntur", "Nellore", "Vijayawada", "Visakhapatnam"),
  Assam: t2("Guwahati"),
  Bihar: t2("Patna"),
  Chandigarh: t2("Chandigarh"),
  Chhattisgarh: t2("Durg-Bhilai", "Raipur"),
  Delhi: [t1("Delhi")],
  Gujarat: [t1("Ahmedabad"), ...t2("Bhavnagar", "Jamnagar", "Rajkot", "Surat", "Vadodara")],
  Haryana: t2("Faridabad", "Gurugram"),
  "Jammu and Kashmir": t2("Jammu", "Srinagar"),
  Jharkhand: t2("Bokaro Steel City", "Dhanbad", "Jamshedpur", "Ranchi"),
  Karnataka: [t1("Bengaluru"), ...t2("Belagavi", "Hubballi-Dharwad", "Kalaburagi", "Mangaluru", "Mysuru")],
  Kerala: t2("Kannur", "Kochi", "Kollam", "Kozhikode", "Malappuram", "Thiruvananthapuram", "Thrissur"),
  "Madhya Pradesh": t2("Bhopal", "Gwalior", "Indore", "Jabalpur", "Ujjain"),
  Maharashtra: [
    t1("Mumbai"),
    t1("Pune"),
    ...t2(
      "Amravati",
      "Bhiwandi",
      "Chhatrapati Sambhajinagar",
      "Kolhapur",
      "Malegaon",
      "Nagpur",
      "Nanded",
      "Nashik",
      "Sangli",
      "Solapur",
      "Vasai-Virar",
    ),
  ],
  Odisha: t2("Bhubaneswar", "Cuttack", "Rourkela"),
  Puducherry: t2("Puducherry"),
  Punjab: t2("Amritsar", "Jalandhar", "Ludhiana"),
  Rajasthan: t2("Ajmer", "Bikaner", "Jaipur", "Jodhpur", "Kota"),
  "Tamil Nadu": [t1("Chennai"), ...t2("Coimbatore", "Erode", "Madurai", "Salem", "Tiruchirappalli", "Tiruppur")],
  Telangana: [t1("Hyderabad"), ...t2("Warangal")],
  "Uttar Pradesh": t2(
    "Agra",
    "Aligarh",
    "Bareilly",
    "Firozabad",
    "Ghaziabad",
    "Gorakhpur",
    "Jhansi",
    "Kanpur",
    "Lucknow",
    "Meerut",
    "Moradabad",
    "Noida",
    "Prayagraj",
    "Saharanpur",
    "Varanasi",
  ),
  Uttarakhand: t2("Dehradun"),
  "West Bengal": [t1("Kolkata"), ...t2("Asansol", "Durgapur", "Siliguri")],
};

/** Value of the "type it yourself" option in the city list. */
export const OTHER_CITY = "__other__";

export function isState(value: string): value is State {
  return (STATES as readonly string[]).includes(value);
}

export function tierCities(state: string): TierCity[] {
  return isState(state) ? (TIER_CITIES[state] ?? []) : [];
}
