import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/store/useStore";
import { Loader2, X, Upload, ImageIcon, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ImageUploadProps {
  bucket: "listings" | "avatars";
  maxFiles?: number;
  onUpload: (urls: string[]) => void;
  existingUrls?: string[];
  className?: string;
  label?: string;
  circular?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

const ImageUpload = ({ bucket, maxFiles = 5, onUpload, existingUrls = [], className = "", label = "Upload Photos", circular = false }: ImageUploadProps) => {
  const { currentUser, showToast } = useStore();
  const [previews, setPreviews] = useState<string[]>(existingUrls);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const uploadFiles = useCallback(async (files: File[]) => {
    if (!currentUser) {
      showToast("Authentication required for upload.", "error");
      return;
    }

    const validFiles = files.filter(f => {
      if (!ALLOWED_MIME_TYPES.includes(f.type)) {
        showToast(`Format rejected: ${f.name}. Only JPG, PNG, WEBP allowed.`, "error");
        return false;
      }
      if (f.size > MAX_FILE_SIZE) {
        showToast(`File too large: ${f.name}. Maximum size is 5MB.`, "error");
        return false;
      }
      return true;
    });

    const remaining = maxFiles - previews.length;
    const toUpload = validFiles.slice(0, remaining);
    if (toUpload.length === 0) return;

    setUploading(true);
    setProgress(0);
    const newUrls: string[] = [];

    for (let i = 0; i < toUpload.length; i++) {
      const file = toUpload[i];
      const ext = file.name.split(".").pop();
      const path = `${currentUser.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
      if (error) {
        showToast("Asset upload failure.", "error");
        console.error("Upload error:", error);
        continue;
      }

      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
      newUrls.push(urlData.publicUrl);
      setProgress(Math.round(((i + 1) / toUpload.length) * 100));
    }

    const updated = [...previews, ...newUrls];
    setPreviews(updated);
    onUpload(updated);
    setUploading(false);
    setProgress(0);
    showToast(`${newUrls.length} asset(s) integrated.`, "success");
  }, [currentUser, bucket, maxFiles, previews, onUpload, showToast]);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) uploadFiles(Array.from(e.target.files));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) uploadFiles(Array.from(e.dataTransfer.files));
  };

  const removeImage = (idx: number) => {
    const updated = previews.filter((_, i) => i !== idx);
    setPreviews(updated);
    onUpload(updated);
  };

  if (circular) {
    return (
      <div className={`flex flex-col items-center gap-4 ${className}`}>
        <div
          onClick={() => inputRef.current?.click()}
          className="w-24 h-24 rounded-full border-2 border-dashed border-white/10 hover:border-primary/50 cursor-pointer overflow-hidden flex items-center justify-center bg-white/5 transition-all relative group shadow-2xl"
        >
          {previews.length > 0 ? (
            <img src={previews[0]} alt="Avatar" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          ) : (
            <div className="flex flex-col items-center gap-1">
              <Plus size={20} className="text-primary/60" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm flex flex-col items-center justify-center">
              <Loader2 className="animate-spin text-primary mb-1" size={16} />
              <span className="text-[10px] font-black">{progress}%</span>
            </div>
          )}
        </div>
        <button type="button" onClick={() => inputRef.current?.click()} className="text-[10px] text-mist font-black uppercase tracking-widest hover:text-primary transition-colors">
          {previews.length > 0 ? "Refine Portrait" : "Upload Portrait"}
        </button>
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFiles} className="hidden" />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-3">
        <label className="text-[10px] font-black uppercase tracking-widest text-mist ml-1">{label}</label>
        <Badge variant="outline" className="bg-white/5 border-white/10 text-[9px] font-black px-2 py-0.5">
          {previews.length} / {maxFiles}
        </Badge>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => previews.length < maxFiles && inputRef.current?.click()}
        className={`relative h-32 border-2 border-dashed rounded-[1.5rem] bg-white/[0.02] flex flex-col items-center justify-center transition-all duration-300 group overflow-hidden ${
          dragOver ? "border-primary bg-primary/5 scale-[0.98]" : "border-white/10 hover:border-primary/30"
        } ${previews.length >= maxFiles ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-primary animate-pulse">Syncing... {progress}%</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 group-hover:translate-y-[-2px] transition-transform">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-mist group-hover:text-primary transition-colors">
              <Upload size={18} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-mist/60 group-hover:text-mist transition-colors">
              Drop Assets or Browse
            </span>
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />

      {previews.length > 0 && (
        <div className="flex gap-3 mt-6 flex-wrap">
          {previews.map((url, i) => (
            <div key={i} className="relative w-20 h-20 rounded-2xl overflow-hidden border border-white/10 group shadow-lg hover:border-primary/50 transition-all duration-300">
              <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-zinc-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                  className="w-8 h-8 rounded-full bg-destructive/90 text-white flex items-center justify-center hover:bg-destructive transition-colors backdrop-blur-sm"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
          {previews.length < maxFiles && !uploading && (
             <div 
               onClick={() => inputRef.current?.click()}
               className="w-20 h-20 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center text-mist/40 hover:text-primary/60 hover:border-primary/20 cursor-pointer transition-all"
             >
               <Plus size={20} />
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
