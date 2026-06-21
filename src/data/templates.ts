import type { Template, TemplateAngle, FollowupNode } from '@/types';

const angleTemplates: Record<string, { angles: Omit<TemplateAngle, 'id'>[]; nodes: Omit<FollowupNode, 'id'>[] }> = {
  '鼻综合整形': {
    angles: [
      { name: '正面位', description: '双眼平视前方，双耳对称显露，面部正中位', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '头部旋转45度，鼻梁轮廓清晰可见', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，鼻根、鼻尖、鼻底三点连线', exampleUrl: '', sortOrder: 3, isRequired: true },
      { name: '仰头位', description: '头部后仰45度，观察鼻孔和鼻小柱', exampleUrl: '', sortOrder: 4, isRequired: true },
      { name: '低头位', description: '头部前倾，观察鼻背弧度', exampleUrl: '', sortOrder: 5, isRequired: false },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后1天', daysAfterSurgery: 1, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
      { name: '术后6个月', daysAfterSurgery: 180, sortOrder: 6, isRequired: false },
    ],
  },
  '眼部综合': {
    angles: [
      { name: '正面位', description: '双眼平视前方，自然睁眼状态', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '正面闭眼位', description: '正面闭眼，观察双眼皮线条', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面45°位', description: '观察眼部立体形态', exampleUrl: '', sortOrder: 3, isRequired: true },
      { name: '向上注视位', description: '眼球向上看，检查上睑提肌', exampleUrl: '', sortOrder: 4, isRequired: false },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后1天', daysAfterSurgery: 1, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
    ],
  },
  '假体隆胸': {
    angles: [
      { name: '正面位', description: '双臂自然下垂，双乳对称显示', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '观察胸部突出度', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，测量胸部凸度', exampleUrl: '', sortOrder: 3, isRequired: true },
      { name: '双手上举位', description: '双臂上举，观察乳房形态变化', exampleUrl: '', sortOrder: 4, isRequired: false },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后3天', daysAfterSurgery: 3, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
      { name: '术后6个月', daysAfterSurgery: 180, sortOrder: 6, isRequired: true },
    ],
  },
  '自体脂肪填充': {
    angles: [
      { name: '正面位', description: '面部正中位，表情自然', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '观察面部轮廓曲线', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，观察立体度', exampleUrl: '', sortOrder: 3, isRequired: true },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后1天', daysAfterSurgery: 1, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
    ],
  },
  '面部线雕': {
    angles: [
      { name: '正面位', description: '表情自然，双侧面颊对称', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '观察下颌缘线条', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，观察面部提升效果', exampleUrl: '', sortOrder: 3, isRequired: true },
      { name: '仰头位', description: '观察下颌缘清晰度', exampleUrl: '', sortOrder: 4, isRequired: false },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后即刻', daysAfterSurgery: 0, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: false },
    ],
  },
  '双眼皮修复': {
    angles: [
      { name: '正面睁眼位', description: '双眼平视前方', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '正面闭眼位', description: '自然闭眼，观察瘢痕', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面45°位', description: '观察双眼皮深度', exampleUrl: '', sortOrder: 3, isRequired: true },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后1天', daysAfterSurgery: 1, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
      { name: '术后6个月', daysAfterSurgery: 180, sortOrder: 6, isRequired: false },
    ],
  },
  '下颌角整形': {
    angles: [
      { name: '正面位', description: '正面观察面部宽度', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '观察下颌角弧度', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，测量下颌角角度', exampleUrl: '', sortOrder: 3, isRequired: true },
      { name: '仰头位', description: '观察下颌缘和下巴线条', exampleUrl: '', sortOrder: 4, isRequired: true },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后3天', daysAfterSurgery: 3, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
      { name: '术后6个月', daysAfterSurgery: 180, sortOrder: 6, isRequired: true },
    ],
  },
  '硅胶隆鼻': {
    angles: [
      { name: '正面位', description: '双眼平视，鼻型正面观', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '45度侧面，观察鼻背线条', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，测量鼻梁高度', exampleUrl: '', sortOrder: 3, isRequired: true },
      { name: '仰头位', description: '观察鼻孔形态和对称性', exampleUrl: '', sortOrder: 4, isRequired: true },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后1天', daysAfterSurgery: 1, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 5, isRequired: true },
    ],
  },
  '玻尿酸填充': {
    angles: [
      { name: '正面位', description: '表情自然，对称显示', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '观察填充部位轮廓', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，观察立体度', exampleUrl: '', sortOrder: 3, isRequired: true },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后即刻', daysAfterSurgery: 0, sortOrder: 2, isRequired: true },
      { name: '术后7天', daysAfterSurgery: 7, sortOrder: 3, isRequired: false },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 4, isRequired: true },
    ],
  },
  '热玛吉': {
    angles: [
      { name: '正面位', description: '正面全脸，表情自然', exampleUrl: '', sortOrder: 1, isRequired: true },
      { name: '侧面45°位', description: '观察皮肤紧致度', exampleUrl: '', sortOrder: 2, isRequired: true },
      { name: '侧面90°位', description: '纯侧面，观察下颌线', exampleUrl: '', sortOrder: 3, isRequired: true },
    ],
    nodes: [
      { name: '术前', daysAfterSurgery: 0, sortOrder: 1, isRequired: true },
      { name: '术后即刻', daysAfterSurgery: 0, sortOrder: 2, isRequired: true },
      { name: '术后1个月', daysAfterSurgery: 30, sortOrder: 3, isRequired: true },
      { name: '术后3个月', daysAfterSurgery: 90, sortOrder: 4, isRequired: true },
    ],
  },
};

export const mockTemplates: Template[] = Object.entries(angleTemplates).map(([name, data], idx) => ({
  id: `tpl-${String(idx + 1).padStart(3, '0')}`,
  projectName: name,
  projectCategory: ['面部整形', '鼻部整形', '眼部整形', '胸部整形', '形体雕塑'][idx % 5],
  description: `${name}标准拍摄规范，包含多角度拍摄要求和术后随访节点`,
  isActive: idx < 8,
  createTime: `2026-01-${(idx % 28) + 1} 10:00:00`,
  updateTime: `2026-05-${(idx % 28) + 1} 14:30:00`,
  coverImage: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medical%20aesthetic%20${encodeURIComponent(name)}%20treatment%20clinical%20professional%20clean&image_size=square`,
  angles: data.angles.map((a, i) => ({ ...a, id: `angle-${idx}-${i}` })),
  followupNodes: data.nodes.map((n, i) => ({ ...n, id: `node-${idx}-${i}` })),
}));

export const getTemplateById = (id: string) => mockTemplates.find(t => t.id === id);

export const getActiveTemplates = () => mockTemplates.filter(t => t.isActive);

export const getTemplatesByCategory = (category: string) =>
  mockTemplates.filter(t => t.projectCategory === category);

export const getTemplateCategories = () => [...new Set(mockTemplates.map(t => t.projectCategory))];
