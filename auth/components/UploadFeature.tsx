"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ImageIcon, UploadCloud, X } from "lucide-react";
import { Field, Spinner } from "@/app/components/ui/extra";
import { Button, cx } from "@/app/components/ui/ui";

// Same limits as the server (auth/actions/uploadActions.ts).
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024;

const KINDS = {
  logo: {
    name: "logo",
    label: "Business logo",
    help: "Square, at least 512 x 512 px. PNG, JPG, WEBP or GIF, up to 5 MB.",
    info: "Your logo shows on your card in the provider list, on your page and in messages. The edges can be cut off a little, so leave some space around it.",
    note: "Required",
  },
  cover: {
    name: "cover",
    label: "Cover image",
    help: "Wide, 1600 x 400 px works best. PNG, JPG, WEBP or GIF, up to 5 MB.",
    info: "Your cover shows at the top of your page. Phones cut off the sides and wide screens can cut off the top and bottom, so keep what matters in the middle.",
    note: "Optional",
  },
};

interface UploadFeatureProps {
  /** A square logo or a wide cover. */
  kind?: keyof typeof KINDS;
  onFileSelect: (file: File) => void;
  file?: File;
  fileUrl?: string;
  onRemove: () => void;
  disabled?: boolean;
  /** Shown in the file row while the upload runs, e.g. "Uploading logo...". */
  busyLabel?: string;
  /** The image already saved. Shown with a Replace button until a new file is picked. */
  currentUrl?: string | null;
  /** Adds a Remove button next to Replace. */
  onRemoveCurrent?: () => void;
}

const rowClass = "flex items-center gap-3 rounded-md border border-border bg-surface p-3";
const previewClass = "relative shrink-0 overflow-hidden rounded-md border border-border bg-surface-sunken";
const squareClass = `${previewClass} h-14 w-14`;
const wideClass = `${previewClass} aspect-4/1 w-full`;

/** Built from the kit FileUpload pattern (I10), which is a demo without props. */
export default function UploadFeature({
  kind = "logo",
  onFileSelect,
  file,
  fileUrl,
  onRemove,
  disabled,
  busyLabel,
  currentUrl,
  onRemoveCurrent,
}: UploadFeatureProps) {
  const { name, label, help, info, note } = KINDS[kind];
  const wide = kind === "cover";
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [localError, setLocalError] = useState<string>();

  const accept = (selected: File | undefined) => {
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setLocalError("Please choose a PNG, JPG, WEBP or GIF image.");
      return;
    }
    if (selected.size > MAX_SIZE) {
      setLocalError("That file is larger than 5 MB.");
      return;
    }
    setLocalError(undefined);
    onFileSelect(selected);
  };

  return (
    <Field
      label={label}
      help={help}
      info={info}
      error={localError}
      htmlFor={id}
    >
      <input
        ref={input}
        id={id}
        name={name}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {file && fileUrl ? (
        <div className={cx(rowClass, wide && "flex-wrap")}>
          <div className={wide ? wideClass : squareClass}>
            <Image
              src={fileUrl}
              alt={file.name || `Selected ${name}`}
              className="object-cover"
              fill
              sizes={wide ? "512px" : "56px"}
              unoptimized
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-foreground">{file.name}</div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              {busyLabel ? (
                <>
                  <Spinner size={12} />
                  {busyLabel}
                </>
              ) : (
                <>{(file.size / 1024).toFixed(0)} KB · ready to upload</>
              )}
            </div>
          </div>
          <Button
            variant="transparent"
            size="sm"
            iconOnly
            icon={X}
            aria-label="Remove selected image"
            disabled={disabled}
            onClick={() => {
              setLocalError(undefined);
              onRemove();
            }}
          />
        </div>
      ) : currentUrl ? (
        <div className={cx(rowClass, wide && "flex-wrap")}>
          <div className={wide ? wideClass : squareClass}>
            <Image
              src={currentUrl}
              alt={`Current ${name}`}
              className="object-cover"
              fill
              sizes={wide ? "512px" : "56px"}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-foreground">Current {name}</div>
            <div className="text-xs text-muted-foreground">Pick a new image to replace it.</div>
          </div>
          {onRemoveCurrent && (
            <Button size="sm" variant="transparent" disabled={disabled} onClick={onRemoveCurrent}>
              Remove
            </Button>
          )}
          <Button size="sm" disabled={disabled} onClick={() => input.current?.click()}>
            Replace
          </Button>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            if (!disabled) accept(e.dataTransfer.files?.[0]);
          }}
          className={cx(
            "flex w-full cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed px-4 py-6 text-center transition-colors",
            "outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
            "disabled:cursor-not-allowed disabled:opacity-60",
            drag ? "border-primary bg-primary-muted" : "border-border bg-surface-sunken hover:border-primary/60"
          )}
        >
          <UploadCloud className={cx("h-6 w-6", drag ? "text-primary" : "text-subtle")} />
          <span className="text-sm text-foreground">
            Drop your {name} here or <span className="font-medium text-primary">browse</span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <ImageIcon className="h-3 w-3" aria-hidden />
            {note}
          </span>
        </button>
      )}
    </Field>
  );
}
