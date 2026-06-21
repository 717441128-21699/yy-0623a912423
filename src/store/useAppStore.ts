import { create } from 'zustand';
import { mockStores, mockCases, mockTemplates, mockRectifications, mockDoctors, mockStoreRankings, mockDoctorRankings, mockMonthlyReport } from '@/data';
import type { Store, CaseItem, Template, Rectification, Doctor, QualityScore, MonthlyReport, Photo, TemplateAngle, FollowupNode } from '@/types';
import { QUALITY_ISSUES } from '@/types';

interface MissingItem {
  type: 'angle' | 'node';
  name: string;
  isRequired: boolean;
}

interface InspectionMissingResult {
  missingAngles: MissingItem[];
  missingNodes: MissingItem[];
  hasMissingRequired: boolean;
}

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
  inspectionRemarks: Record<string, string>;
  
  pendingRectifications: number;
  overdueRectifications: number;
  totalCases: number;
  overallPassRate: number;
  
  setSelectedStore: (storeId: string | null) => void;
  setSelectedCase: (caseItem: CaseItem | null) => void;
  
  setPhotoInspection: (photoId: string, status: string, issues: string[]) => void;
  setInspectionRemark: (caseId: string, remark: string) => void;
  submitInspection: (caseId: string) => { success: boolean; rectId?: string };
  
  checkMissingItems: (caseId: string) => InspectionMissingResult;
  
  getCasesByStore: (storeId: string) => CaseItem[];
  getRectificationsByStatus: (status: string) => Rectification[];
  getRandomCases: (count: number, storeId?: string, project?: string) => CaseItem[];
  
  approveRectification: (rectId: string) => void;
  rejectRectification: (rectId: string, reason?: string) => void;
  
  maskCase: (caseId: string) => void;
  unmaskCase: (caseId: string) => void;
  batchMaskCases: (caseIds: string[]) => void;
  
  getReportByMonth: (month: string) => MonthlyReport;
  generateReportFile: (month: string) => { content: string; filename: string };
}

const getIssueLabel = (issueId: string): string => {
  const issue = QUALITY_ISSUES.find(i => i.id === issueId);
  return issue?.label || issueId;
};

export const useAppStore = create<AppState>((set, get) => {
  const pendingCount = mockRectifications.filter(r => r.status === 'pending' || r.status === 'processing').length;
  const overdueCount = mockRectifications.filter(r => r.status === 'overdue').length;
  
  const generateRectificationFromInspection = (
    caseItem: CaseItem,
    results: { status: string; issues: string[] }[],
    remark: string
  ): Rectification => {
    const allIssues: string[] = [];
    const problemPhotos: { before: Photo; status: string }[] = [];
    
    caseItem.photos.forEach((photo, idx) => {
      const result = results[idx];
      if (result && (result.status === 'retake' || result.status === 'reauthorize')) {
        problemPhotos.push({ before: photo, status: result.status });
        result.issues.forEach(issue => {
          if (!allIssues.includes(issue)) {
            allIssues.push(getIssueLabel(issue));
          }
        });
      }
    });
    
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 3);
    
    const handlerNames = ['王晓梅', '李婷婷', '张雯静', '刘思琪', '陈雨萱', '杨欣怡'];
    const handlerName = handlerNames[parseInt(caseItem.id.slice(-3)) % handlerNames.length];
    
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    
    return {
      id: `rect-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      inspectionId: `insp-${Date.now()}`,
      storeId: caseItem.storeId,
      storeName: caseItem.storeName,
      caseId: caseItem.id,
      patientName: caseItem.patientName,
      projectName: caseItem.projectName,
      handlerName,
      status: 'pending',
      deadline: deadline.toISOString().replace('T', ' ').slice(0, 19),
      priority: allIssues.length >= 3 ? 'high' : allIssues.length >= 2 ? 'medium' : 'low',
      issues: allIssues.length > 0 ? allIssues : ['需补授权'],
      photos: problemPhotos.map((p, idx) => ({
        id: `rect-photo-new-${idx}`,
        before: p.before,
        status: 'pending',
      })),
      timeline: [
        {
          time: now,
          action: '质检发现问题',
          operator: '张督导',
          description: `质检发现${allIssues.length || 1}项问题，自动生成整改任务${remark ? `：${remark}` : ''}`,
        },
        {
          time: now,
          action: '下发整改',
          operator: '系统自动',
          description: '任务已下发至门店执行人',
        },
      ],
      createdAt: now,
    };
  };
  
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
    inspectionRemarks: {},
    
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
    
    setInspectionRemark: (caseId, remark) => set((state) => ({
      inspectionRemarks: {
        ...state.inspectionRemarks,
        [caseId]: remark,
      },
    })),
    
    submitInspection: (caseId) => {
      const state = get();
      const caseItem = state.cases.find(c => c.id === caseId);
      if (!caseItem) return { success: false };
      
      const results = state.inspectionResults[caseId] || [];
      const remark = state.inspectionRemarks[caseId] || '';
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
      
      if (hasIssues) {
        const newRect = generateRectificationFromInspection(caseItem, results, remark);
        const newPendingCount = state.pendingRectifications + 1;
        
        set({
          cases: newCases,
          rectifications: [newRect, ...state.rectifications],
          pendingRectifications: newPendingCount,
        });
        
        return { success: true, rectId: newRect.id };
      } else {
        set({ cases: newCases });
        return { success: true };
      }
    },
    
    checkMissingItems: (caseId) => {
      const state = get();
      const caseItem = state.cases.find(c => c.id === caseId);
      if (!caseItem) return { missingAngles: [], missingNodes: [], hasMissingRequired: false };
      
      const template = state.templates.find(t => t.projectName === caseItem.projectName);
      if (!template) return { missingAngles: [], missingNodes: [], hasMissingRequired: false };
      
      const existingAngles = [...new Set(caseItem.photos.map(p => p.angle))];
      const existingNodes = [...new Set(caseItem.photos.map(p => p.node))];
      
      const missingAngles: MissingItem[] = template.angles
        .filter(a => !existingAngles.includes(a.name))
        .map(a => ({ type: 'angle' as const, name: a.name, isRequired: a.isRequired }));
      
      const missingNodes: MissingItem[] = template.followupNodes
        .filter(n => !existingNodes.includes(n.name))
        .map(n => ({ type: 'node' as const, name: n.name, isRequired: n.isRequired }));
      
      const hasMissingRequired = 
        missingAngles.some(a => a.isRequired) || 
        missingNodes.some(n => n.isRequired);
      
      return { missingAngles, missingNodes, hasMissingRequired };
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
      set((state) => {
        const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
        const newRects = state.rectifications.map(r => 
          r.id === rectId 
            ? { 
                ...r, 
                status: 'completed' as const, 
                auditResult: 'pass' as const, 
                auditTime: now,
                timeline: [
                  ...r.timeline,
                  { time: now, action: '审核通过', operator: '张督导', description: '整改审核通过，任务结案' },
                ],
              }
            : r
        );
        const pendingCount = newRects.filter(r => r.status === 'pending' || r.status === 'processing').length;
        return { rectifications: newRects, pendingRectifications: pendingCount };
      });
    },
    
    rejectRectification: (rectId, reason) => {
      set((state) => {
        const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
        const newRects = state.rectifications.map(r => 
          r.id === rectId 
            ? { 
                ...r, 
                status: 'processing' as const, 
                auditResult: 'reject' as const,
                timeline: [
                  ...r.timeline,
                  { time: now, action: '审核驳回', operator: '张督导', description: reason || '整改不合格，请重新处理' },
                ],
              }
            : r
        );
        return { rectifications: newRects };
      });
    },
    
    maskCase: (caseId) => {
      set((state) => ({
        cases: state.cases.map(c => 
          c.id === caseId ? { ...c, isMasked: true } : c
        ),
      }));
    },
    
    unmaskCase: (caseId) => {
      set((state) => ({
        cases: state.cases.map(c => 
          c.id === caseId ? { ...c, isMasked: false } : c
        ),
      }));
    },
    
    batchMaskCases: (caseIds) => {
      set((state) => ({
        cases: state.cases.map(c => 
          caseIds.includes(c.id) ? { ...c, isMasked: true } : c
        ),
      }));
    },
    
    getReportByMonth: (month) => {
      return get().monthlyReport;
    },
    
    generateReportFile: (month) => {
      const report = get().monthlyReport;
      
      let content = '';
      content += '========================================\n';
      content += '       医美影像质控月度简报\n';
      content += `       ${report.month}\n`;
      content += '========================================\n\n';
      
      content += '一、本月核心指标\n';
      content += '----------------------------------------\n';
      content += `  总病例数：        ${report.totalCases} 例\n`;
      content += `  总照片数：        ${report.totalPhotos} 张\n`;
      content += `  门店数量：        ${report.storeCount} 家\n`;
      content += `  医生数量：        ${report.doctorCount} 人\n`;
      content += `  整体合格率：      ${report.overallPassRate}%\n`;
      content += `  质检次数：        ${report.inspectionCount} 次\n`;
      content += `  整改任务数：      ${report.rectificationCount} 项\n`;
      content += `  完成整改数：      ${report.completionCount} 项\n`;
      content += `  整改完成率：      ${((report.completionCount / report.rectificationCount) * 100).toFixed(1)}%\n\n`;
      
      content += '二、门店质控排行 Top 5\n';
      content += '----------------------------------------\n';
      report.topStores.forEach((store, idx) => {
        content += `  ${idx + 1}. ${store.name.padEnd(14)} ${store.score.toFixed(1)}分  合格率:${store.passRate}%\n`;
      });
      content += '\n';
      
      content += '三、医生质控排行 Top 5\n';
      content += '----------------------------------------\n';
      report.topDoctors.forEach((doc, idx) => {
        content += `  ${idx + 1}. ${doc.name.padEnd(10)} ${doc.score.toFixed(1)}分  病例数:${doc.caseCount}\n`;
      });
      content += '\n';
      
      content += '四、问题分类统计\n';
      content += '----------------------------------------\n';
      report.issueStats.forEach((item, idx) => {
        const bar = '█'.repeat(Math.round(item.percentage / 2));
        content += `  ${(idx + 1).toString().padStart(2)}. ${item.category.padEnd(12)} ${item.count.toString().padStart(4)}次  ${item.percentage.toString().padStart(2)}%  ${bar}\n`;
      });
      content += '\n';
      
      content += '五、项目分布\n';
      content += '----------------------------------------\n';
      report.projectDistribution.forEach((item, idx) => {
        content += `  ${idx + 1}. ${item.name.padEnd(14)} ${item.value.toString().padStart(4)}例  ${item.percentage}%\n`;
      });
      content += '\n';
      
      content += '六、本月重点问题与改进建议\n';
      content += '----------------------------------------\n';
      content += '  1. 背景不统一问题突出，占比28%，建议统一门店拍摄背景布\n';
      content += '  2. 角度偏差问题较多，占比21%，建议加强拍摄培训\n';
      content += '  3. 整改及时率提升明显，较上月提升5.4%，继续保持\n';
      content += '  4. 建议增加每月拍摄规范考核，与门店绩效挂钩\n\n';
      
      content += '========================================\n';
      content += '  报告生成时间：' + new Date().toLocaleString('zh-CN') + '\n';
      content += '  报告生成系统：医美影像质控管理平台\n';
      content += '\n========================================\n';
      
      const filename = `医美影像质控简报_${month}.txt`;
      return { content, filename };
    },
  };
});
