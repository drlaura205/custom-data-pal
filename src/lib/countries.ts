import { getCountries, getCountryCallingCode } from "libphonenumber-js/min";

const englishNames = new Intl.DisplayNames(["en"], { type: "region" });
const arabicNames = new Intl.DisplayNames(["ar"], { type: "region" });
const thaiNames = new Intl.DisplayNames(["th"], { type: "region" });

export const REGISTRATION_COUNTRIES = getCountries()
  .map((iso) => ({
    iso: iso.toLowerCase(),
    code: `+${getCountryCallingCode(iso)}`,
    name: iso === "US" ? "USA / United States" : englishNames.of(iso) ?? iso,
    arabicName: arabicNames.of(iso) ?? iso,
    thaiName: thaiNames.of(iso) ?? iso,
  }))
  .sort((a, b) => {
    if (a.iso === "us") return -1;
    if (b.iso === "us") return 1;
    return a.name.localeCompare(b.name, "en");
  });