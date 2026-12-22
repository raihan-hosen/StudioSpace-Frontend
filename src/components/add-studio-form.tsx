"use client";

import { CheckCircle2, LoaderCircle, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { useAuth } from "@/components/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiRequestError } from "@/lib/api";
import { createStudioRequest, updateStudioRequest, uploadStudioImage } from "@/lib/studio-api";
import {
  createStudioSchema,
  STUDIO_CATEGORIES,
  STUDIO_CATEGORY_LABELS,
  type StudioCategory,
} from "@/shared";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const COMMON_AMENITIES = [
  "Wi-Fi",
  "Cyc wall",
  "Lighting kit",
  "Parking",
  "Green room",
  "Kitchenette",
  "Changing room",
  "Elevator",
];

interface FormValues {
  title: string;
  category: StudioCategory;
  hourlyRate: string;
  securityDeposit: string;
  maxCapacity: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  overview: string;
  imageUrl: string;
}

/** Owner record passed to the edit form. */
export interface StudioFormInitial {
  title: string;
  category: StudioCategory;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: { address: string; city: string; country: string; postalCode?: string };
  overview: string;
  imageUrl?: string;
  gallery: string[];
  amenities: string[];
  isActive: boolean;
}

const INITIAL: FormValues = {
  title: "",
  category: "photography",
  hourlyRate: "",
  securityDeposit: "",
  maxCapacity: "",
  address: "",
  city: "",
  country: "US",
  postalCode: "",
  overview: "",
  imageUrl: "",
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function StudioForm({
  mode = "create",
  studioId,
  initial,
}: {
  mode?: "create" | "edit";
  studioId?: string;
  initial?: StudioFormInitial;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const editing = mode === "edit" && Boolean(studioId);

  const [values, setValues] = useState<FormValues>(() =>
    initial
      ? {
          title: initial.title,
          category: initial.category,
          hourlyRate: String(initial.hourlyRate),
          securityDeposit: String(initial.securityDeposit),
          maxCapacity: String(initial.maxCapacity),
          address: initial.location.address,
          city: initial.location.city,
          country: initial.location.country,
          postalCode: initial.location.postalCode ?? "",
          overview: initial.overview,
          imageUrl: initial.imageUrl ?? "",
        }
      : INITIAL,
  );
  const [imagePreview, setImagePreview] = useState<string | null>(initial?.imageUrl ?? null);
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [galleryUrl, setGalleryUrl] = useState("");
  const [amenities, setAmenities] = useState<string[]>(initial?.amenities ?? []);
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [amenityInput, setAmenityInput] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  if (!user) return null;

  const busy = uploading || submitting;

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]): void {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  function fieldError(path: string): string | undefined {
    return fieldErrors[path];
  }

  async function handlePrimaryFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Choose an image file (PNG, JPEG, WebP or GIF).");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      setImagePreview(dataUrl);
      const { url } = await uploadStudioImage({ image: dataUrl, name: file.name });
      update("imageUrl", url);
      setImagePreview(url);
    } catch (error: unknown) {
      setUploadError(errorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleGalleryFiles(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error("Every gallery file must be an image.");
        if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 5 MB or smaller.");
        const { url } = await uploadStudioImage({
          image: await fileToDataUrl(file),
          name: file.name,
        });
        setGallery((previous) => [...previous, url]);
      }
    } catch (error: unknown) {
      setUploadError(errorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function addGalleryUrl(): void {
    const value = galleryUrl.trim();
    if (!/^https?:\/\//i.test(value) && !value.startsWith("/")) {
      setUploadError("Gallery URL must be an http(s) URL or a path starting with /.");
      return;
    }
    setGallery((previous) => [...previous, value]);
    setGalleryUrl("");
    setUploadError(null);
  }

  function toggleAmenity(amenity: string): void {
    setAmenities((previous) =>
      previous.includes(amenity)
        ? previous.filter((item) => item !== amenity)
        : [...previous, amenity],
    );
  }

  function addAmenity(): void {
    const value = amenityInput.trim();
    if (!value) return;
    setAmenities((previous) => (previous.includes(value) ? previous : [...previous, value]));
    setAmenityInput("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (busy) return;
    setFormError(null);
    setFieldErrors({});

    const numericErrors: Record<string, string> = {};
    if (!values.hourlyRate) numericErrors.hourlyRate = "Hourly rate is required";
    if (!values.securityDeposit) numericErrors.securityDeposit = "Security deposit is required";
    if (!values.maxCapacity) numericErrors.maxCapacity = "Capacity is required";
    if (Object.keys(numericErrors).length > 0) {
      setFieldErrors(numericErrors);
      setFormError("Please fill in the required numbers.");
      return;
    }

    const parsed = createStudioSchema.safeParse({
      title: values.title,
      category: values.category,
      hourlyRate: Number(values.hourlyRate),
      securityDeposit: Number(values.securityDeposit),
      maxCapacity: Number(values.maxCapacity),
      location: {
        address: values.address,
        city: values.city,
        country: values.country,
        ...(values.postalCode ? { postalCode: values.postalCode } : {}),
      },
      ...(values.imageUrl ? { imageUrl: values.imageUrl } : {}),
      gallery,
      amenities,
      overview: values.overview,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.map(String).join(".") || "form";
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      setFormError("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const studio =
        editing && studioId
          ? await updateStudioRequest(studioId, { ...parsed.data, isActive })
          : await createStudioRequest(parsed.data);
      setSuccess(
        editing
          ? `“${studio.title}” was updated. Taking you to My Listings…`
          : `“${studio.title}” was created. Taking you to My Listings…`,
      );
      setTimeout(() => router.push("/my-listings"), 1400);
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        if (error.status === 401) {
          const redirect = editing && studioId ? `/studios/edit/${studioId}` : "/add-studio";
          router.push(`/login?redirect=${encodeURIComponent(redirect)}`);
          return;
        }
        setFormError(error.message);
        if (error.details) {
          const next: Record<string, string> = {};
          for (const detail of error.details) {
            if (detail.path && !next[detail.path]) next[detail.path] = detail.message;
          }
          setFieldErrors(next);
        }
      } else {
        setFormError(errorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  const preview = imagePreview ?? values.imageUrl ?? null;

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate className="mt-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10">
        <div className="flex flex-col gap-6">
          {/* Host (read-only) */}
          <section
            aria-labelledby="host-heading"
            className="rounded-lg border border-line bg-paper p-6 shadow-card"
          >
            <h2 id="host-heading" className="eyebrow text-muted">
              Host details
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <UserAvatar name={user.name} src={user.avatarUrl} className="size-12 text-base" />
              <div className="min-w-0">
                <p className="truncate font-display text-2xl leading-none tracking-[-0.02em] text-ink">
                  {user.name}
                </p>
                <p className="mt-1.5 truncate text-sm text-muted">{user.email}</p>
              </div>
            </div>
            <p className="mt-4 border-t border-line pt-4 text-xs leading-relaxed text-muted">
              Owner identity is taken from your signed-in session and cannot be edited here.
            </p>
          </section>

          {/* Basics */}
          <section
            aria-labelledby="basics-heading"
            className="rounded-lg border border-line bg-paper p-6 shadow-card"
          >
            <h2 id="basics-heading" className="eyebrow text-muted">
              The basics
            </h2>
            <div className="mt-5 grid gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="studio-title" className="text-sm font-semibold text-ink">
                  Studio title
                </label>
                <Input
                  id="studio-title"
                  value={values.title}
                  onChange={(event) => update("title", event.target.value)}
                  placeholder="Northlight Loft"
                  aria-invalid={Boolean(fieldError("title"))}
                />
                {fieldError("title") ? <p className="text-xs text-danger">{fieldError("title")}</p> : null}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-semibold text-ink">Category</span>
                  <Select
                    value={values.category}
                    onValueChange={(value) => update("category", value as StudioCategory)}
                  >
                    <SelectTrigger aria-label="Category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STUDIO_CATEGORIES.map((option) => (
                        <SelectItem key={option} value={option}>
                          {STUDIO_CATEGORY_LABELS[option]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldError("category") ? (
                    <p className="text-xs text-danger">{fieldError("category")}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="studio-capacity" className="text-sm font-semibold text-ink">
                    Max capacity
                  </label>
                  <Input
                    id="studio-capacity"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={values.maxCapacity}
                    onChange={(event) => update("maxCapacity", event.target.value)}
                    aria-invalid={Boolean(fieldError("maxCapacity"))}
                  />
                  {fieldError("maxCapacity") ? (
                    <p className="text-xs text-danger">{fieldError("maxCapacity")}</p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="studio-rate" className="text-sm font-semibold text-ink">
                    Hourly rate (USD)
                  </label>
                  <Input
                    id="studio-rate"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={values.hourlyRate}
                    onChange={(event) => update("hourlyRate", event.target.value)}
                    aria-invalid={Boolean(fieldError("hourlyRate"))}
                  />
                  {fieldError("hourlyRate") ? (
                    <p className="text-xs text-danger">{fieldError("hourlyRate")}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="studio-deposit" className="text-sm font-semibold text-ink">
                    Security deposit (USD)
                  </label>
                  <Input
                    id="studio-deposit"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={values.securityDeposit}
                    onChange={(event) => update("securityDeposit", event.target.value)}
                    aria-invalid={Boolean(fieldError("securityDeposit"))}
                  />
                  {fieldError("securityDeposit") ? (
                    <p className="text-xs text-danger">{fieldError("securityDeposit")}</p>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          {/* Location */}
          <section
            aria-labelledby="location-heading"
            className="rounded-lg border border-line bg-paper p-6 shadow-card"
          >
            <h2 id="location-heading" className="eyebrow text-muted">
              Location
            </h2>
            <div className="mt-5 grid gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="studio-address" className="text-sm font-semibold text-ink">
                  Street address
                </label>
                <Input
                  id="studio-address"
                  value={values.address}
                  onChange={(event) => update("address", event.target.value)}
                  aria-invalid={Boolean(fieldError("location.address"))}
                />
                {fieldError("location.address") ? (
                  <p className="text-xs text-danger">{fieldError("location.address")}</p>
                ) : null}
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                <div className="flex flex-col gap-2 sm:col-span-1">
                  <label htmlFor="studio-city" className="text-sm font-semibold text-ink">
                    City
                  </label>
                  <Input
                    id="studio-city"
                    value={values.city}
                    onChange={(event) => update("city", event.target.value)}
                    aria-invalid={Boolean(fieldError("location.city"))}
                  />
                  {fieldError("location.city") ? (
                    <p className="text-xs text-danger">{fieldError("location.city")}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="studio-country" className="text-sm font-semibold text-ink">
                    Country (ISO-2)
                  </label>
                  <Input
                    id="studio-country"
                    maxLength={2}
                    value={values.country}
                    onChange={(event) => update("country", event.target.value.toUpperCase())}
                    aria-invalid={Boolean(fieldError("location.country"))}
                  />
                  {fieldError("location.country") ? (
                    <p className="text-xs text-danger">{fieldError("location.country")}</p>
                  ) : null}
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="studio-postal" className="text-sm font-semibold text-ink">
                    Postal code
                  </label>
                  <Input
                    id="studio-postal"
                    value={values.postalCode}
                    onChange={(event) => update("postalCode", event.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Images */}
          <section
            aria-labelledby="images-heading"
            className="rounded-lg border border-line bg-paper p-6 shadow-card"
          >
            <h2 id="images-heading" className="eyebrow text-muted">
              Images
            </h2>
            <div className="mt-5 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="studio-image" className="text-sm font-semibold text-ink">
                  Cover image
                </label>
                <Input
                  id="studio-image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(event) => void handlePrimaryFile(event)}
                  disabled={busy}
                />
                <p className="text-xs text-muted">PNG, JPEG, WebP or GIF · max 5 MB.</p>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="studio-image-url" className="text-sm font-semibold text-ink">
                  …or paste an image URL
                </label>
                <Input
                  id="studio-image-url"
                  value={values.imageUrl}
                  onChange={(event) => {
                    update("imageUrl", event.target.value);
                    setImagePreview(null);
                  }}
                  placeholder="https://… or /images/studio.jpg"
                  aria-invalid={Boolean(fieldError("imageUrl"))}
                />
                {fieldError("imageUrl") ? (
                  <p className="text-xs text-danger">{fieldError("imageUrl")}</p>
                ) : null}
              </div>

              {preview ? (
                <div className="relative aspect-[16/10] w-full max-w-md overflow-hidden rounded-md border border-line bg-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element -- preview may be a local data URL or any CDN host */}
                  <img src={preview} alt="Cover preview" className="h-full w-full object-cover" />
                  {uploading ? (
                    <span className="absolute inset-0 grid place-items-center bg-night/50 text-cream">
                      <LoaderCircle className="size-6 animate-spin" aria-label="Uploading image" />
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="border-t border-line pt-5">
                <p className="text-sm font-semibold text-ink">Gallery</p>
                <div className="mt-2 flex flex-col gap-2">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    multiple
                    onChange={(event) => void handleGalleryFiles(event)}
                    disabled={busy}
                    aria-label="Upload gallery images"
                  />
                  <div className="flex gap-2">
                    <Input
                      value={galleryUrl}
                      onChange={(event) => setGalleryUrl(event.target.value)}
                      placeholder="Or add a gallery image URL"
                      aria-label="Gallery image URL"
                    />
                    <Button type="button" variant="outline" onClick={addGalleryUrl} disabled={busy}>
                      <Plus aria-hidden="true" />
                      Add
                    </Button>
                  </div>
                </div>
                {gallery.length > 0 ? (
                  <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {gallery.map((src, index) => (
                      <li key={`${src}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-md border border-line">
                        {/* eslint-disable-next-line @next/next/no-img-element -- gallery entries may point at any CDN host */}
                        <img src={src} alt={`Gallery image ${index + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          aria-label={`Remove gallery image ${index + 1}`}
                          onClick={() => setGallery((previous) => previous.filter((_, i) => i !== index))}
                          className="absolute right-1 top-1 inline-grid size-6 place-items-center rounded-full bg-night/70 text-cream"
                        >
                          <X className="size-3" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {uploadError ? (
                <p role="alert" className="rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
                  {uploadError}
                </p>
              ) : null}
            </div>
          </section>

          {/* Amenities */}
          <section
            aria-labelledby="amenities-heading"
            className="rounded-lg border border-line bg-paper p-6 shadow-card"
          >
            <h2 id="amenities-heading" className="eyebrow text-muted">
              Amenities
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {COMMON_AMENITIES.map((amenity) => {
                const selected = amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleAmenity(amenity)}
                    className={
                      selected
                        ? "rounded-pill border border-ink bg-ink px-3.5 py-1.5 text-sm text-cream"
                        : "rounded-pill border border-line px-3.5 py-1.5 text-sm text-ink-soft hover:border-line-strong"
                    }
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex gap-2">
              <Input
                value={amenityInput}
                onChange={(event) => setAmenityInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addAmenity();
                  }
                }}
                placeholder="Add another amenity"
                aria-label="Add amenity"
              />
              <Button type="button" variant="outline" onClick={addAmenity}>
                Add
              </Button>
            </div>
            {amenities.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {amenities.map((amenity) => (
                  <li key={amenity} className="inline-flex items-center gap-1.5 rounded-pill bg-canvas px-3 py-1.5 text-sm text-ink-soft">
                    {amenity}
                    <button
                      type="button"
                      aria-label={`Remove ${amenity}`}
                      onClick={() => toggleAmenity(amenity)}
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {fieldError("amenities") ? (
              <p className="mt-2 text-xs text-danger">{fieldError("amenities")}</p>
            ) : null}
          </section>

          {/* Description */}
          <section
            aria-labelledby="description-heading"
            className="rounded-lg border border-line bg-paper p-6 shadow-card"
          >
            <h2 id="description-heading" className="eyebrow text-muted">
              Description
            </h2>
            <div className="mt-4 flex flex-col gap-2">
              <label htmlFor="studio-overview" className="text-sm font-semibold text-ink">
                Tell creators about the space
              </label>
              <textarea
                id="studio-overview"
                rows={6}
                value={values.overview}
                onChange={(event) => update("overview", event.target.value)}
                aria-invalid={Boolean(fieldError("overview"))}
                className="w-full rounded-md border border-line-strong/70 bg-paper px-3.5 py-3 text-sm text-ink transition-colors placeholder:text-muted/65 hover:border-line-strong focus-visible:border-ink aria-invalid:border-danger"
                placeholder="Light, scale, character, access notes and what the space is best for."
              />
              {fieldError("overview") ? (
                <p className="text-xs text-danger">{fieldError("overview")}</p>
              ) : null}
            </div>
          </section>
        </div>

        {/* Summary / submit */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-lg border border-line bg-paper p-6 shadow-card">
            <p className="eyebrow text-muted">{editing ? "Edit listing" : "New listing"}</p>
            <p className="mt-3 font-display text-3xl leading-none tracking-[-0.02em] text-ink">
              {values.title.trim() || "Untitled studio"}
            </p>
            <p className="mt-2 text-sm text-muted">
              {STUDIO_CATEGORY_LABELS[values.category]} · {values.city || "City TBD"}
            </p>

            <dl className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Hourly rate</dt>
                <dd className="font-semibold text-ink">
                  {values.hourlyRate ? `$${values.hourlyRate}` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Deposit</dt>
                <dd className="font-semibold text-ink">
                  {values.securityDeposit ? `$${values.securityDeposit}` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Capacity</dt>
                <dd className="font-semibold text-ink">{values.maxCapacity || "—"}</dd>
              </div>
            </dl>

            {formError ? (
              <p role="alert" className="mt-4 rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
                {formError}
              </p>
            ) : null}
            {success ? (
              <p role="status" className="mt-4 flex items-start gap-2 rounded-md border border-success/30 bg-success/[0.08] px-4 py-3 text-sm text-ink">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {success}
              </p>
            ) : null}

            {editing ? (
              <label className="mt-4 flex items-start gap-2 text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="mt-0.5 size-4 accent-ink"
                />
                <span>
                  Listing is active
                  <span className="block text-xs text-muted">
                    Inactive listings stay here but are hidden from Explore and booking.
                  </span>
                </span>
              </label>
            ) : null}

            <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy || Boolean(success)}>
              {uploading ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Uploading…
                </>
              ) : submitting ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Creating listing…
                </>
              ) : editing ? (
                "Save changes"
              ) : (
                "Create studio"
              )}
            </Button>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted">
              Your name and email come from your session. Rating starts at 0 until reviews arrive.
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}

/** Create-mode wrapper used by /add-studio. */
export function AddStudioForm() {
  return <StudioForm mode="create" />;
}
