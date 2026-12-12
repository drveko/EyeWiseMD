// The five existing players on https://www.drveko.com/surgeries-videos/.
// Keep these external references separate from new EyeWiseMD recordings.
// Store only the source ID, public embed hash (when provided), and display copy.
export const practiceVideos = [
  {
    category: 'eyelid-lesions', id: '1106489655', seconds: 170,
    title: 'Eyelid lesion surgery',
    description: 'Learn about removing a growth on the eyelid. The companion guide covers evaluation, biopsy, and questions about healing.'
  },
  {
    category: 'tearing-lacrimal', id: '1106488950', seconds: 244,
    title: 'Blocked tear duct surgery (external DCR)',
    description: 'Explore external dacryocystorhinostomy (DCR), a procedure for a blocked tear duct. Read the guide for other causes of watery eyes.'
  },
  {
    category: 'eyelid-malposition', id: '1106488852', seconds: 284,
    title: 'Entropion and ectropion repair',
    description: 'Learn about repairing an eyelid that turns inward or outward. The guide explains how eyelid position affects the surface of the eye.'
  },
  {
    category: 'blepharoplasty', id: '1106488531', seconds: 231,
    title: 'Blepharoplasty',
    description: 'Explore eyelid surgery for excess skin or changes in the tissues around the eyes. The guide includes questions about planning and recovery.'
  },
  {
    category: 'ptosis', id: '1074328726', hash: '544e7a1efd', seconds: 186,
    title: 'Ptosis repair',
    description: 'Learn about surgery to raise a drooping upper eyelid. The guide explains how a low eyelid differs from excess skin or a low brow.'
  }
];

export const duration = video => `${Math.floor(video.seconds / 60)}:${String(video.seconds % 60).padStart(2, '0')}`;
export const procedurePath = video => `/surgery/#video-${video.category}`;

export function vimeoPlayer({ id, hash }) {
  if (typeof id !== 'string' || !/^\d{1,12}$/.test(id)) throw new Error('Invalid Vimeo video ID');
  if (hash !== undefined && (typeof hash !== 'string' || !/^[a-f0-9]{10}$/.test(hash))) {
    throw new Error('Invalid Vimeo privacy hash');
  }
  const url = new URL(`https://player.vimeo.com/video/${id}`);
  if (hash) url.searchParams.set('h', hash);
  url.searchParams.set('dnt', '1');
  url.searchParams.set('autoplay', '0');
  return url.href;
}
