import { create } from 'zustand';
import { mockStores, mockCases, mockTemplates, mockRectifications, mockDoctors, mockStoreRankings, mockDoctorRankings, mockMonthlyReport } from '@/data';
import type { Store, CaseItem, Template, Rectification, Doctor, QualityScore, MonthlyReport, Photo, TemplateAngle, FollowupNode, MaskRecord } from '@/types';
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

const getIssueLabel = (issueId: string): string => {
  const issue = QUALITY_ISSUES.find(i => i.id === issueId);
  return issue?.label || issueId;
};

const getNowStr = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

const MONTHS = ['2026-06', '2026-05', '2026-04', '2026-03', '2026-02', '2026-01'];

const generateMonthlyVariant = (base: MonthlyReport, month: string): MonthlyReport => {
  const monthIdx = MONTHS.indexOf(month);
  const factor = 1 - monthIdx * 0.08;
  const seed = monthIdx * 7;
  
  const variantTopStores = [...base.topStores].sort((a, b) => 
    ((a.id.charCodeAt(a.id.length - 1) + seed) % 3) - ((b.id.charCodeAt(b.id.length - 1) + seed) % 3)
  ).map((s, idx) => ({
    ...s,
    rank: idx + 1,
    score: Math.max(70, Math.min(98, s.score + (seed % 5) - idx * 0.6)),
    passRate: Math.max(65, s.passRate + (seed % 6) - idx),
    caseCount: Math.max(8, Math.round(s.caseCount * factor)),
  }));

  const variantTopDoctors = [...base.topDoctors].sort((a, b) =>
    ((a.id.charCodeAt(a.id.length - 1) + seed * 2) % 4) - ((b.id.charCodeAt(b.id.length - 1) + seed * 2) % 4)
  ).map((d, idx) => ({
    ...d,
    rank: idx + 1,
    score: Math.max(72, Math.min(99, d.score + (seed % 4) - idx * 0.5)),
    passRate: Math.max(68, d.passRate + (seed % 5) - idx),
    caseCount: Math.max(5, Math.round(d.caseCount * factor)),
  }));

  return {
    ...base,
    month,
    totalCases: Math.round(base.totalCases * factor),
    totalPhotos: Math.round(base.totalPhotos * factor),
    overallPassRate: Math.max(75, base.overallPassRate - monthIdx * 1.5),
    inspectionCount: Math.round(base.inspectionCount * factor),
    rectificationCount: Math.round(base.rectificationCount * factor),
    completionCount: Math.round(base.completionCount * factor),
    topStores: variantTopStores,
    topDoctors: variantTopDoctors,
    trendData: base.trendData.map((d, i) => ({
      ...d,
      passRate: Math.max(72, Math.min(96, d.passRate + (seed % 4) - i * 0.3 + monthIdx)),
      caseCount: Math.round(d.caseCount * factor),
    })),
    issueStats: base.issueStats.map((s, i) => ({
      ...s,
      count: Math.max(3, Math.round(s.count * factor + (i + seed) % 5)),
    })).map(s => ({
      ...s,
      percentage: Math.round(s.count / s.count * 100),
    })),
    projectDistribution: base.projectDistribution.map((p, i) => ({
      ...p,
      value: Math.max(3, Math.round(p.value * factor + (i * seed) % 4)),
    })).map(p => ({
      ...p,
      percentage: Math.round(p.value / Math.round(base.totalCases * factor) * 100),
    })),
  };
};

const MONTHLY_REPORTS_CACHE: Record<string, MonthlyReport> = {};
MONTHS.forEach(month => {
  MONTHLY_REPORTS_CACHE[month] = generateMonthlyVariant(mockMonthlyReport, month);
});

const getMonthLabel = (month: string): string => {
  const [y, m] = month.split('-');
  return `${y}年${parseInt(m)}月`;
};

const generateMaskRecord = (action: 'mask' | 'unmask', reason?: string): MaskRecord => ({
  id: `mask-rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  action,
  operator: action === 'mask' ? '张督导' : '李院长',
  time: getNowStr(),
  reason: reason || (action === 'mask' ? '含恢复期不适宜公开照片' : '客户确认合规'),
});

interface AppState {
  stores: Store[];
  cases: CaseItem[];
  templates: Template[];
  rectifications: Rectification[];
  doctors: Doctor[];
  storeRankings: QualityScore[];
  doctorRankings: QualityScore[];
  monthlyReport: MonthlyReport;
  currentMonth: string;
  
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
  
  submitRectificationPhotos: (rectId: string) => void;
  uploadRectificationPhoto: (rectId: string, photoIdx: number, newPhoto: Photo) => void;
  approveRectification: (rectId: string) => void;
  rejectRectification: (rectId: string, reason?: string) => void;
  
  maskCase: (caseId: string, reason?: string) => void;
  unmaskCase: (caseId: string, reason?: string) => void;
  batchMaskCases: (caseIds: string[], reason?: string) => void;
  
  setCurrentMonth: (month: string) => void;
  getReportByMonth: (month: string) => MonthlyReport;
  generateReportFile: (month: string) => { content: string; filename: string };
}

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
    const problemPhotoDetails: { photo: Photo; issues: string[]; status: 'retake' | 'reauthorize' }[] = [];
    
    caseItem.photos.forEach((photo, idx) => {
      const result = results[idx];
      if (result && (result.status === 'retake' || result.status === 'reauthorize')) {
        problemPhotos.push({ before: photo, status: result.status });
        problemPhotoDetails.push({
          photo,
          issues: result.issues,
          status: result.status as 'retake' | 'reauthorize',
        });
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
    
    const now = getNowStr();
    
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
      inspectionRemark: remark || undefined,
      problemPhotoDetails,
      photos: problemPhotos.map((p, idx) => ({
        id: `rect-photo-new-${Date.now()}-${idx}`,
        before: p.before,
        status: 'pending',
      })),
      rejectCount: 0,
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
    currentMonth: '2026-06',
    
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

    submitRectificationPhotos: (rectId) => {
      set((state) => {
        const now = getNowStr();
        const newRects = state.rectifications.map(r => {
          if (r.id !== rectId) return r;
          const allUploaded = r.photos.every(p => p.after);
          if (!allUploaded) return r;
          return {
            ...r,
            status: 'submitted' as const,
            submitTime: now,
            photos: r.photos.map(p => ({
              ...p,
              status: 'submitted' as const,
            })),
            timeline: [
              ...r.timeline,
              {
                time: now,
                action: '提交补拍',
                operator: r.handlerName,
                description: '门店已完成补拍照片，提交总部审核',
              },
            ],
          };
        });
        return { rectifications: newRects };
      });
    },

    uploadRectificationPhoto: (rectId, photoIdx, newPhoto) => {
      set((state) => {
        const newRects = state.rectifications.map(r => {
          if (r.id !== rectId) return r;
          const newPhotos = [...r.photos];
          newPhotos[photoIdx] = {
            ...newPhotos[photoIdx],
            after: newPhoto,
            status: 'pending' as const,
            rejectReason: undefined,
          };
          return {
            ...r,
            status: r.status === 'pending' ? 'processing' as const : r.status,
            photos: newPhotos,
            timeline: r.status === 'pending' ? [
              ...r.timeline,
              {
                time: getNowStr(),
                action: '接收任务',
                operator: r.handlerName,
                description: '门店执行人已接收整改任务，正在补拍',
              },
            ] : r.timeline,
          };
        });
        return { rectifications: newRects };
      });
    },
    
    approveRectification: (rectId) => {
      set((state) => {
        const now = getNowStr();
        const newRects = state.rectifications.map(r => 
          r.id === rectId 
            ? { 
                ...r, 
                status: 'completed' as const, 
                auditResult: 'pass' as const, 
                auditTime: now,
                photos: r.photos.map(p => ({ ...p, status: 'approved' as const })),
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
        const now = getNowStr();
        const newRects = state.rectifications.map(r => {
          if (r.id !== rectId) return r;
          const currentRejectCount = (r.rejectCount || 0) + 1;
          return {
            ...r,
            status: 'processing' as const,
            auditResult: 'reject' as const,
            rejectCount: currentRejectCount,
            lastRejectReason: reason || undefined,
            photos: r.photos.map(p => ({
              ...p,
              status: p.after ? ('rejected' as const) : p.status,
              rejectReason: p.after ? (reason || undefined) : undefined,
            })),
            timeline: [
              ...r.timeline,
              {
                time: now,
                action: '审核驳回',
                operator: '张督导',
                description: reason
                  ? `审核驳回（第${currentRejectCount}次）：${reason}`
                  : `审核驳回（第${currentRejectCount}次）：整改不合格，请重新补拍`,
              },
            ],
          };
        });
        return { rectifications: newRects };
      });
    },
    
    maskCase: (caseId, reason) => {
      set((state) => ({
        cases: state.cases.map(c => 
          c.id === caseId
            ? {
                ...c,
                isMasked: true,
                maskRecords: [
                  ...(c.maskRecords || []),
                  generateMaskRecord('mask', reason),
                ],
              }
            : c
        ),
      }));
    },
    
    unmaskCase: (caseId, reason) => {
      set((state) => ({
        cases: state.cases.map(c => 
          c.id === caseId
            ? {
                ...c,
                isMasked: false,
                maskRecords: [
                  ...(c.maskRecords || []),
                  generateMaskRecord('unmask', reason),
                ],
              }
            : c
        ),
      }));
    },
    
    batchMaskCases: (caseIds, reason) => {
      const record = generateMaskRecord('mask', reason || `批量屏蔽${caseIds.length}个案例`);
      set((state) => ({
        cases: state.cases.map(c => 
          caseIds.includes(c.id)
            ? {
                ...c,
                isMasked: true,
                maskRecords: [...(c.maskRecords || []), { ...record, id: `${record.id}-${c.id}` }],
              }
            : c
        ),
      }));
    },

    setCurrentMonth: (month) => {
      const report = MONTHLY_REPORTS_CACHE[month] || mockMonthlyReport;
      const monthIdx = MONTHS.indexOf(month);
      const factor = 1 - monthIdx * 0.08;
      const seed = monthIdx * 3;

      const variantStoreRankings = [...mockStoreRankings].sort((a, b) =>
        ((a.id.charCodeAt(a.id.length - 1) + seed) % 4) - ((b.id.charCodeAt(b.id.length - 1) + seed) % 4)
      ).map((s, idx) => ({
        ...s,
        rank: idx + 1,
        score: Math.max(70, Math.min(98, s.score + seed * 0.4 - idx * 0.5)),
        passRate: Math.max(65, s.passRate - idx),
        caseCount: Math.max(10, Math.round(s.caseCount * factor)),
        rectificationRate: Math.max(60, s.rectificationRate - monthIdx),
      }));

      const variantDoctorRankings = [...mockDoctorRankings].sort((a, b) =>
        ((a.id.charCodeAt(a.id.length - 1) + seed * 2) % 3) - ((b.id.charCodeAt(b.id.length - 1) + seed * 2) % 3)
      ).map((d, idx) => ({
        ...d,
        rank: idx + 1,
        score: Math.max(72, Math.min(99, d.score + seed * 0.3 - idx * 0.4)),
        passRate: Math.max(68, d.passRate - idx),
        caseCount: Math.max(5, Math.round(d.caseCount * factor)),
        rectificationRate: Math.max(62, d.rectificationRate - monthIdx),
      }));

      set({
        currentMonth: month,
        monthlyReport: report,
        storeRankings: variantStoreRankings,
        doctorRankings: variantDoctorRankings,
      });
    },
    
    getReportByMonth: (month) => {
      return MONTHLY_REPORTS_CACHE[month] || mockMonthlyReport;
    },
    
    generateReportFile: (month) => {
      const report = get().getReportByMonth(month);
      const monthLabel = getMonthLabel(month);
      
      let content = '';
      content += '========================================\n';
      content += '       医美影像质控月度简报\n';
      content += `       ${monthLabel}\n`;
      content += '========================================\n\n';
      
      content += '一、本月核心指标\n';
      content += '----------------------------------------\n';
      content += `  统计月份：        ${monthLabel}\n`;
      content += `  总病例数：        ${report.totalCases} 例\n`;
      content += `  总照片数：        ${report.totalPhotos} 张\n`;
      content += `  门店数量：        ${report.storeCount} 家\n`;
      content += `  医生数量：        ${report.doctorCount} 人\n`;
      content += `  整体合格率：      ${report.overallPassRate}%\n`;
      content += `  质检次数：        ${report.inspectionCount} 次\n`;
      content += `  整改任务数：      ${report.rectificationCount} 项\n`;
      content += `  完成整改数：      ${report.completionCount} 项\n`;
      const completionRate = report.rectificationCount > 0
        ? ((report.completionCount / report.rectificationCount) * 100).toFixed(1)
        : '0.0';
      content += `  整改完成率：      ${completionRate}%\n\n`;
      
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
        const bar = '█'.repeat(Math.max(1, Math.round(item.percentage / 2)));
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
      const monthIdx = MONTHS.indexOf(month);
      const tips = [
        ['  1. 背景不统一问题突出，占比28%，建议统一门店拍摄背景布',
         '  2. 角度偏差问题较多，占比21%，建议加强拍摄培训',
         '  3. 整改及时率提升明显，较上月提升5.4%，继续保持',
         '  4. 建议增加每月拍摄规范考核，与门店绩效挂钩'],
        ['  1. 光线不均问题环比上升，建议检查门店摄影棚补光灯',
         '  2. 客户表情管理需要加强培训，拍摄前提醒客户',
         '  3. 重拍率较上月下降2.3%，培训效果显现',
         '  4. 建议组织月度优秀案例评选分享会'],
        ['  1. 缺少规定角度问题较多，需强化标准模板学习',
         '  2. 恢复期照片未及时屏蔽情况出现3起，合规需重视',
         '  3. 授权签署完整性提升至92%，合规进展良好',
         '  4. 建议进行拍摄设备统一采购和校准'],
        ['  1. 照片模糊问题集中在2家门店，需针对性督导',
         '  2. 构图不规范占比18%，建议提供构图辅助线工具',
         '  3. 整体合格率较Q1提升3.8%，年度目标可达成',
         '  4. 建议将拍摄规范纳入新员工入职培训'],
      ];
      const monthTips = tips[monthIdx % tips.length];
      monthTips.forEach(t => { content += t + '\n'; });
      content += '\n';
      
      content += '========================================\n';
      content += `  报告月份：    ${monthLabel} (${month})\n`;
      content += '  报告生成时间：' + new Date().toLocaleString('zh-CN') + '\n';
      content += '  报告生成系统：医美影像质控管理平台\n';
      content += '\n========================================\n';
      
      const filename = `医美影像质控简报_${month}.txt`;
      return { content, filename };
    },
  };
});
