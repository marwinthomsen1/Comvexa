import Konva from 'konva';

// Measure with the same renderer used by the canvas. Preserve wrapping and
// the visible alignment anchor when tightening an existing text frame.
export function fitTextFrame(element, value = element.text, { grow = false } = {}) {
  if (!value.trim() || element.textLayout?.mode) return { text: value };
  const attrs = {
    fontFamily: element.fontFamily, fontSize: element.fontSize,
    lineHeight: element.lineHeight || 1.15,
    fontStyle: `${element.textStyle?.italic ? 'italic ' : ''}${element.fontWeight}`,
    letterSpacing: element.textStyle?.letterSpacing || 0,
  };
  const previous = grow ? new Konva.Text({ ...attrs, text: element.text, width: element.width }) : null;
  const canGrow = previous && previous.textArr.length === 1 && !value.includes('\n');
  previous?.destroy();
  const measured = new Konva.Text({ ...attrs, text: value, ...(canGrow ? {} : { width: element.width }) });
  const lines = measured.textArr;
  const longest = Math.max(0, ...lines.map(line => line.width));
  // Wrapped paragraphs keep their width, preventing a change in line breaks.
  const wrapped = lines.length > value.split('\n').length;
  const width = Math.max(12, Math.min(8192, Math.ceil(wrapped ? element.width : longest + 4)));
  const height = Math.max(12, Math.min(8192, Math.ceil(lines.length * element.fontSize * (element.lineHeight || 1.15))));
  measured.destroy();
  const offset = (element.width - width) * (element.align === 'center' ? .5 : element.align === 'right' ? 1 : 0);
  const angle = (element.rotation || 0) * Math.PI / 180;
  return { text: value, width, height, x: element.x + offset * Math.cos(angle), y: element.y + offset * Math.sin(angle) };
}
