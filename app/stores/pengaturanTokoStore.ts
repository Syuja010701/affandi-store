import { create } from "zustand";

export interface PengaturanToko {
  namaToko: string;
  alamat: string | null;
  telepon: string | null;
  logo: string | null;
  catatanStruk: string | null;
}

interface PengaturanTokoState {
  data: PengaturanToko | null;
  isLoading: boolean;
  fetchPengaturan: () => Promise<void>;
  savePengaturan: (payload: PengaturanToko) => Promise<void>;
}

export const usePengaturanTokoStore = create<PengaturanTokoState>((set) => ({
  data: null,
  isLoading: false,

  fetchPengaturan: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/pengaturan-toko");
      if (!res.ok) throw new Error("Gagal mengambil pengaturan toko");
      set({ data: await res.json() });
    } catch (err) {
      console.error(err);
    } finally {
      set({ isLoading: false });
    }
  },

  savePengaturan: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/pengaturan-toko", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan pengaturan");
      set({ data: json });
    } finally {
      set({ isLoading: false });
    }
  },
}));
