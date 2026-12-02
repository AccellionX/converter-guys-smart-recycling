"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  ImagePlus,
  Loader2,
  ScanBarcode,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DEMO_SERIAL_HINTS } from "@/lib/mock-data";
import { useAppStore } from "@/store/use-app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

type Mode = "photo" | "serial";

export function IdentifyClient() {
  const router = useRouter();
  const params = useSearchParams();
  const hydrated = useHydrated();
  const identifyBySerial = useAppStore((s) => s.identifyBySerial);
  const identifyByPhoto = useAppStore((s) => s.identifyByPhoto);

  const [mode, setMode] = useState<Mode>("photo");
  const [serial, setSerial] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number } | null>(
    null
  );
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const next = params.get("mode") === "serial" ? "serial" : "photo";
    setMode(next);
  }, [params]);

  const canScanPhoto = Boolean(preview && fileMeta);

  const scanSteps = useMemo(
    () =>
      mode === "photo"
        ? ["Reading edges", "Matching shell shape", "Cross-checking catalog", "Building estimate"]
        : ["Normalizing stamp", "Catalog lookup", "Loading assay profile", "Building estimate"],
    [mode]
  );

  async function runSimulatedScan(runner: () => void) {
    setScanning(true);
    setScanProgress(0);
    for (let i = 0; i < scanSteps.length; i++) {
      setScanProgress(i);
      await new Promise((r) => setTimeout(r, 520 + i * 80));
    }
    runner();
    setScanning(false);
  }

  function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(String(reader.result));
      setFileMeta({ name: file.name, size: file.size });
    };
    reader.readAsDataURL(file);
  }

  function handlePhotoIdentify() {
    if (!fileMeta) return;
    void runSimulatedScan(() => {
      const result = identifyByPhoto({
        fileName: fileMeta.name,
        fileSize: fileMeta.size,
        photoDataUrl: preview ?? undefined,
      });
      toast.success("Simulated match ready");
      router.push(`/quote/${result.quote.id}`);
    });
  }

  function handleSerialIdentify() {
    void runSimulatedScan(() => {
      const result = identifyBySerial({ serial });
      if ("error" in result) {
        toast.error(result.error);
        setScanning(false);
        return;
      }
      toast.success("Catalog match found");
      router.push(`/quote/${result.quote.id}`);
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-4">
      <div>
        <Badge variant="secondary" className="mb-2 gap-1 rounded-full bg-copper/15 text-copper">
          <Sparkles className="size-3" />
          Simulated AI identification
        </Badge>
        <h1 className="font-heading text-3xl tracking-tight">Identify a converter</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a photo or enter the stamped serial. Matching and pricing are
          demo-simulated — clearly labeled throughout.
        </p>
      </div>

      <Tabs
        value={mode}
        onValueChange={(v) => setMode(v as Mode)}
        className="gap-4"
      >
        <TabsList className="grid h-11 w-full grid-cols-2 rounded-xl bg-secondary/80 p-1">
          <TabsTrigger value="photo" className="rounded-lg gap-1.5">
            <Camera className="size-3.5" />
            Photo
          </TabsTrigger>
          <TabsTrigger value="serial" className="rounded-lg gap-1.5">
            <ScanBarcode className="size-3.5" />
            Serial
          </TabsTrigger>
        </TabsList>

        <TabsContent value="photo" className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-dashed border-border bg-card/70">
            {preview ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Converter preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setFileMeta(null);
                  }}
                  className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm"
                  aria-label="Remove photo"
                >
                  <X className="size-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center"
              >
                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-copper">
                  <ImagePlus className="size-6" />
                </div>
                <div>
                  <p className="font-medium">Add converter photo</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Camera or gallery · any clear angle works for this demo
                  </p>
                </div>
              </button>
            )}

            <AnimatePresence>
              {scanning && mode === "photo" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-primary/55 backdrop-blur-[2px]"
                >
                  <div className="absolute inset-x-6 top-0 h-0.5 bg-copper/80 scan-line shadow-[0_0_12px_rgb(196,122,58)]" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
                    <div className="relative">
                      <div className="pulse-ring absolute inset-0 rounded-full border border-copper" />
                      <Loader2 className="size-10 animate-spin text-copper" />
                    </div>
                    <p className="font-heading text-xl">{scanSteps[scanProgress]}</p>
                    <p className="text-xs text-white/70">Simulated vision pipeline</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-11 flex-1 rounded-xl"
              onClick={() => inputRef.current?.click()}
            >
              {preview ? "Replace photo" : "Choose photo"}
            </Button>
            <Button
              className="h-11 flex-1 rounded-xl bg-copper text-copper-foreground hover:bg-copper/90"
              disabled={!canScanPhoto || scanning || !hydrated}
              onClick={handlePhotoIdentify}
            >
              {scanning ? <Loader2 className="size-4 animate-spin" /> : "Identify"}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="serial" className="space-y-4">
          <div className="metal-panel space-y-3 rounded-2xl p-4">
            <div className="space-y-2">
              <Label htmlFor="serial">Stamped serial / OEM code</Label>
              <Input
                id="serial"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
                placeholder="e.g. 25317499 or DM5Z-5E212-B"
                className="h-12 rounded-xl bg-background/80 font-mono text-base"
                disabled={scanning}
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Try a demo serial
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_SERIAL_HINTS.map((hint) => (
                  <button
                    key={hint}
                    type="button"
                    onClick={() => setSerial(hint)}
                    className="rounded-full border border-border bg-background/80 px-3 py-1 font-mono text-xs hover:border-copper/50"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Button
            className="h-12 w-full rounded-xl bg-primary text-primary-foreground"
            disabled={!serial.trim() || scanning || !hydrated}
            onClick={handleSerialIdentify}
          >
            {scanning ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {scanSteps[scanProgress]}
              </>
            ) : (
              "Look up serial"
            )}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
