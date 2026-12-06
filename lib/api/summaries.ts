import summary0 from './summaries/core.json';
import summary1 from './summaries/thought-workshop.json';
import summary2 from './summaries/visual-workshop.json';
import summary3 from './summaries/video-editor.json';
import summary4 from './summaries/presentation-workshop.json';
import summary5 from './summaries/galgame-workshop.json';
import summary6 from './summaries/audio-annotation.json';

export const apiSummaries: Record<string, Record<string, string>> = {
  'core': summary0,
  'thought-workshop': summary1,
  'visual-workshop': summary2,
  'video-editor': summary3,
  'presentation-workshop': summary4,
  'galgame-workshop': summary5,
  'audio-annotation': summary6,
};
