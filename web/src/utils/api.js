const DEFAULT_CLASSES = ['三1班', '三2班', '三3班', '三4班', '三5班', '三6班'];

export async function fetchClasses() {
  try {
    const response = await fetch('/api/classes');
    if (!response.ok) {
      return DEFAULT_CLASSES;
    }
    const data = await response.json();
    if (data.success && Array.isArray(data.classes)) {
      return data.classes;
    }
  } catch (error) {
    console.error('加载班级列表失败:', error);
  }
  return DEFAULT_CLASSES;
}
