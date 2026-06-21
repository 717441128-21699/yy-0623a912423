import type { Doctor, QualityScore, MonthlyReport } from '@/types';
import { mockStores } from './stores';

const doctorNames = [
  { name: '李明远', title: '主任医师' },
  { name: '张志华', title: '副主任医师' },
  { name: '王建国', title: '主治医师' },
  { name: '陈晓峰', title: '副主任医师' },
  { name: '刘德伟', title: '主任医师' },
  { name: '赵文博', title: '主治医师' },
  { name: '孙雅琪', title: '副主任医师' },
  { name: '周思远', title: '主治医师' },
  { name: '吴佳怡', title: '主任医师' },
  { name: '郑浩然', title: '副主任医师' },
  { name: '冯雪莹', title: '主治医师' },
  { name: '褚明辉', title: '副主任医师' },
];

export const mockDoctors: Doctor[] = doctorNames.map((doc, idx) => ({
  id: `doc-${String(idx + 1).padStart(3, '0')}`,
  storeId: mockStores[idx % mockStores.length].id,
  storeName: mockStores[idx % mockStores.length].name,
  name: doc.name,
  title: doc.title,
  qualityScore: 75 + Math.floor(Math.random() * 20),
  caseCount: 40 + Math.floor(Math.random() * 60),
  passRate: 70 + Math.floor(Math.random() * 25),
  rectificationCount: 3 + Math.floor(Math.random() * 10),
}));

export const getDoctorById = (id: string) => mockDoctors.find(d => d.id === id);
export const getDoctorsByStore = (storeId: string) => mockDoctors.filter(d => d.storeId === storeId);

const storeNames = mockStores.map(s => s.name);

export const mockStoreRankings: QualityScore[] = storeNames.map((name, idx) => {
  const score = 78 + Math.floor(Math.random() * 18);
  return {
    id: `rank-store-${idx}`,
    name,
    type: 'store' as const,
    score,
    rank: idx + 1,
    caseCount: 200 + Math.floor(Math.random() * 200),
    passRate: 75 + Math.floor(Math.random() * 20),
    rectificationRate: 5 + Math.floor(Math.random() * 15),
    trend: ['up' as const, 'down' as const, 'flat' as const][idx % 3],
    trendValue: Math.floor(Math.random() * 5),
  };
}).sort((a, b) => b.score - a.score).map((item, idx) => ({ ...item, rank: idx + 1 }));

export const mockDoctorRankings: QualityScore[] = mockDoctors.map((doc, idx) => ({
  id: `rank-doc-${idx}`,
  name: doc.name,
  type: 'doctor' as const,
  score: doc.qualityScore,
  rank: idx + 1,
  caseCount: doc.caseCount,
  passRate: doc.passRate,
  rectificationRate: Math.floor(doc.rectificationCount / doc.caseCount * 100),
  trend: ['up' as const, 'down' as const, 'flat' as const][idx % 3],
  trendValue: Math.floor(Math.random() * 5),
})).sort((a, b) => b.score - a.score).map((item, idx) => ({ ...item, rank: idx + 1 }));

const generateTrendData = () => {
  const data = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date('2026-06-22');
    date.setDate(date.getDate() - i);
    data.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      passRate: 80 + Math.floor(Math.random() * 12),
      caseCount: 80 + Math.floor(Math.random() * 40),
    });
  }
  return data;
};

const issueCategories = [
  { category: '背景不统一', count: 128, percentage: 28 },
  { category: '角度偏差', count: 96, percentage: 21 },
  { category: '表情夸张', count: 72, percentage: 16 },
  { category: '缺少规定角度', count: 58, percentage: 13 },
  { category: '照片模糊', count: 42, percentage: 9 },
  { category: '光线不均', count: 35, percentage: 8 },
  { category: '其他问题', count: 23, percentage: 5 },
];

const projectDistribution = [
  { name: '鼻综合整形', value: 245, percentage: 24 },
  { name: '眼部综合', value: 212, percentage: 21 },
  { name: '假体隆胸', value: 156, percentage: 15 },
  { name: '自体脂肪填充', value: 134, percentage: 13 },
  { name: '面部线雕', value: 112, percentage: 11 },
  { name: '其他项目', value: 166, percentage: 16 },
];

export const mockMonthlyReport: MonthlyReport = {
  month: '2026年6月',
  totalCases: 2429,
  totalPhotos: 18634,
  overallPassRate: 86.5,
  storeCount: 8,
  doctorCount: 12,
  inspectionCount: 856,
  rectificationCount: 128,
  completionCount: 96,
  issueStats: issueCategories,
  topStores: mockStoreRankings.slice(0, 5),
  topDoctors: mockDoctorRankings.slice(0, 5),
  trendData: generateTrendData(),
  projectDistribution,
};
