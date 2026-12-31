import html2pdf from 'html2pdf.js';

/**
 * Render an A4 DOM node (or offscreen clone) to a crisp A4 portrait PDF.
 * Clones into an unscaled 210mm container so mobile/preview zoom never distorts PDF output.
 */
export async function generatePDF(element, filename = 'VINSUP-Offer-Letter.pdf') {
  if (!element) {
    throw new Error('Offer letter preview element not found.');
  }

  // Clone element into a clean, unscaled offscreen container at exact A4 width (794px ~ 210mm)
  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-10000px';
  wrapper.style.top = '0';
  wrapper.style.width = '210mm';
  wrapper.style.background = '#ffffff';
  wrapper.style.zIndex = '-1';

  const clone = element.cloneNode(true);
  clone.style.transform = 'none';
  clone.style.width = '210mm';
  clone.style.minHeight = '296mm';
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.background = '#ffffff';

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  try {
    // Wait for any embedded images (logo / signature) in the clone to finish decoding
    const images = Array.from(clone.querySelectorAll('img'));
    await Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            })
      )
    );

    const options = {
      margin: 0,
      filename: sanitizeFilename(filename),
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        letterRendering: true,
        logging: false,
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    await html2pdf().set(options).from(clone).save();
  } finally {
    if (wrapper.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
  }
}

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}
