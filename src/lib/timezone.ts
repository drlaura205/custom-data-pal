// Map a registration dial code (e.g. "+254") to an IANA timezone so
// record times display in the member's own country time.
// Falls back to the device timezone when the code is unknown.

const DIAL_CODE_TIMEZONES: Record<string, string> = {
  "+1": "America/New_York", // USA / Canada (Eastern)
  "+7": "Europe/Moscow",
  "+20": "Africa/Cairo", // Egypt
  "+27": "Africa/Johannesburg",
  "+30": "Europe/Athens",
  "+31": "Europe/Amsterdam",
  "+32": "Europe/Brussels",
  "+33": "Europe/Paris",
  "+34": "Europe/Madrid",
  "+36": "Europe/Budapest",
  "+39": "Europe/Rome",
  "+40": "Europe/Bucharest",
  "+41": "Europe/Zurich",
  "+43": "Europe/Vienna",
  "+44": "Europe/London",
  "+45": "Europe/Copenhagen",
  "+46": "Europe/Stockholm",
  "+47": "Europe/Oslo",
  "+48": "Europe/Warsaw",
  "+49": "Europe/Berlin",
  "+51": "America/Lima",
  "+52": "America/Mexico_City",
  "+53": "America/Havana",
  "+54": "America/Argentina/Buenos_Aires",
  "+55": "America/Sao_Paulo",
  "+56": "America/Santiago",
  "+57": "America/Bogota",
  "+58": "America/Caracas",
  "+60": "Asia/Kuala_Lumpur",
  "+61": "Australia/Sydney",
  "+62": "Asia/Jakarta",
  "+63": "Asia/Manila",
  "+64": "Pacific/Auckland",
  "+65": "Asia/Singapore",
  "+66": "Asia/Bangkok",
  "+81": "Asia/Tokyo",
  "+82": "Asia/Seoul",
  "+84": "Asia/Ho_Chi_Minh",
  "+86": "Asia/Shanghai",
  "+90": "Europe/Istanbul",
  "+91": "Asia/Kolkata", // India
  "+92": "Asia/Karachi", // Pakistan
  "+93": "Asia/Kabul",
  "+94": "Asia/Colombo",
  "+95": "Asia/Yangon",
  "+98": "Asia/Tehran", // Iran
  "+211": "Africa/Juba",
  "+212": "Africa/Casablanca", // Morocco
  "+213": "Africa/Algiers",
  "+216": "Africa/Tunis",
  "+218": "Africa/Tripoli",
  "+220": "Africa/Banjul",
  "+221": "Africa/Dakar",
  "+222": "Africa/Nouakchott",
  "+223": "Africa/Bamako",
  "+224": "Africa/Conakry",
  "+225": "Africa/Abidjan",
  "+226": "Africa/Ouagadougou",
  "+227": "Africa/Niamey",
  "+228": "Africa/Lome",
  "+229": "Africa/Porto-Novo",
  "+230": "Indian/Mauritius",
  "+231": "Africa/Monrovia",
  "+232": "Africa/Freetown",
  "+233": "Africa/Accra", // Ghana
  "+234": "Africa/Lagos", // Nigeria
  "+235": "Africa/Ndjamena",
  "+236": "Africa/Bangui",
  "+237": "Africa/Douala",
  "+238": "Atlantic/Cape_Verde",
  "+239": "Africa/Sao_Tome",
  "+240": "Africa/Malabo",
  "+241": "Africa/Libreville",
  "+242": "Africa/Brazzaville",
  "+243": "Africa/Kinshasa",
  "+244": "Africa/Luanda",
  "+245": "Africa/Bissau",
  "+246": "Indian/Chagos",
  "+248": "Indian/Mahe",
  "+249": "Africa/Khartoum",
  "+250": "Africa/Kigali",
  "+251": "Africa/Addis_Ababa", // Ethiopia
  "+252": "Africa/Mogadishu",
  "+253": "Africa/Djibouti",
  "+254": "Africa/Nairobi", // Kenya
  "+255": "Africa/Dar_es_Salaam", // Tanzania
  "+256": "Africa/Kampala", // Uganda
  "+257": "Africa/Bujumbura",
  "+258": "Africa/Maputo",
  "+260": "Africa/Lusaka", // Zambia
  "+261": "Indian/Antananarivo",
  "+262": "Indian/Reunion",
  "+263": "Africa/Harare", // Zimbabwe
  "+264": "Africa/Windhoek",
  "+265": "Africa/Blantyre",
  "+266": "Africa/Maseru",
  "+267": "Africa/Gaborone",
  "+268": "Africa/Mbabane",
  "+269": "Indian/Comoro",
  "+290": "Atlantic/St_Helena",
  "+291": "Africa/Asmara",
  "+297": "America/Aruba",
  "+298": "Atlantic/Faroe",
  "+299": "America/Nuuk",
  "+350": "Europe/Gibraltar",
  "+351": "Europe/Lisbon",
  "+352": "Europe/Luxembourg",
  "+353": "Europe/Dublin",
  "+354": "Atlantic/Reykjavik",
  "+355": "Europe/Tirane",
  "+356": "Europe/Malta",
  "+357": "Asia/Nicosia",
  "+358": "Europe/Helsinki",
  "+359": "Europe/Sofia",
  "+370": "Europe/Vilnius",
  "+371": "Europe/Riga",
  "+372": "Europe/Tallinn",
  "+373": "Europe/Chisinau",
  "+374": "Asia/Yerevan",
  "+375": "Europe/Minsk",
  "+376": "Europe/Andorra",
  "+377": "Europe/Monaco",
  "+378": "Europe/San_Marino",
  "+380": "Europe/Kyiv", // Ukraine
  "+381": "Europe/Belgrade",
  "+382": "Europe/Podgorica",
  "+383": "Europe/Belgrade",
  "+385": "Europe/Zagreb",
  "+386": "Europe/Ljubljana",
  "+387": "Europe/Sarajevo",
  "+389": "Europe/Skopje",
  "+420": "Europe/Prague",
  "+421": "Europe/Bratislava",
  "+423": "Europe/Vaduz",
  "+500": "Atlantic/Stanley",
  "+501": "America/Belize",
  "+502": "America/Guatemala",
  "+503": "America/El_Salvador",
  "+504": "America/Tegucigalpa",
  "+505": "America/Managua",
  "+506": "America/Costa_Rica",
  "+507": "America/Panama",
  "+508": "America/Miquelon",
  "+509": "America/Port-au-Prince",
  "+590": "America/Guadeloupe",
  "+591": "America/La_Paz", // Bolivia
  "+592": "America/Guyana",
  "+593": "America/Guayaquil",
  "+594": "America/Cayenne",
  "+595": "America/Asuncion",
  "+596": "America/Martinique",
  "+597": "America/Paramaribo",
  "+598": "America/Montevideo",
  "+599": "America/Curacao",
  "+670": "Asia/Dili",
  "+672": "Antarctica/Casey",
  "+673": "Asia/Brunei",
  "+674": "Pacific/Nauru",
  "+675": "Pacific/Port_Moresby",
  "+676": "Pacific/Tongatapu",
  "+677": "Pacific/Guadalcanal",
  "+678": "Pacific/Efate",
  "+679": "Pacific/Fiji",
  "+680": "Pacific/Palau",
  "+681": "Pacific/Wallis",
  "+682": "Pacific/Rarotonga",
  "+683": "Pacific/Niue",
  "+685": "Pacific/Apia",
  "+686": "Pacific/Tarawa",
  "+687": "Pacific/Noumea",
  "+688": "Pacific/Funafuti",
  "+689": "Pacific/Tahiti",
  "+690": "Pacific/Fakaofo",
  "+691": "Pacific/Pohnpei",
  "+692": "Pacific/Majuro",
  "+850": "Asia/Pyongyang",
  "+852": "Asia/Hong_Kong",
  "+853": "Asia/Macau",
  "+855": "Asia/Phnom_Penh",
  "+856": "Asia/Vientiane",
  "+880": "Asia/Dhaka", // Bangladesh
  "+886": "Asia/Taipei",
  "+960": "Indian/Maldives",
  "+961": "Asia/Beirut", // Lebanon
  "+962": "Asia/Amman", // Jordan
  "+963": "Asia/Damascus", // Syria
  "+964": "Asia/Baghdad", // Iraq
  "+965": "Asia/Kuwait",
  "+966": "Asia/Riyadh", // Saudi Arabia
  "+967": "Asia/Aden", // Yemen
  "+968": "Asia/Muscat", // Oman
  "+970": "Asia/Gaza", // Palestine
  "+971": "Asia/Dubai", // UAE
  "+972": "Asia/Jerusalem", // Israel
  "+973": "Asia/Bahrain",
  "+974": "Asia/Qatar",
  "+975": "Asia/Thimphu",
  "+976": "Asia/Ulaanbaatar",
  "+977": "Asia/Kathmandu", // Nepal
  "+992": "Asia/Dushanbe",
  "+993": "Asia/Ashgabat",
  "+994": "Asia/Baku",
  "+995": "Asia/Tbilisi",
  "+996": "Asia/Bishkek",
  "+998": "Asia/Tashkent",
};

export function timezoneForDialCode(dialCode?: string | null): string {
  if (dialCode) {
    const key = dialCode.startsWith("+") ? dialCode : `+${dialCode}`;
    const tz = DIAL_CODE_TIMEZONES[key];
    if (tz) return tz;
  }
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
