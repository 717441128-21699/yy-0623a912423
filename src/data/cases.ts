import type { CaseItem, Photo } from '@/types';
import { mockStores } from './stores';
import { mockTemplates } from './templates';

const generatePhotoUrl = (seed: string, angle: string) => {
  const angleMap: Record<string, string> = {
    '正面位': 'front',
    '正面闭眼位': 'front_closed',
    '正面睁眼位': 'front_open',
    '侧面45°位': 'side45',
    '侧面90°位': 'side90',
    '仰头位': 'up',
    '低头位': 'down',
    '斜面位': 'oblique',
    '向上注视位': 'up_gaze',
    '双手上举位': 'hands_up',
  };
  const key = angleMap[angle] || 'front';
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

const generateCase = (id: string, storeIdx: number): CaseItem => {
  const store = mockStores[storeIdx % mockStores.length];
  const templateIdx = parseInt(id.slice(-3)) % mockTemplates.length;
  const template = mockTemplates[templateIdx];
  const project = template.projectName;
  const patient = patientNames[parseInt(id.slice(-3)) % patientNames.length];
  const doctor = doctorNames[parseInt(id.slice(-3)) % doctorNames.length];
  
  const photos: Photo[] = [];
  const completenessSeed = parseInt(id.slice(-2));
  
  const angleCount = template.angles.length - (completenessSeed % 3 === 0 ? 1 : 0);
  const nodeCount = template.followupNodes.length - (completenessSeed % 4 === 0 ? 1 : 0);
  
  const selectedAngles = template.angles.slice(0, Math.max(2, angleCount));
  const selectedNodes = template.followupNodes.slice(0, Math.max(2, nodeCount));
  
  let photoIdx = 0;
  for (const node of selectedNodes) {
    for (const angle of selectedAngles) {
      photos.push(generatePhoto(id, angle.name, node.name, photoIdx));
      photoIdx++;
    }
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
    isMasked: false,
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
