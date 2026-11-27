import { apiClient } from "./api";
import { OfferLetterItem, CreateOfferPayload, OfferStatus } from "@/types/offer";
import { ApiResponse } from "@/types/common";

export const offerService = {
  async getOffers(params: {
    search?: string;
    status?: string;
    companyId?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    data: OfferLetterItem[];
    total: number;
    pendingCount?: number;
    onboardedCount?: number;
  }> {
    try {
      const response = await apiClient.get<ApiResponse<OfferLetterItem[]>>("/offers", {
        params: {
          search: params.search,
          status: params.status !== "all" ? params.status : undefined,
          companyId: params.companyId,
          page: params.page || 1,
          limit: params.limit || 20,
        },
      });
      const meta = response.data?.meta as any;
      return {
        data: response.data?.data || [],
        total: Number(meta?.total) || (response.data?.data ? response.data.data.length : 0),
        pendingCount: meta?.pendingCount !== undefined ? Number(meta.pendingCount) : undefined,
        onboardedCount: meta?.onboardedCount !== undefined ? Number(meta.onboardedCount) : undefined,
      };
    } catch {
      return { data: [], total: 0, pendingCount: 0, onboardedCount: 0 };
    }
  },

  async getOfferById(id: string): Promise<OfferLetterItem> {
    const response = await apiClient.get<ApiResponse<OfferLetterItem>>(`/offers/${id}`);
    return response.data.data;
  },

  async createOffer(payload: CreateOfferPayload): Promise<OfferLetterItem> {
    const response = await apiClient.post<ApiResponse<OfferLetterItem>>("/offers", payload);
    return response.data.data;
  },

  async updateOfferStatus(id: string, status: OfferStatus): Promise<OfferLetterItem> {
    const response = await apiClient.patch<ApiResponse<OfferLetterItem>>(`/offers/${id}/status`, {
      status,
    });
    return response.data.data;
  },

  async deleteOffer(id: string): Promise<boolean> {
    await apiClient.delete(`/offers/${id}`);
    return true;
  },
};
