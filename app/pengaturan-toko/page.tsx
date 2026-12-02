"use client";

import { useEffect, useState } from "react";
import { Button } from "flowbite-react";
import TitleContent from "../components/contents/title";
import BaseInput from "../components/input/BaseInput";
import BaseTextarea from "../components/input/BaseTextArea";
import {
  PengaturanToko,
  usePengaturanTokoStore,
} from "../stores/pengaturanTokoStore";

// Logo diperkecil di browser sebelum disimpan, supaya ringan untuk
// struk printer thermal (lebar kertas 58mm ≈ 384 titik).
const LOGO_MAX_WIDTH = 300;

function resizeLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid"));
      img.onload = () => {
        const scale = Math.min(1, LOGO_MAX_WIDTH / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d")!;
        // Latar putih: area transparan tercetak hitam di printer thermal.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const EMPTY: PengaturanToko = {
  namaToko: "",
  alamat: "",
  telepon: "",
  logo: null,
  catatanStruk: "",
};

export default function PengaturanTokoPage() {
  const { data, isLoading, fetchPengaturan, savePengaturan } =
    usePengaturanTokoStore();
  const [form, setForm] = useState<PengaturanToko>(EMPTY);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchPengaturan();
  }, [fetchPengaturan]);

  useEffect(() => {
    if (data) {
      setForm({
        namaToko: data.namaToko ?? "",
        alamat: data.alamat ?? "",
        telepon: data.telepon ?? "",
        logo: data.logo,
        catatanStruk: data.catatanStruk ?? "",
      });
    }
  }, [data]);

  const setField = (key: keyof PengaturanToko, value: string | null) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      setField("logo", await resizeLogo(file));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await savePengaturan(form);
      setSuccess("Pengaturan toko berhasil disimpan");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div>
      <TitleContent title="Pengaturan Toko" />
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        Identitas ini dipakai di dashboard, struk, dan aplikasi kasir.
      </p>

      <form
        onSubmit={handleSubmit}
        className="max-w-xl space-y-4 rounded-lg bg-white p-6 shadow dark:bg-gray-800"
      >
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        {success && (
          <p className="text-sm text-green-600 dark:text-green-400">
            {success}
          </p>
        )}

        <BaseInput
          label="Nama Toko"
          value={form.namaToko}
          onChange={(e) => setField("namaToko", e.target.value)}
          required
        />
        <BaseTextarea
          label="Alamat"
          rows={3}
          value={form.alamat ?? ""}
          onChange={(e) => setField("alamat", e.target.value)}
        />
        <BaseInput
          label="Telepon"
          value={form.telepon ?? ""}
          onChange={(e) => setField("telepon", e.target.value)}
        />
        <BaseTextarea
          label="Catatan di bawah struk"
          rows={3}
          helperText="Contoh: TERIMA KASIH. Satu baris per kalimat."
          value={form.catatanStruk ?? ""}
          onChange={(e) => setField("catatanStruk", e.target.value)}
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-white">
            Logo (PNG/JPG)
          </span>
          {form.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.logo}
              alt="Logo toko"
              className="mb-2 h-20 w-auto rounded border border-gray-200 bg-white p-1"
            />
          )}
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleLogo}
              className="text-sm text-gray-900 dark:text-white"
            />
            {form.logo && (
              <Button
                size="xs"
                color="light"
                onClick={() => setField("logo", null)}
              >
                Hapus logo
              </Button>
            )}
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Gunakan logo hitam-putih agar jelas di printer thermal.
          </p>
        </div>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Menyimpan..." : "Simpan"}
        </Button>
      </form>
    </div>
  );
}
