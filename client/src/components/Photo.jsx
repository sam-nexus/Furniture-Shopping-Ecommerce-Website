import { imageUrl } from '../lib/format';

export default function Photo({ variant, alt }) {
  const src = imageUrl(variant);
  return (
    <div className="grid aspect-square place-items-center overflow-hidden rounded-[10px] bg-soft text-sm text-muted">
      {src ? <img src={src} alt={alt} className="size-full object-contain" /> : 'No photo yet'}
    </div>
  );
}