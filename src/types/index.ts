export interface Store {
  id: string;
  name: string;
  region: string;
  address: string;
  manager: string;
  qualityScore: number;
  completionRate: number;
  passRate: number;
  rectificationCount: number;
  caseCount: number;
}

export interface Photo {
  id: string;
  caseId: string;
  angle: string;
  node: string;
  url: string;
  thumbUrl: string;
  uploadTime: string;
  qualityStatus?: 'qualified' | 'retake' | 'reauthorize';
  issues?: string[];
}

export interface MaskRecord {
  id: string;
  action: 'mask' | 'unmask';
  operator: string;
  time: string;
  reason?: string;
}

export interface CaseItem {
  id: string;
  storeId: string;
  storeName: string;
  doctorId: string;
  doctorName: string;
  projectName: string;
  patientName: string;
  surgeryDate: string;
  photos: Photo[];
  status: 'pending' | 'inspecting' | 'qualified' | 'rectifying';
  hasAuthorization: boolean;
  hasRecoveryPhotos: boolean;
  isMasked: boolean;
  maskRecords?: MaskRecord[];
  createdAt: string;
}

export interface Inspection {
  id: string;
  caseId: string;
  caseInfo: CaseItem;
  inspectorName: string;
  inspectTime: string;
  result: 'qualified' | 'retake' | 'reauthorize';
  issues: string[];
  remark: string;
  photoResults: {
    photoId: string;
    status: 'qualified' | 'retake' | 'reauthorize';
    issues: string[];
  }[];
}

export interface Rectification {
  id: string;
  inspectionId: string;
  storeId: string;
  storeName: string;
  caseId: string;
  patientName: string;
  projectName: string;
  handlerName: string;
  handlerAvatar?: string;
  status: 'pending' | 'processing' | 'submitted' | 'completed' | 'overdue';
  deadline: string;
  submitTime?: string;
  auditTime?: string;
  auditResult?: 'pass' | 'reject';
  priority: 'high' | 'medium' | 'low';
  issues: string[];
  inspectionRemark?: string;
  problemPhotoDetails?: {
    photo: Photo;
    issues: string[];
    status: 'retake' | 'reauthorize';
  }[];
  photos: {
    id: string;
    before: Photo;
    after?: Photo;
    status: 'pending' | 'submitted' | 'approved' | 'rejected';
    rejectReason?: string;
  }[];
  rejectCount?: number;
  lastRejectReason?: string;
  timeline: {
    time: string;
    action: string;
    operator: string;
    description: string;
  }[];
  createdAt: string;
}

export interface TemplateAngle {
  id: string;
  name: string;
  description: string;
  exampleUrl: string;
  sortOrder: number;
  isRequired: boolean;
}

export interface FollowupNode {
  id: string;
  name: string;
  daysAfterSurgery: number;
  sortOrder: number;
  isRequired: boolean;
}

export interface Template {
  id: string;
  projectName: string;
  projectCategory: string;
  description: string;
  isActive: boolean;
  createTime: string;
  updateTime: string;
  angles: TemplateAngle[];
  followupNodes: FollowupNode[];
  coverImage: string;
}

export interface Authorization {
  id: string;
  caseId: string;
  caseInfo: CaseItem;
  type: 'marketing' | 'academic' | 'full';
  expireDate: string;
  scope: string;
  isValid: boolean;
  documentUrl?: string;
  signedAt: string;
}

export interface Doctor {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  title: string;
  avatar?: string;
  qualityScore: number;
  caseCount: number;
  passRate: number;
  rectificationCount: number;
}

export interface QualityScore {
  id: string;
  name: string;
  type: 'store' | 'doctor';
  storeId?: string;
  doctorId?: string;
  score: number;
  rank: number;
  caseCount: number;
  passRate: number;
  rectificationRate: number;
  rectificationCount?: number;
  trend: 'up' | 'down' | 'flat';
  trendValue: number;
}

export interface TrendPoint {
  month: string;
  monthLabel: string;
  score: number;
  passRate: number;
  caseCount: number;
  rectificationCount: number;
  relatedRectIds?: string[];
}

export interface AuditRecord {
  id: string;
  rectId: string;
  storeId: string;
  storeName: string;
  handlerName: string;
  auditorName: string;
  submitTime: string;
  auditTime?: string;
  result: 'pending' | 'pass' | 'reject';
  rejectReason?: string;
  rejectCount: number;
  photos: {
    id: string;
    beforeUrl: string;
    afterUrl?: string;
    angle: string;
    node: string;
    status: 'pending' | 'submitted' | 'approved' | 'rejected';
    rejectReason?: string;
  }[];
  patientName: string;
  projectName: string;
  issueSummary: string[];
  month: string;
}

export interface MonthlyReport {
  month: string;
  totalCases: number;
  totalPhotos: number;
  overallPassRate: number;
  storeCount: number;
  doctorCount: number;
  inspectionCount: number;
  rectificationCount: number;
  completionCount: number;
  issueStats: { category: string; count: number; percentage: number }[];
  topStores: QualityScore[];
  topDoctors: QualityScore[];
  trendData: { date: string; passRate: number; caseCount: number }[];
  projectDistribution: { name: string; value: number; percentage: number }[];
}

export const QUALITY_ISSUES = [
  { id: 'background', label: '背景不统一', category: '环境' },
  { id: 'lighting', label: '光线不均', category: '环境' },
  { id: 'expression', label: '客户表情夸张', category: '客户' },
  { id: 'angle_deviation', label: '角度偏差', category: '拍摄' },
  { id: 'composition', label: '构图不规范', category: '拍摄' },
  { id: 'blur', label: '照片模糊', category: '拍摄' },
  { id: 'missing_angle', label: '缺少规定角度', category: '拍摄' },
  { id: 'missing_node', label: '缺少术后节点', category: '流程' },
  { id: 'no_consent', label: '无客户授权', category: '合规' },
  { id: 'expired_consent', label: '授权已过期', category: '合规' },
  { id: 'watermark', label: '水印不规范', category: '其他' },
  { id: 'other', label: '其他问题', category: '其他' },
];

export const PROJECT_CATEGORIES = [
  { id: 'facial', label: '面部整形' },
  { id: 'nose', label: '鼻部整形' },
  { id: 'eye', label: '眼部整形' },
  { id: 'breast', label: '胸部整形' },
  { id: 'body', label: '形体雕塑' },
  { id: 'skin', label: '皮肤美容' },
  { id: 'injection', label: '注射美容' },
  { id: 'oral', label: '口腔美容' },
];
