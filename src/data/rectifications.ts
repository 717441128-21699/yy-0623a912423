import type { Rectification } from '@/types';
import { mockStores } from './stores';
import { mockCases } from './cases';

const generateRectification = (id: string, idx: number): Rectification => {
  const store = mockStores[idx % mockStores.length];
  const caseItem = mockCases[idx % mockCases.length];
  
  const statuses: Rectification['status'][] = ['pending', 'processing', 'submitted', 'completed', 'overdue'];
  const status = statuses[idx % statuses.length];
  const priorities: Rectification['priority'][] = ['high', 'medium', 'low'];
  const priority = priorities[idx % 3];
  
  const issueOptions = [
    '背景不统一',
    '客户表情夸张',
    '角度偏差',
    '缺少规定角度',
    '照片模糊',
    '光线不均',
    '构图不规范',
    '缺少术后节点',
  ];
  
  const issues = issueOptions.slice(0, (idx % 3) + 1);
  
  const baseDeadline = new Date('2026-06-22');
  const dayOffset = idx % 7 - 2;
  baseDeadline.setDate(baseDeadline.getDate() + dayOffset);
  const deadline = baseDeadline.toISOString().slice(0, 10) + ' 18:00:00';
  
  const handlerNames = ['王晓梅', '李婷婷', '张雯静', '刘思琪', '陈雨萱', '杨欣怡'];
  const handlerName = handlerNames[idx % handlerNames.length];
  
  const photos = caseItem.photos.slice(0, (idx % 2) + 1).map((photo, pIdx) => {
    let photoStatus: 'pending' | 'submitted' | 'approved' | 'rejected' = 'pending';
    if (status === 'completed') photoStatus = 'approved';
    else if (status === 'submitted') photoStatus = 'submitted';
    
    return {
      id: `rect-photo-${idx}-${pIdx}`,
      before: photo,
      after: status === 'completed' || status === 'submitted' ? {
        ...photo,
        id: `${photo.id}-after`,
        uploadTime: '2026-06-20 16:00:00',
      } : undefined,
      status: photoStatus,
    };
  });
  
  const timeline = [
    {
      time: `2026-06-${15 + (idx % 5)} 10:30:00`,
      action: '下发整改',
      operator: '张督导',
      description: `质检发现${issues.length}项问题，下发整改任务`,
    },
  ];
  
  if (status !== 'pending') {
    timeline.push({
      time: `2026-06-${16 + (idx % 4)} 14:00:00`,
      action: '接收任务',
      operator: handlerName,
      description: '门店执行人已接收整改任务',
    });
  }
  
  if (status === 'submitted' || status === 'completed') {
    timeline.push({
      time: '2026-06-20 16:00:00',
      action: '提交补拍',
      operator: handlerName,
      description: '已完成补拍，提交审核',
    });
  }
  
  if (status === 'completed') {
    timeline.push({
      time: '2026-06-21 09:30:00',
      action: '审核通过',
      operator: '张督导',
      description: '整改审核通过，任务结案',
    });
  }
  
  return {
    id,
    inspectionId: `insp-${idx}`,
    storeId: store.id,
    storeName: store.name,
    caseId: caseItem.id,
    patientName: caseItem.patientName,
    projectName: caseItem.projectName,
    handlerName,
    status,
    deadline,
    submitTime: status === 'submitted' || status === 'completed' ? '2026-06-20 16:00:00' : undefined,
    auditTime: status === 'completed' ? '2026-06-21 09:30:00' : undefined,
    auditResult: status === 'completed' ? 'pass' : undefined,
    priority,
    issues,
    photos,
    timeline,
    createdAt: `2026-06-${15 + (idx % 5)} 10:30:00`,
  };
};

export const mockRectifications: Rectification[] = Array.from({ length: 35 }, (_, i) =>
  generateRectification(`rect-${String(i + 1).padStart(3, '0')}`, i)
);

export const getRectificationById = (id: string) => 
  mockRectifications.find(r => r.id === id);

export const getRectificationsByStatus = (status: Rectification['status']) =>
  mockRectifications.filter(r => r.status === status);

export const getRectificationsByStore = (storeId: string) =>
  mockRectifications.filter(r => r.storeId === storeId);

export const getPendingRectificationsCount = () =>
  mockRectifications.filter(r => r.status === 'pending' || r.status === 'processing').length;

export const getOverdueRectificationsCount = () =>
  mockRectifications.filter(r => r.status === 'overdue').length;
