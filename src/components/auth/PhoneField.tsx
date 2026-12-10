"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

type Country = { code: string; name: string; dial: string };

const COUNTRIES: Country[] = [
  ["AF", "Afghanistan", "93"], ["AL", "Albania", "355"], ["DZ", "Algeria", "213"], ["AR", "Argentina", "54"], ["AU", "Australia", "61"], ["AT", "Austria", "43"], ["BH", "Bahrain", "973"], ["BD", "Bangladesh", "880"], ["BE", "Belgium", "32"], ["BR", "Brazil", "55"], ["CA", "Canada", "1"], ["CN", "China", "86"], ["EG", "Egypt", "20"], ["FR", "France", "33"], ["DE", "Germany", "49"], ["GH", "Ghana", "233"], ["IN", "India", "91"], ["ID", "Indonesia", "62"], ["IR", "Iran", "98"], ["IQ", "Iraq", "964"], ["IE", "Ireland", "353"], ["IT", "Italy", "39"], ["JP", "Japan", "81"], ["JO", "Jordan", "962"], ["KZ", "Kazakhstan", "7"], ["KE", "Kenya", "254"], ["KW", "Kuwait", "965"], ["MY", "Malaysia", "60"], ["MV", "Maldives", "960"], ["MX", "Mexico", "52"], ["MA", "Morocco", "212"], ["NL", "Netherlands", "31"], ["NZ", "New Zealand", "64"], ["NG", "Nigeria", "234"], ["NO", "Norway", "47"], ["OM", "Oman", "968"], ["PK", "Pakistan", "92"], ["PS", "Palestine", "970"], ["PH", "Philippines", "63"], ["PL", "Poland", "48"], ["PT", "Portugal", "351"], ["QA", "Qatar", "974"], ["RO", "Romania", "40"], ["RU", "Russia", "7"], ["SA", "Saudi Arabia", "966"], ["SG", "Singapore", "65"], ["ZA", "South Africa", "27"], ["KR", "South Korea", "82"], ["ES", "Spain", "34"], ["LK", "Sri Lanka", "94"], ["SE", "Sweden", "46"], ["CH", "Switzerland", "41"], ["TH", "Thailand", "66"], ["TR", "Türkiye", "90"], ["UA", "Ukraine", "380"], ["AE", "United Arab Emirates", "971"], ["GB", "United Kingdom", "44"], ["US", "United States", "1"], ["UZ", "Uzbekistan", "998"], ["VN", "Vietnam", "84"],
].map(([code, name, dial]) => ({ code, name, dial }));

const PHONE_EXAMPLES: Record<string, { national: string; length: number }> = {
  PK: { national: "300 1234567", length: 10 }, IN: { national: "98765 43210", length: 10 }, BD: { national: "1712 345678", length: 10 },
  AF: { national: "70 123 4567", length: 9 }, AL: { national: "67 212 3456", length: 9 }, DZ: { national: "551 23 45 67", length: 9 },
  AR: { national: "11 2345 6789", length: 10 }, AU: { national: "412 345 678", length: 9 }, AT: { national: "664 123456", length: 10 },
  BH: { national: "3612 3456", length: 8 }, BE: { national: "470 12 34 56", length: 9 }, BR: { national: "11 91234 5678", length: 11 },
  CA: { national: "416 555 0123", length: 10 }, CN: { national: "131 2345 6789", length: 11 }, EG: { national: "100 123 4567", length: 10 },
  FR: { national: "6 12 34 56 78", length: 9 }, DE: { national: "1512 3456789", length: 10 }, GH: { national: "24 123 4567", length: 9 },
  ID: { national: "812 3456 7890", length: 10 }, IR: { national: "912 345 6789", length: 10 }, IQ: { national: "791 234 5678", length: 10 },
  IE: { national: "85 123 4567", length: 9 }, IT: { national: "312 345 6789", length: 10 }, JP: { national: "90 1234 5678", length: 10 },
  JO: { national: "7 9012 3456", length: 9 }, KZ: { national: "701 234 5678", length: 10 }, KE: { national: "712 345678", length: 9 },
  KW: { national: "500 12345", length: 8 }, MY: { national: "12 345 6789", length: 9 }, MV: { national: "771 2345", length: 7 },
  MX: { national: "55 1234 5678", length: 10 }, MA: { national: "612 345678", length: 9 }, NL: { national: "6 12345678", length: 9 },
  NZ: { national: "21 123 4567", length: 9 }, NG: { national: "802 123 4567", length: 10 }, NO: { national: "412 34 567", length: 8 },
  OM: { national: "9123 4567", length: 8 }, PS: { national: "59 912 3456", length: 9 }, PH: { national: "917 123 4567", length: 10 },
  PL: { national: "512 345 678", length: 9 }, PT: { national: "912 345 678", length: 9 }, QA: { national: "3312 3456", length: 8 },
  RO: { national: "712 345 678", length: 9 }, RU: { national: "912 345 67 89", length: 10 }, SA: { national: "50 123 4567", length: 9 },
  SG: { national: "8123 4567", length: 8 }, ZA: { national: "82 123 4567", length: 9 }, KR: { national: "10 1234 5678", length: 10 },
  ES: { national: "612 34 56 78", length: 9 }, LK: { national: "71 234 5678", length: 9 }, SE: { national: "70 123 45 67", length: 9 },
  CH: { national: "78 123 45 67", length: 9 }, TH: { national: "81 234 5678", length: 9 }, TR: { national: "532 123 45 67", length: 10 },
  UA: { national: "50 123 4567", length: 9 }, AE: { national: "50 123 4567", length: 9 }, GB: { national: "7400 123456", length: 10 },
  US: { national: "202 555 0123", length: 10 }, UZ: { national: "90 123 45 67", length: 9 }, VN: { national: "91 234 56 78", length: 9 },
};

function formatNationalNumber(country: string, value: string) {
  const digits = value.replace(/\D/g, "");
  if (country === "PK" && digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  return value.trim();
}

export function PhoneField({ country, number, onChange }: {
  country: string;
  number: string;
  onChange: (country: string, number: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selected = COUNTRIES.find((item) => item.code === country) ?? COUNTRIES.find((item) => item.code === "PK")!;
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return COUNTRIES;
    return COUNTRIES.filter((item) => item.name.toLowerCase().includes(term) || item.dial.includes(term.replace(/^\+/, "")));
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  function choose(next: Country) {
    onChange(next.code, "");
    setOpen(false);
    setQuery("");
  }

  function flag(code: string) {
    return String.fromCodePoint(...code.split("").map((char) => char.charCodeAt(0) + 127397));
  }

  const example = PHONE_EXAMPLES[country] ?? PHONE_EXAMPLES.US;
  return (
    <div className="flex rounded-xl">
      <div ref={rootRef} className="relative">
        <button type="button" aria-label="Select country calling code" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((visible) => !visible)} className="flex h-12 items-center gap-2 rounded-l-xl border border-r-0 border-[#CBD5E1] bg-[#F8FAFC] pr-2.5 pl-3 text-[13px] font-semibold text-[#1E293B] transition hover:bg-[#F1F5F9] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-[#2563EB]">
          <span aria-hidden="true" className="text-[17px] leading-none">{flag(selected.code)}</span>
          <span className="tabular-nums">+{selected.dial}</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" strokeWidth={1.8} />
        </button>
        {open && (
          <div role="dialog" aria-label="Country calling codes" className="absolute top-[calc(100%+7px)] left-0 z-40 w-[min(330px,calc(100vw-40px))] overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-[0_18px_50px_-15px_rgba(37,99,235,.24)]">
            <div className="border-b border-[#E2E8F0] p-2">
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" strokeWidth={1.8} />
                <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search country" aria-label="Search country" className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] pr-3 pl-9 text-[13px] outline-none focus:border-[#2563EB]" />
              </div>
            </div>
            <div role="listbox" aria-label="Countries" className="max-h-[250px] overflow-y-auto p-1.5">
              {filtered.map((item) => (
                <button key={item.code} type="button" role="option" aria-selected={item.code === selected.code} onClick={() => choose(item)} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] text-[#334155] transition hover:bg-[#EFF6FF] focus:bg-[#EFF6FF] focus:outline-none">
                  <span className="text-[17px]" aria-hidden="true">{flag(item.code)}</span>
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  <span className="font-mono text-[11px] text-[#64748B]">+{item.dial}</span>
                  {item.code === selected.code && <Check className="h-3.5 w-3.5 text-[#2563EB]" strokeWidth={2} />}
                </button>
              ))}
              {!filtered.length && <p className="px-3 py-4 text-center text-xs text-[#94A3B8]">No matching country</p>}
            </div>
          </div>
        )}
      </div>
      <div className="relative min-w-0 flex-1">
        <input id="mobile-number" name="mobileNumber" type="tel" inputMode="tel" autoComplete="tel-national" required value={number} onChange={(event) => onChange(country, event.target.value.replace(/[^\d\s()-]/g, "").slice(0, 20))} onBlur={() => onChange(country, formatNationalNumber(country, number))} placeholder={example.national} aria-label="Mobile number" className="h-12 w-full rounded-r-xl rounded-l-none border border-[#CBD5E1] bg-white px-3.5 text-[15px] text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:z-10 focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10" />
      </div>
    </div>
  );
}
