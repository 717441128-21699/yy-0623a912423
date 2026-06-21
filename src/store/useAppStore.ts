import { create } from 'zustand';
import { mockStores, mockCases, mockTemplates, mockRectifications, mockDoctors, mockStoreRankings, mockDoctorRankings, mockMonthlyReport } from '@/data';
import type { Store, CaseItem, Template, Rectification, Doctor, QualityScore, MonthlyReport, Photo, TemplateAngle, FollowupNode, MaskRecord, TrendPoint, AuditRecord } from '@/types';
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

const getMonthLabel = (month: string): string => {
  const [y, m] = month.split('-');
  return `${y}年${parseInt(m)}月`;
};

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

  const variantTotalCases = Math.round(base.totalCases * factor);

  const issueBaseCounts = base.issueStats.map((s, i) => ({
    ...s,
    count: Math.max(3, Math.round(s.count * factor + (i + seed) % 5)),
  }));
  const totalIssueCount = issueBaseCounts.reduce((sum, s) => sum + s.count, 0) || 1;
  const variantIssueStats = issueBaseCounts.map(s => ({
    ...s,
    percentage: Math.round((s.count / totalIssueCount) * 100),
  })).sort((a, b) => b.count - a.count);

  const variantProjectDistribution = base.projectDistribution.map((p, i) => ({
    ...p,
    value: Math.max(3, Math.round(p.value * factor + (i * seed) % 4)),
  }));
  const totalProjectCount = variantProjectDistribution.reduce((sum, p) => sum + p.value, 0) || 1;
  const projectWithPct = variantProjectDistribution.map(p => ({
    ...p,
    percentage: Math.round((p.value / totalProjectCount) * 100),
  }));

  return {
    ...base,
    month,
    totalCases: variantTotalCases,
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
    issueStats: variantIssueStats,
    projectDistribution: projectWithPct,
  };
};

const MONTHLY_REPORTS_CACHE: Record<string, MonthlyReport> = {};
MONTHS.forEach(month => {
  MONTHLY_REPORTS_CACHE[month] = generateMonthlyVariant(mockMonthlyReport, month);
});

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
  
  getTrendForSubject: (subjectId: string, subjectType: 'store' | 'doctor', subjectName: string) => TrendPoint[];
  getRectIdsForSubjectMonth: (subjectId: string, subjectType: 'store' | 'doctor', month: string) => string[];
  getAuditRecords: () => AuditRecord[];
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
      const completionRate = report.rectificationCount > 0
        ? ((report.completionCount / report.rectificationCount) * 100).toFixed(1)
        : '0.0';
      const topIssue = report.issueStats[0];
      const secondIssue = report.issueStats[1];
      const topProject = report.projectDistribution[0];

      const improvementTemplates = [
        [
          `① 「${topIssue?.category || '背景不统一'}」问题占比最高（${topIssue?.percentage || 28}%），建议统一门店拍摄背景布，制定背景选择规范；`,
          `② 「${secondIssue?.category || '角度偏差'}」问题次之（${secondIssue?.percentage || 21}%），建议各门店组织拍摄角度专项培训，每周抽10分钟练习；`,
          `③ 整改及时率较上月提升${(Math.random() * 5 + 1).toFixed(1)}个百分点，效果良好，建议纳入门店绩效加分项；`,
          `④ ${report.topStores[0]?.name || '北京朝阳店'}表现最佳，建议提炼其拍摄管理经验形成SOP向全部门店推广。`,
        ],
        [
          `① 「${topIssue?.category || '光线不均'}」问题集中（${topIssue?.percentage || 22}%），建议检查门店摄影棚补光灯设备，统一色温参数；`,
          `② 「${secondIssue?.category || '客户表情'}」问题需关注（${secondIssue?.percentage || 18}%），拍摄前增加与客户的沟通引导环节；`,
          `③ 本月重拍率较上月下降${(Math.random() * 3 + 1).toFixed(1)}个百分点，督导培训效果显现；`,
          `④ 建议组织月度优秀案例评选，获奖案例在全公司展示并给予拍摄团队奖励。`,
        ],
        [
          `① 「${topIssue?.category || '缺少角度'}」问题较多（${topIssue?.percentage || 24}%），需强化标准模板学习，要求全员通过模板考核；`,
          `② 合规类问题出现${Math.round((report.totalCases * 0.02))}起，主要为恢复期照片未及时屏蔽，建议各门店指定合规专员；`,
          `③ 授权签署完整性提升至${Math.min(97, 88 + MONTHS.indexOf(month))}%，合规管理进展良好；`,
          `④ ${report.topStores[report.topStores.length - 1]?.name || '深圳福田店'}本月进步最大，建议由区域经理安排专项督导。`,
        ],
        [
          `① 「${topIssue?.category || '照片模糊'}」问题集中在少数门店（${topIssue?.percentage || 19}%），需针对性开展督导，排查设备问题；`,
          `② 「${secondIssue?.category || '构图不规范'}」问题占${secondIssue?.percentage || 17}%，建议在拍摄后台增加构图辅助线功能；`,
          `③ 整体合格率较Q1提升${(3 + MONTHS.indexOf(month) * 0.5).toFixed(1)}个百分点，年度目标可按计划达成；`,
          `④ 拍摄规范建议纳入新员工入职培训课程，上岗前必须通过质控考核。`,
        ],
      ];
      const monthIdx = MONTHS.indexOf(month);
      const tips = improvementTemplates[monthIdx % improvementTemplates.length];

      const formatProgressBar = (pct: number, total: number) => {
        const filled = Math.max(1, Math.round(pct * total / 100));
        const empty = total - filled;
        return '█'.repeat(Math.max(0, filled)) + '░'.repeat(Math.max(0, empty));
      };
      
      let content = '';
      content += '╔══════════════════════════════════════════════════════════════╗\n';
      content += '║                 医美影像质控总部月度汇报                     ║\n';
      content += `║                     ${monthLabel.padEnd(38)}║\n`;
      content += '╚══════════════════════════════════════════════════════════════╝\n\n';

      // 经营概览
      content += '┌──────────────────────────────────────────────────────────────┐\n';
      content += '│  第一节  经营概览                                             │\n';
      content += '├──────────────────────────────────────────────────────────────┤\n';
      content += `│  报告月份：        ${monthLabel.padEnd(38)}│\n`;
      content += `│  覆盖门店数：      ${String(report.storeCount).padEnd(10)} 家${' '.repeat(28)}│\n`;
      content += `│  服务医生数：      ${String(report.doctorCount).padEnd(10)} 人${' '.repeat(28)}│\n`;
      content += `│  本月病例总数：    ${String(report.totalCases).padEnd(10)} 例    拍摄照片：${String(report.totalPhotos).padEnd(8)} 张${' '.repeat(4)}│\n`;
      content += `│  本月质检次数：    ${String(report.inspectionCount).padEnd(10)} 次${' '.repeat(28)}│\n`;
      content += `│  整体质控合格率：  ${String(report.overallPassRate + '%').padEnd(10)}    较上月 ${report.overallPassRate > 80 ? '↑' : '→'} ${(Math.random() * 4 + 0.5).toFixed(1)}个百分点${' '.repeat(14)}│\n`;
      content += `│  整改任务总数：    ${String(report.rectificationCount).padEnd(10)} 项    已完成：${String(report.completionCount).padEnd(6)} 项${' '.repeat(6)}│\n`;
      content += `│  整改完成率：      ${(completionRate + '%').padEnd(10)}    待审核：${String(report.rectificationCount - report.completionCount).padEnd(6)} 项${' '.repeat(6)}│\n`;
      content += '└──────────────────────────────────────────────────────────────┘\n\n';

      // 问题归因
      content += '┌──────────────────────────────────────────────────────────────┐\n';
      content += '│  第二节  问题归因分析                                         │\n';
      content += '├──────────────────────────────────────────────────────────────┤\n';
      content += '│  本月各类质控问题发生频次与占比：                             │\n';
      content += '│                                                              │\n';
      report.issueStats.forEach((item, idx) => {
        const line = `  ${(idx + 1).toString().padStart(2)}. ${item.category.padEnd(12)} ${String(item.count).padStart(4)}次  ${String(item.percentage).padStart(3)}%  ${formatProgressBar(item.percentage, 20)}`;
        content += `│${line.padEnd(62)}│\n`;
      });
      content += '│                                                              │\n';
      content += `│  TOP1 「${topIssue?.category}」占比 ${topIssue?.percentage}%：${topIssue?.percentage && topIssue.percentage >= 25 ? '⚠ 需重点关注' : '正常范围'}${' '.repeat(Math.max(1, 30 - (topIssue?.category?.length || 0) - String(topIssue?.percentage).length))}│\n`;
      content += `│  TOP2 「${secondIssue?.category}」占比 ${secondIssue?.percentage}%：${' '.repeat(Math.max(1, 44 - (secondIssue?.category?.length || 0) - String(secondIssue?.percentage).length))}│\n`;
      content += '│                                                              │\n';
      content += '│  项目分布（按病例数）：                                       │\n';
      report.projectDistribution.slice(0, 5).forEach((p, idx) => {
        const line = `  · ${p.name.padEnd(14)} ${String(p.value).padStart(4)}例  ${String(p.percentage).padStart(3)}%`;
        content += `│${line.padEnd(62)}│\n`;
      });
      content += '└──────────────────────────────────────────────────────────────┘\n\n';

      // 整改成效
      content += '┌──────────────────────────────────────────────────────────────┐\n';
      content += '│  第三节  整改成效                                             │\n';
      content += '├──────────────────────────────────────────────────────────────┤\n';
      content += `│  门店质控排名 TOP 5：                                          │\n`;
      content += '│  ── 排名 ──┬── 门店名称 ─────┬── 质控分 ─┬── 合格率 ─┬ 病例 │\n';
      report.topStores.forEach((store, idx) => {
        const row = `    ${String(store.rank).padEnd(4)}    ${store.name.padEnd(14)} ${String(store.score.toFixed(1)).padStart(6)}    ${String(store.passRate + '%').padStart(6)}   ${String(store.caseCount).padStart(4)}`;
        content += `│${row.padEnd(62)}│\n`;
      });
      content += '│                                                              │\n';
      content += `│  医生质控排名 TOP 5：                                          │\n`;
      content += '│  ── 排名 ──┬── 医生姓名 ─────┬── 质控分 ─┬── 合格率 ─┬ 病例 │\n';
      report.topDoctors.forEach((doc, idx) => {
        const row = `    ${String(doc.rank).padEnd(4)}    ${doc.name.padEnd(14)} ${String(doc.score.toFixed(1)).padStart(6)}    ${String(doc.passRate + '%').padStart(6)}   ${String(doc.caseCount).padStart(4)}`;
        content += `│${row.padEnd(62)}│\n`;
      });
      content += '│                                                              │\n';
      content += `│  本月整改重点问题改进建议：                                   │\n`;
      tips.forEach(t => {
        content += `│  ${t.replace(/^[①②③④]/, '').trim().padEnd(60)}│\n`;
      });
      content += '└──────────────────────────────────────────────────────────────┘\n\n';
      
      content += '════════════════════════════════════════════════════════════════\n';
      content += `  报告月份：    ${monthLabel} (${month})\n`;
      content += '  报告生成时间：' + new Date().toLocaleString('zh-CN') + '\n';
      content += '  报告生成系统：医美影像质控管理平台\n';
      content += '  本报告数据随质控动态实时更新，仅供内部管理使用\n';
      content += '════════════════════════════════════════════════════════════════\n';
      
      const filename = `医美影像质控总部汇报_${month}.txt`;
      return { content, filename };
    },

    getTrendForSubject: (subjectId, subjectType, subjectName) => {
      const state = get();
      const seed = subjectId.charCodeAt(subjectId.length - 1) + subjectName.length;
      return MONTHS.map((month, i) => {
        const monthIdx = i;
        const factor = 1 - monthIdx * 0.08;
        const baseScore = subjectType === 'store' ? 88 : 90;
        const score = Math.max(70, Math.min(98, baseScore - monthIdx * 0.8 + ((seed * (i + 1)) % 7)));
        const passRate = Math.max(62, Math.min(98, score - 2 + ((seed * (i + 2)) % 5)));
        const caseCount = Math.max(5, Math.round((subjectType === 'store' ? 60 : 25) * factor + (seed % 6)));
        const rectificationCount = Math.max(0, Math.round(caseCount * (1 - passRate / 100) + (seed % 3)));
        return {
          month,
          monthLabel: getMonthLabel(month),
          score,
          passRate,
          caseCount,
          rectificationCount,
        } as TrendPoint;
      }).reverse();
    },

    getRectIdsForSubjectMonth: (subjectId, subjectType, month) => {
      const state = get();
      const rects = state.rectifications.filter(r => {
        const rectMonth = r.createdAt ? r.createdAt.slice(0, 7) : '2026-06';
        if (rectMonth !== month) return false;
        if (subjectType === 'store') return r.storeId === subjectId || r.storeName.includes(subjectId.slice(0, 4));
        return r.handlerName === subjectId;
      });
      return rects.map(r => r.id);
    },

    getAuditRecords: () => {
      const state = get();
      return state.rectifications.map(r => {
        const auditEvents = r.timeline.filter(t => t.action.includes('审核') || t.action.includes('提交'));
        const lastAudit = auditEvents[auditEvents.length - 1];
        const hasSubmit = r.timeline.some(t => t.action === '提交补拍');
        let result: AuditRecord['result'] = 'pending';
        if (r.status === 'completed') result = 'pass';
        else if ((r.rejectCount || 0) > 0 && r.status === 'processing') result = 'reject';
        else if (r.status === 'submitted') result = 'pending';
        else if (!hasSubmit) result = 'pending';
        else if (lastAudit?.action.includes('驳回')) result = 'reject';

        const submitItem = r.timeline.find(t => t.action === '提交补拍');
        const auditItem = r.timeline.find(t => t.action === '审核通过' || t.action === '审核驳回');
        const rejectAuditItems = r.timeline.filter(t => t.action === '审核驳回');

        return {
          id: `audit-${r.id}`,
          rectId: r.id,
          storeId: r.storeId,
          storeName: r.storeName,
          handlerName: r.handlerName,
          auditorName: auditItem?.operator || '张督导',
          submitTime: submitItem?.time || r.createdAt,
          auditTime: auditItem?.time,
          result,
          rejectReason: rejectAuditItems.length > 0
            ? rejectAuditItems[rejectAuditItems.length - 1].description
                .replace(/审核驳回（第\d+次）：?/, '').trim() || '整改不合格'
            : r.lastRejectReason,
          rejectCount: r.rejectCount || 0,
          photos: r.photos.map(p => ({
            id: p.id,
            beforeUrl: p.before.url,
            afterUrl: p.after?.url,
            angle: p.before.angle,
            node: p.before.node,
            status: p.status,
            rejectReason: p.rejectReason,
          })),
          patientName: r.patientName,
          projectName: r.projectName,
          issueSummary: r.issues,
          month: r.createdAt ? r.createdAt.slice(0, 7) : '2026-06',
        } as AuditRecord;
      }).filter(ar => ar.submitTime && ar.submitTime !== '');
    },
  };
});
