export const limiterProcessorSource = `
class HearLinkLimiter extends AudioWorkletProcessor {
  process(inputs, outputs) {
    const input = inputs[0]; const output = outputs[0];
    const ceiling = 0.89;
    for (let c = 0; c < output.length; c += 1) {
      const inChannel = input[c] || input[0] || [];
      const outChannel = output[c];
      for (let i = 0; i < outChannel.length; i += 1) {
        const inputSample = inChannel[i];
        const sample = Number.isFinite(inputSample) ? inputSample : 0;
        outChannel[i] = Math.max(-ceiling, Math.min(ceiling, sample));
      }
    }
    return true;
  }
}
registerProcessor('hearlink-limiter', HearLinkLimiter);
`;
