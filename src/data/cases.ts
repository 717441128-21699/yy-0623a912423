import type { CaseItem, Photo } from '@/types';
import { mockStores } from './stores';

const generatePhotoUrl = (seed: string, angle: string) => {
  const angleMap: Record<string, string> = {
    '正面': 'front',
    '侧面45°': 'side45',
    '侧面90°': 'side90',
    '仰头位': 'up',
    '低头位': 'down',
    '斜面位': 'oblique',
  };
  const key = angleMap[angle] || angle;
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medical%20facial%20${key}%20view%20clinical%20photo%20neutral%20background%20professional&image_size=square_hd`;
};

const generatePhoto = (caseId: string, angle: string, node: string, idx: number): Photo => {
  return {
    id: `${caseId}-photo-${idx}`,
    caseId,
    angle,
    node,
    url: generatePhotoUrl(caseId, angle),
    thumbUrl: generatePhotoUrl(caseId, angle),
    uploadTime: '2026-06-15 14:30:00',
  };
};

const patientNames = ['王*婷', '李*涵', '张*雯', '刘*菲', '陈*雅', '杨*欣', '黄*妍', '赵*晨', '周*悦', '吴*琪', '徐*歆', '孙*瑶'];
const doctorNames = ['李明远', '张志华', '王建国', '陈晓峰', '刘德伟', '赵文博'];
const projectNames = [
  '鼻综合整形',
  '眼部综合',
  '假体隆胸',
  '自体脂肪填充',
  '面部线雕',
  '双眼皮修复',
  '下颌角整形',
  '硅胶隆鼻',
  '玻尿酸填充',
  '热玛吉',
];
const angles = ['正面', '侧面45°', '侧面90°', '仰头位'];
const nodes = ['术前', '术后1天', '术后7天', '术后1个月', '术后3个月'];

const generateCase = (id: string, storeIdx: number): CaseItem => {
  const store = mockStores[storeIdx % mockStores.length];
  const project = projectNames[parseInt(id.slice(-3)) % projectNames.length];
  const patient = patientNames[parseInt(id.slice(-3)) % patientNames.length];
  const doctor = doctorNames[parseInt(id.slice(-3)) % doctorNames.length];
  
  const photos: Photo[] = [];
  const photoCount = 4 + (parseInt(id.slice(-2)) % 4);
  
  for (let i = 0; i < photoCount; i++) {
    const angle = angles[i % angles.length];
    const node = nodes[Math.floor(i / angles.length) % nodes.length];
    photos.push(generatePhoto(id, angle, node, i));
  }
  
  const statusSeed = parseInt(id.slice(-2));
  let status: CaseItem['status'] = 'pending';
  if (statusSeed % 5 === 0) status = 'qualified';
  else if (statusSeed % 5 === 1) status = 'rectifying';
  else if (statusSeed % 5 === 2) status = 'inspecting';
  
  return {
    id,
    storeId: store.id,
    storeName: store.name,
    doctorId: `doc-${(parseInt(id.slice(-3)) % 6) + 1}`,
    doctorName: doctor,
    projectName: project,
    patientName: patient,
    surgeryDate: `2026-0${(parseInt(id.slice(-2)) % 6) + 1}-${(parseInt(id.slice(-3)) % 28) + 1}`,
    photos,
    status,
    hasAuthorization: statusSeed % 3 !== 0,
    hasRecoveryPhotos: statusSeed % 4 === 0,
    createdAt: `2026-06-${(parseInt(id.slice(-2)) % 20) + 10} 10:30:00`,
  };
};

export const mockCases: CaseItem[] = Array.from({ length: 60 }, (_, i) => 
  generateCase(`case-${String(i + 1).padStart(3, '0')}`, i)
);

export const getCaseById = (id: string) => mockCases.find(c => c.id === id);

export const getCasesByStore = (storeId: string) => 
  mockCases.filter(c => c.storeId === storeId);

export const getCasesByProject = (project: string) =>
  mockCases.filter(c => c.projectName === project);

export const getPendingCases = () => mockCases.filter(c => c.status === 'pending');

export const getRandomCases = (count: number, storeId?: string, project?: string): CaseItem[] => {
  let pool = [...mockCases];
  if (storeId) pool = pool.filter(c => c.storeId === storeId);
  if (project) pool = pool.filter(c => c.projectName === project);
  
  const shuffled = pool.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};
