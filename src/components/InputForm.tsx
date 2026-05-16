import type { ReactNode } from "react";
import type {
  FurnishingStatus,
  ListingInput,
  ListingIntent,
  PropertyType,
  UserComparable,
} from "../types";
import { INTENT_LABELS } from "../types";
import { formatPeso, formatRate } from "../lib/format";
import { clearIntentFields, isListingValid } from "../lib/validation";

const PROPERTY_TYPES: PropertyType[] = [
  "Condo",
  "House & Lot",
  "Lot Only",
  "Townhouse",
];

const INTENT_OPTIONS: ListingIntent[] = ["buy", "rent", "rent_to_own"];

const FURNISHING_OPTIONS: { value: FurnishingStatus; label: string }[] = [
  { value: "", label: "Not specified" },
  { value: "Bare", label: "Bare" },
  { value: "Semi-furnished", label: "Semi-furnished" },
  { value: "Fully furnished", label: "Fully furnished" },
];

interface InputFormProps {
  listing: ListingInput;
  error: string | null;
  onChange: (listing: ListingInput) => void;
  onAnalyze: () => void;
  onLoadSample: (intent: ListingIntent) => void;
}

function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
      {children}
      {required && <span className="text-red-500"> *</span>}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm transition focus:border-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-900/20";

function getPriceHelpers(listing: ListingInput): string[] {
  const { floorArea, listingIntent } = listing;
  if (!floorArea || floorArea <= 0) return [];

  const helpers: string[] = [];

  if (listingIntent === "buy" && listing.totalPrice && listing.totalPrice > 0) {
    helpers.push(
      `≈ ${formatRate(listing.totalPrice / floorArea, "per sqm")} based on your inputs`,
    );
  }

  if (
    (listingIntent === "rent" || listingIntent === "rent_to_own") &&
    listing.monthlyRent &&
    listing.monthlyRent > 0
  ) {
    helpers.push(
      `≈ ${formatRate(listing.monthlyRent / floorArea, "per sqm per month")} based on your inputs`,
    );
    helpers.push(`Monthly rent: ${formatPeso(listing.monthlyRent)}/month`);
  }

  if (
    listingIntent === "rent_to_own" &&
    listing.buyoutPrice &&
    listing.buyoutPrice > 0
  ) {
    helpers.push(
      `Buyout ≈ ${formatRate(listing.buyoutPrice / floorArea, "per sqm")} (sale equivalent)`,
    );
  }

  return helpers;
}

export function InputForm({
  listing,
  error,
  onChange,
  onAnalyze,
  onLoadSample,
}: InputFormProps) {
  const intent = listing.listingIntent ?? "buy";
  const canAnalyze = isListingValid(listing);
  const priceHelpers = getPriceHelpers(listing);

  const update = <K extends keyof ListingInput>(key: K, value: ListingInput[K]) => {
    onChange({ ...listing, [key]: value });
  };

  const handleIntentChange = (newIntent: ListingIntent) => {
    if (newIntent === intent) return;
    onChange(clearIntentFields(listing, newIntent));
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (canAnalyze) onAnalyze();
      }}
      noValidate
    >
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Listing details
        </h2>

        <div className="mb-5">
          <FieldLabel htmlFor="listingIntent-buy" required>
            Ano ang listing type?
          </FieldLabel>
          <div
            className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Listing intent"
          >
            {INTENT_OPTIONS.map((opt) => (
              <label
                key={opt}
                className={`cursor-pointer rounded-lg border px-4 py-3 text-center text-sm font-medium transition ${
                  intent === opt
                    ? "border-teal-900 bg-teal-900 text-white shadow-sm"
                    : "border-slate-300 bg-white text-slate-700 hover:border-teal-800 hover:bg-teal-50"
                }`}
              >
                <input
                  type="radio"
                  name="listingIntent"
                  value={opt}
                  checked={intent === opt}
                  onChange={() => handleIntentChange(opt)}
                  className="sr-only"
                />
                {INTENT_LABELS[opt]}
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="location" required>
              Location
            </FieldLabel>
            <input
              id="location"
              type="text"
              className={inputClass}
              placeholder="e.g. Mandaluyong, near MRT Shaw"
              value={listing.location}
              onChange={(e) => update("location", e.target.value)}
              required
            />
          </div>

          <div>
            <FieldLabel htmlFor="propertyType" required>
              Property type
            </FieldLabel>
            <select
              id="propertyType"
              className={inputClass}
              value={listing.propertyType}
              onChange={(e) =>
                update("propertyType", e.target.value as PropertyType)
              }
              required
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="furnishing">Furnishing</FieldLabel>
            <select
              id="furnishing"
              className={inputClass}
              value={listing.furnishing ?? ""}
              onChange={(e) =>
                update("furnishing", e.target.value as FurnishingStatus)
              }
            >
              {FURNISHING_OPTIONS.map((o) => (
                <option key={o.label} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {intent === "buy" && (
            <div>
              <FieldLabel htmlFor="totalPrice" required>
                Total price (₱)
              </FieldLabel>
              <input
                id="totalPrice"
                type="number"
                min={1}
                step={1000}
                className={inputClass}
                placeholder="4200000"
                value={listing.totalPrice || ""}
                onChange={(e) =>
                  update("totalPrice", Number(e.target.value) || 0)
                }
                required
              />
            </div>
          )}

          {(intent === "rent" || intent === "rent_to_own") && (
            <div>
              <FieldLabel htmlFor="monthlyRent" required>
                Monthly rent (₱/month)
              </FieldLabel>
              <input
                id="monthlyRent"
                type="number"
                min={1}
                step={500}
                className={inputClass}
                placeholder="25000"
                value={listing.monthlyRent || ""}
                onChange={(e) =>
                  update("monthlyRent", Number(e.target.value) || 0)
                }
                required
              />
            </div>
          )}

          {intent === "rent" && (
            <div>
              <FieldLabel htmlFor="advanceDepositMonths">
                Advance + deposit (months)
              </FieldLabel>
              <input
                id="advanceDepositMonths"
                type="text"
                className={inputClass}
                placeholder="e.g. 2+2"
                value={listing.advanceDepositMonths ?? ""}
                onChange={(e) => update("advanceDepositMonths", e.target.value)}
              />
            </div>
          )}

          {intent === "rent_to_own" && (
            <>
              <div>
                <FieldLabel htmlFor="buyoutPrice" required>
                  Buyout / contract price (₱)
                </FieldLabel>
                <input
                  id="buyoutPrice"
                  type="number"
                  min={1}
                  step={10000}
                  className={inputClass}
                  placeholder="2500000"
                  value={listing.buyoutPrice || ""}
                  onChange={(e) =>
                    update("buyoutPrice", Number(e.target.value) || 0)
                  }
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="optionFee" required>
                  Option fee / down payment (₱)
                </FieldLabel>
                <input
                  id="optionFee"
                  type="number"
                  min={0}
                  step={10000}
                  className={inputClass}
                  placeholder="200000"
                  value={listing.optionFee ?? ""}
                  onChange={(e) =>
                    update("optionFee", Number(e.target.value) || 0)
                  }
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="contractTermYears" required>
                  Contract term (years)
                </FieldLabel>
                <input
                  id="contractTermYears"
                  type="number"
                  min={1}
                  max={30}
                  step={1}
                  className={inputClass}
                  placeholder="5"
                  value={listing.contractTermYears || ""}
                  onChange={(e) =>
                    update("contractTermYears", Number(e.target.value) || 0)
                  }
                  required
                />
              </div>
            </>
          )}

          <div>
            <FieldLabel htmlFor="floorArea" required>
              Floor area (sqm)
            </FieldLabel>
            <input
              id="floorArea"
              type="number"
              min={1}
              step={0.1}
              className={inputClass}
              placeholder="28"
              value={listing.floorArea || ""}
              onChange={(e) =>
                update("floorArea", Number(e.target.value) || 0)
              }
              required
            />
            {priceHelpers.length > 0 && (
              <div className="mt-1 space-y-0.5">
                {priceHelpers.map((h) => (
                  <p key={h} className="text-xs text-slate-500">
                    {h}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-5 sm:p-6">
        <h2 className="mb-1 text-sm font-semibold text-slate-700">
          Your comparables (optional)
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Paste up to 3 similar listings you found on Lamudi or Property24 for
          stronger grounding.
        </p>
        <div className="space-y-4">
          {[0, 1, 2].map((i) => {
            const comp = listing.comparables?.[i] ?? {
              price: 0,
              floorArea: 0,
              note: "",
            };
            return (
              <div
                key={i}
                className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-3"
              >
                <div>
                  <FieldLabel htmlFor={`comp-price-${i}`}>
                    {intent === "buy" ? "Price (₱)" : "Monthly rent (₱)"}
                  </FieldLabel>
                  <input
                    id={`comp-price-${i}`}
                    type="number"
                    min={0}
                    className={inputClass}
                    placeholder={intent === "buy" ? "4000000" : "22000"}
                    value={comp.price || ""}
                    onChange={(e) => {
                      const comps: UserComparable[] = [
                        ...(listing.comparables ?? [
                          { price: 0, floorArea: 0 },
                          { price: 0, floorArea: 0 },
                          { price: 0, floorArea: 0 },
                        ]),
                      ];
                      while (comps.length < 3) {
                        comps.push({ price: 0, floorArea: 0 });
                      }
                      comps[i] = {
                        ...comps[i],
                        price: Number(e.target.value) || 0,
                      };
                      onChange({
                        ...listing,
                        comparables: comps.filter(
                          (c) => c.price > 0 || c.floorArea > 0 || c.note,
                        ),
                      });
                    }}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`comp-sqm-${i}`}>Floor area (sqm)</FieldLabel>
                  <input
                    id={`comp-sqm-${i}`}
                    type="number"
                    min={0}
                    className={inputClass}
                    placeholder="28"
                    value={comp.floorArea || ""}
                    onChange={(e) => {
                      const comps: UserComparable[] = [
                        ...(listing.comparables ?? [
                          { price: 0, floorArea: 0 },
                          { price: 0, floorArea: 0 },
                          { price: 0, floorArea: 0 },
                        ]),
                      ];
                      while (comps.length < 3) {
                        comps.push({ price: 0, floorArea: 0 });
                      }
                      comps[i] = {
                        ...comps[i],
                        floorArea: Number(e.target.value) || 0,
                      };
                      onChange({
                        ...listing,
                        comparables: comps.filter(
                          (c) => c.price > 0 || c.floorArea > 0 || c.note,
                        ),
                      });
                    }}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor={`comp-note-${i}`}>Note</FieldLabel>
                  <input
                    id={`comp-note-${i}`}
                    type="text"
                    className={inputClass}
                    placeholder="e.g. same building, lower floor"
                    value={comp.note ?? ""}
                    onChange={(e) => {
                      const comps: UserComparable[] = [
                        ...(listing.comparables ?? [
                          { price: 0, floorArea: 0 },
                          { price: 0, floorArea: 0 },
                          { price: 0, floorArea: 0 },
                        ]),
                      ];
                      while (comps.length < 3) {
                        comps.push({ price: 0, floorArea: 0 });
                      }
                      comps[i] = { ...comps[i], note: e.target.value };
                      onChange({
                        ...listing,
                        comparables: comps.filter(
                          (c) => c.price > 0 || c.floorArea > 0 || c.note,
                        ),
                      });
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-5 sm:p-6">
        <h2 className="mb-1 text-sm font-semibold text-slate-700">
          Optional details
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Mas maraming info, mas tumpak ang analysis
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="floorLevel">Floor level</FieldLabel>
            <input
              id="floorLevel"
              type="text"
              className={inputClass}
              placeholder="e.g. 12th floor"
              value={listing.floorLevel ?? ""}
              onChange={(e) => update("floorLevel", e.target.value)}
            />
          </div>

          <div>
            <FieldLabel htmlFor="buildingAge">Building age</FieldLabel>
            <input
              id="buildingAge"
              type="text"
              className={inputClass}
              placeholder="e.g. 8 years, pre-selling"
              value={listing.buildingAge ?? ""}
              onChange={(e) => update("buildingAge", e.target.value)}
            />
          </div>

          <div>
            <FieldLabel htmlFor="developerName">Developer name</FieldLabel>
            <input
              id="developerName"
              type="text"
              className={inputClass}
              placeholder="e.g. DMCI, Ayala Land"
              value={listing.developerName ?? ""}
              onChange={(e) => update("developerName", e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <FieldLabel htmlFor="amenities">Amenities</FieldLabel>
            <input
              id="amenities"
              type="text"
              className={inputClass}
              placeholder="Pool, gym, parking, 24/7 security"
              value={listing.amenities ?? ""}
              onChange={(e) => update("amenities", e.target.value)}
            />
          </div>
        </div>
      </section>

      {error && (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={!canAnalyze}
            className="rounded-lg bg-teal-900 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            I-check ang presyo
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="self-center text-xs text-slate-500">Load sample:</span>
          {INTENT_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onLoadSample(opt)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              {INTENT_LABELS[opt]}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
