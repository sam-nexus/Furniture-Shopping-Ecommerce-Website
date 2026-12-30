import { imageUrl } from '../lib/format';

export default function Photo({ variant, alt }) {
  const src = imageUrl(variant);
  return (
    <div className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-[#eee5dc] text-sm text-[#6b5a50]">
      {src ? <img src={src} alt={alt} className="size-full object-contain" /> : 'No photo yet'}
    </div>
  );
}