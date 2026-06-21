import { create } from 'zustand';
import { mockStores, mockCases, mockTemplates, mockRectifications, mockDoctors, mockStoreRankings, mockDoctorRankings, mockMonthlyReport } from '@/data';
import type { Store, CaseItem, Template, Rectification, Doctor, QualityScore, MonthlyReport, Photo } from '@/types';

interface AppState {
  stores: Store[];
  cases: CaseItem[];
  templates: Template[];
  rectifications: Rectification[];
  doctors: Doctor[];
  storeRankings: QualityScore[];
  doctorRankings: QualityScore[];
  monthlyReport: MonthlyReport;
  
  selectedStore: string | null;
  selectedCase: CaseItem | null;
  inspectionResults: Record<string, { status: string; issues: string[] }[]>;
  
  pendingRectifications: number;
  overdueRectifications: number;
  totalCases: number;
  overallPassRate: number;
  
  setSelectedStore: (storeId: string | null) => void;
  setSelectedCase: (caseItem: CaseItem | null) => void;
  
  setPhotoInspection: (photoId: string, status: string, issues: string[]) => void;
  submitInspection: (caseId: string) => void;
  
  getCasesByStore: (storeId: string) => CaseItem[];
  getRectificationsByStatus: (status: string) => Rectification[];
  getRandomCases: (count: number, storeId?: string, project?: string) => CaseItem[];
  
  approveRectification: (rectId: string) => void;
  rejectRectification: (rectId: string) => void;
}

export const useAppStore = create<AppState>((set, get) => {
  const pendingCount = mockRectifications.filter(r => r.status === 'pending' || r.status === 'processing').length;
  const overdueCount = mockRectifications.filter(r => r.status === 'overdue').length;
  
  return {
    stores: mockStores,
    cases: mockCases,
    templates: mockTemplates,
    rectifications: mockRectifications,
    doctors: mockDoctors,
    storeRankings: mockStoreRankings,
    doctorRankings: mockDoctorRankings,
    monthlyReport: mockMonthlyReport,
    
    selectedStore: null,
    selectedCase: null,
    inspectionResults: {},
    
    pendingRectifications: pendingCount,
    overdueRectifications: overdueCount,
    totalCases: mockCases.length,
    overallPassRate: 86.5,
    
    setSelectedStore: (storeId) => set({ selectedStore: storeId }),
    setSelectedCase: (caseItem) => set({ selectedCase: caseItem }),
    
    setPhotoInspection: (photoId, status, issues) => set((state) => {
      const caseId = photoId.split('-photo-')[0];
      const current = state.inspectionResults[caseId] || [];
      const photoIdx = parseInt(photoId.split('-photo-')[1]);
      const newResults = [...current];
      newResults[photoIdx] = { status, issues };
      return {
        inspectionResults: {
          ...state.inspectionResults,
          [caseId]: newResults,
        },
      };
    }),
    
    submitInspection: (caseId) => {
      set((state) => {
        const results = state.inspectionResults[caseId] || [];
        const hasIssues = results.some(r => r.status === 'retake' || r.status === 'reauthorize');
        
        const newCases = state.cases.map(c => {
          if (c.id === caseId) {
            const newPhotos: Photo[] = c.photos.map((photo, idx) => {
              const result = results[idx];
              if (result) {
                return {
                  ...photo,
                  qualityStatus: result.status as 'qualified' | 'retake' | 'reauthorize',
                  issues: result.issues,
                };
              }
              return photo;
            });
            return {
              ...c,
              status: (hasIssues ? 'rectifying' : 'qualified') as CaseItem['status'],
              photos: newPhotos,
            };
          }
          return c;
        });
        
        return { cases: newCases };
      });
    },
    
    getCasesByStore: (storeId) => get().cases.filter(c => c.storeId === storeId),
    
    getRectificationsByStatus: (status) => get().rectifications.filter(r => r.status === status),
    
    getRandomCases: (count, storeId, project) => {
      let pool = [...get().cases];
      if (storeId) pool = pool.filter(c => c.storeId === storeId);
      if (project) pool = pool.filter(c => c.projectName === project);
      const shuffled = pool.sort(() => Math.random() - 0.5);
      return shuffled.slice(0, Math.min(count, shuffled.length));
    },
    
    approveRectification: (rectId) => {
      set((state) => ({
        rectifications: state.rectifications.map(r => 
          r.id === rectId 
            ? { ...r, status: 'completed' as const, auditResult: 'pass' as const, auditTime: new Date().toISOString() }
            : r
        ),
      }));
    },
    
    rejectRectification: (rectId) => {
      set((state) => ({
        rectifications: state.rectifications.map(r => 
          r.id === rectId 
            ? { ...r, status: 'processing' as const, auditResult: 'reject' as const }
            : r
        ),
      }));
    },
  };
});
