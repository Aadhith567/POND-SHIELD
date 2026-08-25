/**
 * Browser-based waste detection (spec section 27A, Option A / Option B).
 * -------------------------------------------------------------------------
 * Option A: tries to lazily load a lightweight, pre-trained COCO-SSD
 * object-detection model (via @tensorflow-models/coco-ssd + @tensorflow/tfjs)
 * and run it against the live webcam frame in the browser. COCO-SSD has no
 * dedicated "garbage" class, so a small set of its everyday-object classes
 * (bottle, cup, etc.) are treated as *potential waste* proxies for this
 * demo - this is clearly surfaced in the UI as "AI Detection Mode: MODEL".
 *
 * Option B: if the model fails to load (offline, slow network, unsupported
 * browser) or the user simply prefers it, a "Simulate Waste Detection"
 * button produces an event with identical shape, always clearly labelled
 * "SIMULATED AI EVENT" / "AI Detection Mode: DEMO". The prototype never
 * presents a simulated event as a real detection.
 */

const WASTE_PROXY_CLASSES = {
  bottle: 'Plastic Bottle (potential waste)',
  cup: 'Cup / Container (potential waste)',
  'plastic bag': 'Plastic Bag (potential waste)',
  suitcase: 'Dumped Object (potential waste)',
  backpack: 'Dumped Object (potential waste)',
};

let modelPromise = null;

async function loadModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      const cocoSsd = await import('@tensorflow-models/coco-ssd');
      await tf.ready();
      return cocoSsd.load({ base: 'lite_mobilenet_v2' });
    })().catch((err) => {
      modelPromise = null; // allow retry later
      throw err;
    });
  }
  return modelPromise;
}

/**
 * Tries to load and warm up the real model. Returns true on success,
 * false if unavailable (caller should fall back to Demo Detection mode).
 */
export async function tryEnableModelDetection() {
  try {
    await loadModel();
    return true;
  } catch {
    return false;
  }
}

/**
 * Runs one real detection pass over the given <video> element.
 * @returns {Promise<{object:string,label:string,confidence:number,box:number[]}|null>}
 */
export async function detectFromVideo(videoEl) {
  const model = await loadModel();
  const predictions = await model.detect(videoEl);
  const wasteHit = predictions.find((p) => WASTE_PROXY_CLASSES[p.class] && p.score >= 0.55);
  if (!wasteHit) return null;
  return {
    object: wasteHit.class,
    label: WASTE_PROXY_CLASSES[wasteHit.class],
    confidence: Number(wasteHit.score.toFixed(2)),
    box: wasteHit.bbox, // [x, y, width, height]
    mode: 'MODEL',
  };
}

/** Option B: a synthetic detection event, always clearly labelled as simulated. */
export function simulateDetection() {
  const options = [
    { object: 'bottle', label: 'Plastic Bottle (potential waste)' },
    { object: 'bag', label: 'Plastic Bag / Floating Waste' },
    { object: 'garbage', label: 'Garbage Dumping' },
  ];
  const pick = options[Math.floor(Math.random() * options.length)];
  return {
    ...pick,
    confidence: Number((0.82 + Math.random() * 0.15).toFixed(2)),
    box: null,
    mode: 'DEMO',
    simulated: true,
  };
}
