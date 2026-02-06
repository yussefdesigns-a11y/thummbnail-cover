
export interface ElementStyle {
  fontSize: number;
  color: string;
  fontFamily: string;
  fontWeight: string;
  shadowColor: string;
  shadowBlur: number;
  opacity: number;
}

export interface ElementPosition {
  x: number;
  y: number;
}

export interface TemplateElement {
  id: string;
  label: string;
  text: string;
  position: ElementPosition;
  style: ElementStyle;
  visible: boolean;
}

export interface TemplateState {
  backgroundImg: string | null;
  channelLogo: string | null;
  duration: string;
  uploadTime: string;
  progressPercent: number;
  elements: {
    title: TemplateElement;
    views: TemplateElement;
    channelName: TemplateElement;
  };
  logoPosition: ElementPosition;
  logoSize: number;
}

export const DEFAULT_STATE: TemplateState = {
  backgroundImg: null,
  channelLogo: null,
  duration: '21:54',
  uploadTime: '2 months ago',
  progressPercent: 45,
  elements: {
    title: {
      id: 'title',
      label: 'Video Title',
      text: 'How I built a NO-CODE App and Hit $10K MRR (5/5)',
      position: { x: 160, y: 770 },
      style: {
        fontSize: 38,
        color: '#ffffff',
        fontFamily: 'Inter',
        fontWeight: '700',
        shadowColor: 'transparent',
        shadowBlur: 0,
        opacity: 1
      },
      visible: true
    },
    views: {
      id: 'views',
      label: 'View Count',
      text: '42K views',
      position: { x: 160, y: 880 },
      style: {
        fontSize: 26,
        color: '#aaaaaa',
        fontFamily: 'Inter',
        fontWeight: '400',
        shadowColor: 'transparent',
        shadowBlur: 0,
        opacity: 1
      },
      visible: true
    },
    channelName: {
      id: 'channelName',
      label: 'Channel Name',
      text: 'Blake Anderson',
      position: { x: 160, y: 840 },
      style: {
        fontSize: 28,
        color: '#aaaaaa',
        fontFamily: 'Inter',
        fontWeight: '400',
        shadowColor: 'transparent',
        shadowBlur: 0,
        opacity: 1
      },
      visible: true
    }
  },
  logoPosition: { x: 40, y: 760 },
  logoSize: 100
};
