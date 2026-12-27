import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { CheckCircle2, ImagePlus, Loader2, Upload } from 'lucide-react';
import { adminApi } from '../../lib/adminApi';

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  folder?: string;
  required?: boolean;
  onChange: (url: string) => void;
  onToast?: (msg: string) => void;
}

export function ImageUploadField({
  label = 'Main Product Image',
  value,
  folder = 'sunflora-products',
  required = false,
  onChange,
  onToast,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [provider, setProvider] = useState<'cloudinary' | 'local' | null>(null);
  const [err, setErr] = useState('');

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    setErr('');
    if (!file.type.startsWith('image/')) {
      setErr('Please choose an image file (JPG, PNG, WebP, GIF, AVIF).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('Image size must be 5 MB or less.');
      return;
    }
    setUploading(true);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    }).catch(() => '');

    if (!dataUrl) {
      setUploading(false);
      setErr('Could not read selected image.');
      return;
    }

    const res = await adminApi.uploadImage({ dataUrl, filename: file.name, folder });
    setUploading(false);
    if (!res.ok || !res.data?.url) {
      setErr(res.error || 'Upload failed.');
      return;
    }
    onChange(res.data.url);
    setProvider(res.data.provider);
    onToast?.(
      res.data.provider === 'cloudinary'
        ? 'Uploaded to Cloudinary CDN!'
        : 'Photo uploaded & saved locally!'
    );
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFile(e.target.files?.[0]);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="font-medium text-[#192238]">
          {label} {required ? '*' : ''}
        </label>
        {provider && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF6F2] px-2 py-0.5 text-[10px] font-semibold text-[#35725B]">
            <CheckCircle2 className="h-3 w-3" />
            {provider === 'cloudinary' ? 'Cloudinary' : 'Uploaded'}
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-wrap items-center gap-3 rounded-xl border border-dashed p-3 transition-colors ${
          dragging
            ? 'border-[#243B73] bg-[#EEF3FE]'
            : 'border-[#D5D7D2] bg-white hover:border-[#628DEB]'
        }`}
      >
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E9EAE7] bg-[#F5F5F0]">
          {value ? (
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#858B98]">
              <ImagePlus className="h-5 w-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#243B73] px-3 text-[11px] font-medium text-white transition-colors hover:bg-[#1b2e5a] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? 'Uploading…' : 'Upload Photo'}</span>
            </button>
            <span className="text-[11px] text-[#858B98]">Drag &amp; drop or paste URL below (max 5 MB)</span>
          </div>
          <input
            required={required}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setProvider(null);
            }}
            placeholder="/uploads/... or https://..."
            className="h-8 w-full rounded-lg border border-[#E9EAE7] bg-[#F5F5F0]/60 px-2.5 text-[11.5px] text-[#192238] focus:border-[#243B73] focus:bg-white focus:outline-none"
          />
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          onChange={onPick}
          className="hidden"
        />
      </div>

      {err && <p className="text-[11px] font-medium text-[#B43E54]">{err}</p>}
    </div>
  );
}
