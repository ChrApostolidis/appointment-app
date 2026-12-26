/** Small "New" tag in the corner of the image or cover of a provider nobody has rated yet. The parent must be positioned. */
export default function NewTag() {
  return (
    <span className="absolute top-2 left-2 rounded-[5px] border border-border bg-surface px-1.5 text-xs leading-5 font-medium text-foreground">
      New
    </span>
  );
}
