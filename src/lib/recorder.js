// Record from the microphone and return 16 kHz mono Float32 audio for Whisper.
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start();
  return {
    async stop() {
      await new Promise((resolve) => { rec.onstop = resolve; rec.stop(); });
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: rec.mimeType });
      const buf = await blob.arrayBuffer();
      const ctx = new AudioContext({ sampleRate: 16000 });
      const decoded = await ctx.decodeAudioData(buf);
      ctx.close();
      return { audio: decoded.getChannelData(0), url: URL.createObjectURL(blob) };
    },
    cancel() {
      try { rec.stop(); } catch { /* already stopped */ }
      stream.getTracks().forEach((t) => t.stop());
    },
  };
}
