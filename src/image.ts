/** 업로드한 사진을 160px 정사각형 JPEG data URL 로 줄인다. (세로 사진은 위쪽을 살려 크롭) */
export function toAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const S = 160;
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const m = Math.min(img.width, img.height);
      const sy = (img.height - m) * 0.25;
      c.getContext('2d')?.drawImage(img, (img.width - m) / 2, sy, m, m, 0, 0, S, S);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지를 읽을 수 없습니다'));
    };
    img.src = url;
  });
}
