import { useCompanyList } from "@/hooks/use-company-list";
import { getKebutuhanTraining } from "@/lib/services/perusahaan-kebutuhan-training.service";

export function useKebutuhanTraining(page: number, search: string, kodeTraining: string, limit = 10) {
  return useCompanyList(getKebutuhanTraining, { page, limit, search, kodeTraining }, Boolean(kodeTraining));
}
